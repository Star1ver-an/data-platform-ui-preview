/* ============================================================
   页面：04 订单详情 / 05 智慧光储充数据提供
   ============================================================ */

/* ---------------- 04 订单详情 ---------------- */
const PAGE_REPORTS = (() => {
  let tab = "ledger";        // ledger | settle | query
  let station = "all";
  let sortKey = "time";
  let openOrder = null;
  let query = "";

  function render() {
    return `
      ${UI.pageHead(
        "订单详情",
        "按营业日（北京时间）查看已入库订单、已收结算与历史查询记录。正式营业日以订单结束日期归属。",
        `<button class="wb-btn">${UI.icon.download}导出 CSV</button>`
      )}

      <div class="wb-toolbar">
        <div class="wb-field" style="min-width:150px">
          <span class="wb-field__label">营业范围</span>
          <select class="wb-select"><option>最近 7 个营业日</option><option>最近 30 个营业日</option></select>
        </div>
        <div class="wb-field" style="min-width:170px">
          <span class="wb-field__label">站点</span>
          <select class="wb-select" id="rptStation">
            <option value="all">全部站点</option>
            ${DEMO.STATIONS.map((s, i) => `<option value="${i}">${s.name}</option>`).join("")}
          </select>
        </div>
        <div class="wb-field" style="min-width:230px">
          <span class="wb-field__label">搜索</span>
          <div class="wb-search">
            ${UI.icon.search}
            <input class="wb-input" id="rptSearch" placeholder="站名、站号、订单号或充电流水号" value="${query}">
          </div>
        </div>
        <div class="wb-field" style="min-width:140px">
          <span class="wb-field__label">排序</span>
          <select class="wb-select" id="rptSort">
            <option value="time">最近活动</option>
            <option value="count">订单数</option>
            <option value="amount">入账金额</option>
          </select>
        </div>
      </div>

      <!-- 站点总览（合计） -->
      <div class="wb-grid wb-grid--4" style="margin-bottom:14px">
        ${UI.kpi("已入库订单", DEMO.fmtNum(DEMO.ORDER_SUMMARY.settledOrders), "笔", `合计 ${DEMO.fmtNum(DEMO.TOTAL.orders7d)} 笔 · 入账率 ${(DEMO.ORDER_SUMMARY.settledOrders / DEMO.TOTAL.orders7d * 100).toFixed(1)}%`)}
        ${UI.kpi("入账金额", DEMO.fmtNum(DEMO.ORDER_SUMMARY.settledAmount / 10000, 2), "万元", `总额 ${DEMO.fmtNum(DEMO.TOTAL.amount7d / 10000, 2)} 万元`)}
        ${UI.kpi("已收结算", DEMO.fmtNum(DEMO.ORDER_SUMMARY.receivedSettle), "笔", `对应 ${DEMO.fmtNum(DEMO.ORDER_SUMMARY.receivedAmount / 10000, 2)} 万元 · 4 笔待关联`)}
        ${UI.kpi("自动同步", "正常", "", `最近 ${DEMO.ORDER_SUMMARY.autoSync}`)}
      </div>

      <div class="wb-tabs" id="rptTabs">
        <button class="wb-tab ${tab === "ledger" ? "is-active" : ""}" data-tab="ledger">订单台账 <span class="wb-tab__count">60</span></button>
        <button class="wb-tab ${tab === "settle" ? "is-active" : ""}" data-tab="settle">结算记录 <span class="wb-tab__count">6</span></button>
        <button class="wb-tab ${tab === "query" ? "is-active" : ""}" data-tab="query">查询记录 <span class="wb-tab__count">4</span></button>
      </div>

      ${tab === "ledger" ? ledger() : tab === "settle" ? settleRecords() : queryRecords()}
    `;
  }

  /* 订单台账 */
  function ledger() {
    let rows = DEMO.ORDERS;
    if (station !== "all") rows = rows.filter(o => o.station.id === DEMO.STATIONS[+station].id);
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      rows = rows.filter(o =>
        o.no.toLowerCase().includes(q) || o.flowNo.toLowerCase().includes(q) ||
        o.station.name.includes(q) || o.station.code.toLowerCase().includes(q)
      );
    }
    rows = [...rows].sort((a, b) => {
      if (sortKey === "amount") return b.total - a.total;
      return (b.startDate + b.startTime).localeCompare(a.startDate + a.startTime);
    });

    const totalKwh = rows.reduce((s, o) => s + o.kwh, 0);
    const totalAmt = rows.reduce((s, o) => s + o.total, 0);

    const cols = [
      { title: "订单编号", render: o => `<span class="wb-copy" data-copy="${o.no}">${o.no}</span>` },
      { title: "来源", render: o => `<span class="wb-tag">${o.source}</span>` },
      { title: "运营商编号", render: o => o.operatorNo || "" },
      { title: "充电桩 / 枪", render: o => `
        <div style="font-size:11.5px;color:var(--cg-fg-secondary)">${o.pile}</div>
        <div style="font-family:var(--cg-font-mono);font-size:10px;color:var(--cg-fg-quaternary)">${o.gun}</div>` },
      { title: "开始时间", render: o => `<span style="font-family:var(--cg-font-mono);font-size:10.5px;color:var(--cg-fg-tertiary)">${o.startDate}<br>${o.startTime}</span>` },
      { title: "结束时间", render: o => `<span style="font-family:var(--cg-font-mono);font-size:10.5px;color:var(--cg-fg-tertiary)">${o.endDate}<br>${o.endTime}</span>` },
      { title: "电量 kWh", num: true, render: o => DEMO.fmtNum(o.kwh, 2) },
      { title: "电费", num: true, render: o => DEMO.fmtMoney(o.electric) },
      { title: "服务费", num: true, render: o => DEMO.fmtMoney(o.service) },
      { title: "总额", num: true, strong: true, render: o => DEMO.fmtMoney(o.total) },
      { title: "状态", render: o => {
        const m = { settled: ["已入库订单", "live"], invoiced: ["已收结算", "info"], queried: ["已查询，未入库", "warn"] };
        const [t, k] = m[o.status];
        return `<span class="wb-tag wb-tag--${k}">${t}</span>`;
      }},
      { title: "", render: o => o.hasDetail
        ? `<span class="wb-btn wb-btn--ghost wb-btn--sm" data-order="${o.no}">${openOrder === o.no ? "收起" : "明细"}</span>`
        : `<span class="wb-null" style="font-size:10px">—</span>` },
    ];

    const head = cols.map(c => `<th class="${c.num ? "is-num" : ""}">${c.title}</th>`).join("");
    const body = rows.slice(0, 18).map(o => {
      const tds = cols.map(c => {
        const v = typeof c.render === "function" ? c.render(o) : o[c.key];
        return `<td class="${c.num ? "is-num" : ""} ${c.strong ? "is-strong" : ""}">${v ?? '<span class="wb-null">—</span>'}</td>`;
      }).join("");
      let html = `<tr class="${openOrder === o.no ? "is-selected" : ""}">${tds}</tr>`;
      if (openOrder === o.no) html += detailRow(o);
      return html;
    }).join("");

    const foot = `<tr>
      <td colspan="6" style="text-align:right;color:var(--cg-fg-quaternary)">本页合计 ${rows.length} 笔</td>
      <td class="is-num">${DEMO.fmtNum(totalKwh, 2)}</td>
      <td class="is-num">—</td>
      <td class="is-num">—</td>
      <td class="is-num" style="color:var(--cg-fg-primary)">${DEMO.fmtMoney(totalAmt)}</td>
      <td colspan="2"></td>
    </tr>`;

    return UI.panel("订单台账", `
      <div class="wb-table-wrap" style="max-height:520px">
        <table class="wb-table">
          <thead><tr>${head}</tr></thead>
          <tbody>${body}</tbody>
          <tfoot>${foot}</tfoot>
        </table>
      </div>
      <div class="wb-pager">
        <span>共 ${rows.length} 条</span>
        <span class="wb-pager__spacer"></span>
        <button class="wb-pager__btn" disabled>上一页</button>
        <button class="wb-pager__btn is-active">1</button>
        <button class="wb-pager__btn">2</button>
        <button class="wb-pager__btn">3</button>
        <button class="wb-pager__btn">下一页</button>
      </div>`, {
      flush: true,
      sub: `${rows.length} 笔`,
      actions: `<span class="wb-tag wb-tag--live"><span class="wb-dot"></span>已入库订单</span>
                <span class="wb-tag wb-tag--info">已收结算</span>
                <span class="wb-tag wb-tag--warn">已查询，未入库</span>`,
    });
  }

  /* 明细展开 */
  function detailRow(o) {
    const segments = [
      ["00:00-06:00", 12.4, 0.62], ["06:00-12:00", 18.2, 0.72],
      ["12:00-18:00", 22.1, 0.78], ["18:00-24:00", 9.3, 0.68],
    ];
    return `<tr class="wb-expand-row"><td colspan="12"><div class="wb-expand-inner">
      <div class="wb-grid" style="grid-template-columns:minmax(0,1fr) 320px;gap:18px">
        <div>
          <div style="font-size:10.5px;color:var(--cg-fg-quaternary);margin-bottom:8px">分时费用明细</div>
          <table class="wb-table">
            <thead><tr><th>时段</th><th class="is-num">电量 kWh</th><th class="is-num">单价 元/kWh</th><th class="is-num">电费</th></tr></thead>
            <tbody>${segments.map(([t, k, p]) => `<tr>
              <td>${t}</td><td class="is-num">${k}</td><td class="is-num">${p}</td>
              <td class="is-num">${(k * p).toFixed(2)}</td></tr>`).join("")}</tbody>
          </table>
          <div style="font-size:10.5px;color:var(--cg-fg-quaternary);margin:14px 0 8px">过程采样（半小时间隔）</div>
          <div class="wb-code" style="font-size:10.5px">${JSON.stringify({
            orderNo: o.no,
            flowNo: o.flowNo,
            samples: [
              { t: o.startTime, soc: 12, kwh: 0 },
              { t: "+30min", soc: 41, kwh: 8.2 },
              { t: "+60min", soc: 68, kwh: 16.4 },
              { t: o.endTime, soc: 92, kwh: o.kwh },
            ],
          }, null, 2)}</div>
        </div>
        <div>
          <div class="wb-dl">
            <dt>充电流水号</dt><dd class="is-mono">${o.flowNo}</dd>
            <dt>归属营业日</dt><dd>${o.endDate}</dd>
            <dt>终止原因</dt><dd>正常充满</dd>
            <dt>结算状态</dt><dd>${o.status === "settled" ? "已入账" : "待入账"}</dd>
          </div>
          <div class="wb-note" style="margin-top:12px">${UI.icon.info}<span>跨零点订单按<b style="color:var(--cg-fg-secondary)">结束日期</b>归属营业日；历史查询按开始时间。</span></div>
        </div>
      </div>
    </div></td></tr>`;
  }

  /* 结算记录 */
  function settleRecords() {
    const rows = [
      ["SJ2026121110", "DEMO-ORD-0001", "示例服务区东站", "206.42", "2026-12-11 10:38", "已收结算", "info"],
      ["SJ2026121119", "DEMO-ORD-0002", "示例服务区西站", "168.20", "2026-12-11 10:32", "已收结算", "info"],
      ["SJ2026121128", "—", "示例重卡充电站", "312.60", "2026-12-11 10:20", "待关联订单", "warn"],
      ["SJ2026121137", "DEMO-ORD-0004", "示例服务区东站", "94.18", "2026-12-11 10:04", "已收结算", "info"],
      ["SJ2026121146", "DEMO-ORD-0005", "示例服务区西站", "221.75", "2026-12-11 09:52", "已收结算", "info"],
      ["SJ2026121155", "DEMO-ORD-0006", "示例重卡充电站", "486.30", "2026-12-11 09:41", "已收结算", "info"],
    ];
    const cols = [
      { title: "充电流水号", render: r => `<span class="wb-copy" data-copy="${r[0]}">${r[0]}</span>` },
      { title: "关联订单", render: r => r[1] === "—" ? "" : `<span class="wb-copy" data-copy="${r[1]}">${r[1]}</span>` },
      { title: "站点", render: r => r[2] },
      { title: "结算金额", num: true, strong: true, render: r => DEMO.fmtMoney(+r[3]) },
      { title: "结算时间", render: r => `<span style="font-family:var(--cg-font-mono);font-size:10.5px;color:var(--cg-fg-tertiary)">${r[4]}</span>` },
      { title: "状态", render: r => `<span class="wb-tag wb-tag--${r[6]}">${r[5]}</span>` },
    ];
    return UI.panel("结算记录", UI.table(cols, rows), {
      flush: true,
      sub: "6 条待关联",
      actions: `<span class="wb-note" style="padding:4px 9px;font-size:10.5px">${UI.icon.info}结算以充电流水号定位</span>`,
    });
  }

  /* 查询记录 */
  function queryRecords() {
    const rows = [
      ["2026-12-09 00:00 ~ 23:59", "0ST-SHA-001", 42, 41, 1, "3.13", "success"],
      ["2026-12-08 00:00 ~ 23:59", "0ST-SHA-002", 38, 38, 0, "3.13", "success"],
      ["2026-12-08 00:00 ~ 23:59", "0ST-HGV-003", 29, 27, 2, "3.13", "success"],
      ["2026-12-07 00:00 ~ 23:59", "0ST-HGV-003", 0, 0, 0, "3.13", "fail"],
    ];
    const cols = [
      { title: "查询区间", render: r => `<span style="font-family:var(--cg-font-mono);font-size:10.5px">${r[0]}</span>` },
      { title: "站点", render: r => `<span style="font-family:var(--cg-font-mono);font-size:10.5px">${r[1]}</span>` },
      { title: "上游总数", num: true, render: r => DEMO.fmtNum(r[2]) },
      { title: "归属匹配", num: true, strong: true, render: r => DEMO.fmtNum(r[3]) },
      { title: "排除", num: true, render: r => DEMO.fmtNum(r[4]) },
      { title: "接口", render: r => `<span class="wb-tag">${r[5]}</span>` },
      { title: "结果", render: r => r[6] === "success" ? UI.tag("成功", "live") : UI.tag("失败", "bad") },
    ];
    return UI.panel("查询记录", UI.table(cols, rows), {
      flush: true,
      sub: "上游 3.13 历史查询",
      actions: `<span class="wb-panel__sub">按开始时间归属</span>`,
    });
  }

  function bind(root) {
    root.querySelectorAll("#rptTabs .wb-tab").forEach(t => {
      t.addEventListener("click", () => { tab = t.dataset.tab; rerender(); });
    });
    const st = root.querySelector("#rptStation");
    if (st) st.addEventListener("change", () => { station = st.value; rerender(); });
    const sr = root.querySelector("#rptSearch");
    if (sr) sr.addEventListener("input", () => { query = sr.value; });
    if (sr) sr.addEventListener("keydown", (e) => { if (e.key === "Enter") rerender(); });
    const so = root.querySelector("#rptSort");
    if (so) so.addEventListener("change", () => { sortKey = so.value; rerender(); });
    root.querySelectorAll("[data-order]").forEach(b => {
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        const no = b.dataset.order;
        openOrder = openOrder === no ? null : no;
        rerender();
      });
    });
    UI.bindCopy(root);
  }

  function rerender() {
    const host = document.getElementById("page");
    const y = document.querySelector(".wb-scroll")?.scrollTop || 0;
    host.innerHTML = render();
    bind(host);
    if (document.querySelector(".wb-scroll")) document.querySelector(".wb-scroll").scrollTop = y;
  }

  return { render, bind };
})();


/* ---------------- 05 智慧光储充数据提供 ---------------- */
const PAGE_PROVISION = (() => {

  function render() {
    return `
      ${UI.pageHead(
        "智慧光储充数据提供",
        "确认下游可读取的数据范围。营业日按北京时间完单口径，正式只读。",
        `<button class="wb-btn">${UI.icon.refresh}重新读取</button>
         <button class="wb-btn">${UI.icon.download}导出当日数据</button>`,
        UI.tag("只读", "mute")
      )}

      <div class="wb-toolbar" style="margin-bottom:14px">
        <div class="wb-kv" style="gap:10px 28px">
          <div class="wb-kv__item"><div class="wb-kv__k">完单营业日（北京时间）</div><div class="wb-kv__v">${DEMO.PROVISION.businessDay}</div></div>
          <div class="wb-kv__item"><div class="wb-kv__k">正式只读范围</div><div class="wb-kv__v">3 站 / 24 桩 / 48 枪</div></div>
          <div class="wb-kv__item"><div class="wb-kv__k">读取时间</div><div class="wb-kv__v wb-kv__v--mono">${DEMO.PROVISION.readAt}</div></div>
        </div>
      </div>

      <!-- KPI -->
      <div class="wb-grid wb-grid--4" style="margin-bottom:14px">
        ${UI.kpi("已授权且有档案场站", DEMO.PROVISION.kpi.authorizedStations, "站", "全部 3 站均有完整档案")}
        ${UI.kpi("在册充电桩", DEMO.PROVISION.kpi.authorizedPiles, "桩", "东站 8 · 西站 8 · 重卡 8")}
        ${UI.kpi("在册充电枪", DEMO.PROVISION.kpi.authorizedGuns, "枪", "每桩 2 枪")}
        ${UI.kpi("当日订单已核对", DEMO.PROVISION.kpi.checkedOrders, "笔", "对应完单 116 笔")}
      </div>

      <!-- 授权场站数据 -->
      ${UI.panel("授权场站数据", stationTable(), {
        flush: true,
        sub: `${DEMO.PROVISION.businessDay}`,
        actions: `<span class="wb-panel__sub">完单 ${DEMO.PROVISION.stations.reduce((s, x) => s + x.done, 0)} 笔 · 电量 ${DEMO.fmtNum(DEMO.PROVISION.stations.reduce((s, x) => s + x.kwh, 0), 1)} kWh</span>`,
      })}

      <!-- 读取的数据项 -->
      ${UI.panel("读取的数据项", dataItems(), {
        flush: true,
        sub: "4 类",
      })}

      <!-- 分时经营分析 -->
      <div id="periodBlock" style="margin-top:14px">
        ${periodBlock()}
      </div>
    `;
  }

  function stationTable() {
    const cols = [
      { title: "场站 / 站号", render: r => `
        <div style="color:var(--cg-fg-primary)">${r.st.name}</div>
        <div style="font-family:var(--cg-font-mono);font-size:10px;color:var(--cg-fg-quaternary);margin-top:2px">${r.st.code}</div>` },
      { title: "桩 / 枪", render: r => `${r.piles} / ${r.guns}` },
      { title: "当前枪状态", render: r => r.gunStatus },
      { title: "最近观测", render: r => `<span style="font-family:var(--cg-font-mono);font-size:10.5px">${r.obs}</span>` },
      { title: "订单核对状态", render: r => {
        const m = { "已核对": "live", "已入库暂计": "warn", "缺少覆盖记录": "bad", "订单未授权": "mute", "已核对无完单": "info" };
        return `<span class="wb-tag wb-tag--${m[r.checked]}">${r.checked}</span>`;
      }},
      { title: "完单 笔", num: true, render: r => r.done === 0 ? '<span class="wb-null">0</span>' : DEMO.fmtNum(r.done) },
      { title: "电量 kWh", num: true, render: r => r.kwh === 0 ? '<span class="wb-null">0</span>' : DEMO.fmtNum(r.kwh, 1) },
      { title: "电费", num: true, render: r => r.electric === 0 ? '<span class="wb-null">0</span>' : DEMO.fmtMoney(r.electric) },
      { title: "服务费", num: true, render: r => r.service === 0 ? '<span class="wb-null">0</span>' : DEMO.fmtMoney(r.service) },
      { title: "订单总额", num: true, strong: true, render: r => r.total === 0 ? '<span class="wb-null">0</span>' : DEMO.fmtMoney(r.total) },
    ];
    const foot = `<tr>
      <td colspan="5" style="text-align:right;color:var(--cg-fg-quaternary)">合计</td>
      <td class="is-num">116</td>
      <td class="is-num">41,820.3</td>
      <td class="is-num">30,110.60</td>
      <td class="is-num">15,890.20</td>
      <td class="is-num" style="color:var(--cg-fg-primary)">46,000.80</td>
    </tr>`;
    return UI.table(cols, DEMO.PROVISION.stations, { foot });
  }

  function dataItems() {
    const cols = [
      { title: "数据项", render: r => `<span style="color:var(--cg-fg-primary)">${r.name}</span>` },
      { title: "范围", render: r => r.scope },
      { title: "最近更新", render: r => `<span style="font-family:var(--cg-font-mono);font-size:10.5px">${r.updated}</span>` },
      { title: "状态", render: r => UI.tag(r.status, "live") },
    ];
    return UI.table(cols, DEMO.PROVISION.dataItems);
  }

  /* 分时经营分析 */
  function periodBlock() {
    const p = DEMO.PERIOD_ANALYSIS;
    const dec = (unit) => unit === "笔" ? 0 : (unit === "元/kWh" ? 2 : 1);
    const fmtDiff = (d, unit, pct) => {
      if (d === 0) return `<span style="color:var(--cg-fg-tertiary)">0 ${unit}</span>`;
      const sign = d > 0 ? "+" : "";
      const color = d > 0 ? "var(--cg-data-live)" : "var(--cg-data-alert)";
      return `<span style="color:${color}">${sign}${DEMO.fmtNum(d, dec(unit))} ${unit}</span>
              <span style="color:var(--cg-fg-quaternary);font-size:10.5px;margin-left:5px">(${pct > 0 ? "+" : ""}${pct.toFixed(2)}%)</span>`;
    };

    return `
      ${UI.panel("分时经营分析", `
        <div class="wb-toolbar" style="margin-bottom:14px;align-items:flex-end">
          <div class="wb-field" style="min-width:158px">
            <span class="wb-field__label">所选营业日</span>
            <select class="wb-select" style="height:28px;font-size:11.5px">
              <option>${p.selectedDay}</option><option>2026-12-09</option>
            </select>
          </div>
          <div class="wb-field" style="min-width:158px">
            <span class="wb-field__label">对比营业日</span>
            <select class="wb-select" style="height:28px;font-size:11.5px">
              <option>${p.compareDay}</option><option>2026-12-02</option>
            </select>
          </div>
          <div class="wb-field" style="min-width:170px">
            <span class="wb-field__label">分析范围</span>
            <select class="wb-select" style="height:28px;font-size:11.5px">
              <option>${p.scope}</option><option>授权单站</option>
            </select>
          </div>
          <div class="wb-toolbar__spacer"></div>
          <div class="wb-chart-readout">
            <span>配对场站 <b>${p.pairedStations}</b> 站</span>
            <span>共同纳入 <b>${p.commonHours}</b> h</span>
          </div>
        </div>

        <!-- 四项对照 -->
        <div class="wb-grid wb-grid--4" style="margin-bottom:16px">
          ${p.metrics.map(m => `
            <div class="wb-kpi">
              <div class="wb-kpi__label">${m.label}<span style="font-size:9.5px;color:var(--cg-fg-quaternary);margin-left:2px">${m.unit}</span></div>
              <div class="wb-kpi__value" style="font-size:22px">${DEMO.fmtNum(m.selected, dec(m.unit))}</div>
              <div class="wb-kpi__sub" style="flex-direction:column;align-items:flex-start;gap:3px">
                <span>对照 <b>${DEMO.fmtNum(m.compare, dec(m.unit))}</b></span>
                <span>差值 ${fmtDiff(m.diff, m.unit, m.diffPct)}</span>
              </div>
            </div>`).join("")}
        </div>

        <div class="wb-grid" style="grid-template-columns:minmax(0,1fr) 360px;gap:20px">
          <!-- 左：按小时对照 + 拆解 -->
          <div>
            <div style="display:flex;align-items:center;gap:14px;margin-bottom:9px">
              <div style="font-size:10.5px;color:var(--cg-fg-quaternary);letter-spacing:.06em">按小时对照 · 订单总额（元）</div>
              <div class="wb-legend" style="margin-left:auto">
                <span class="wb-legend__item"><span class="wb-legend__swatch" style="background:rgba(255,255,255,.7)"></span>${p.selectedDay.slice(5)}</span>
                <span class="wb-legend__item"><span class="wb-legend__swatch" style="background:rgba(255,255,255,.2)"></span>${p.compareDay.slice(5)}</span>
              </div>
            </div>
            ${UI.barChart(p.hourly.map(r => r.selAmount || 0), {
              w: 660, h: 170,
              labels: p.hourly.map((r, i) => i % 3 === 0 ? r.hour.slice(0, 2) : ""),
              compare: p.hourly.map(r => r.cmpAmount || 0),
              accentLast: false,
            })}
            <div class="wb-note" style="margin-top:11px">
              ${UI.icon.info}<span>每笔订单的全部电量与金额计入完单所在小时；缺配对数据显示「—」，已核对无完单为 0，已入库待核对标「暂计」。</span>
            </div>

            <div style="font-size:10.5px;color:var(--cg-fg-quaternary);letter-spacing:.06em;margin:18px 0 9px">订单总额变化拆解</div>
            <div class="wb-grid wb-grid--3" style="gap:11px">
              <div class="wb-panel"><div class="wb-panel__body wb-panel__body--tight">
                <div class="wb-kv__k">完单笔数影响</div>
                <div class="wb-kv__v" style="font-size:16px;color:var(--cg-data-live);margin-top:5px">+${DEMO.fmtNum(p.decomposition.volumeEffect, 2)}</div>
                <div class="wb-progress" style="margin-top:8px"><div class="wb-progress__fill" style="width:${(p.decomposition.volumeEffect / p.decomposition.total * 100).toFixed(0)}%"></div></div>
                <div style="font-size:10px;color:var(--cg-fg-quaternary);margin-top:5px">占变化 ${(p.decomposition.volumeEffect / p.decomposition.total * 100).toFixed(1)}%</div>
              </div></div>
              <div class="wb-panel"><div class="wb-panel__body wb-panel__body--tight">
                <div class="wb-kv__k">单均金额影响</div>
                <div class="wb-kv__v" style="font-size:16px;color:var(--cg-data-live);margin-top:5px">+${DEMO.fmtNum(p.decomposition.priceEffect, 2)}</div>
                <div class="wb-progress" style="margin-top:8px"><div class="wb-progress__fill" style="width:${(p.decomposition.priceEffect / p.decomposition.total * 100).toFixed(0)}%"></div></div>
                <div style="font-size:10px;color:var(--cg-fg-quaternary);margin-top:5px">占变化 ${(p.decomposition.priceEffect / p.decomposition.total * 100).toFixed(1)}%</div>
              </div></div>
              <div class="wb-panel" style="border-color:var(--cg-line-soft)"><div class="wb-panel__body wb-panel__body--tight">
                <div class="wb-kv__k">合计变化</div>
                <div class="wb-kv__v" style="font-size:16px;margin-top:5px">+${DEMO.fmtMoney(p.decomposition.total)}</div>
                <div class="wb-progress" style="margin-top:8px"><div class="wb-progress__fill" style="width:100%"></div></div>
                <div style="font-size:10px;color:var(--cg-fg-quaternary);margin-top:5px">对照日 ${DEMO.fmtMoney(p.metrics[0].compare)}</div>
              </div></div>
            </div>
          </div>

          <!-- 右：小时明细 -->
          <div>
            <div style="display:flex;align-items:center;gap:9px;margin-bottom:9px">
              <div style="font-size:10.5px;color:var(--cg-fg-quaternary);letter-spacing:.06em">小时明细</div>
              <span class="wb-panel__sub" style="margin-left:auto">金额 / 完单</span>
            </div>
            <div class="wb-table-wrap" style="max-height:496px;border:1px solid var(--cg-line-hairline);border-radius:var(--cg-radius-sm)">
              <table class="wb-table">
                <thead><tr><th>小时</th><th class="is-num">所选</th><th class="is-num">对照</th><th class="is-num">完单</th></tr></thead>
                <tbody>
                  ${p.hourly.map(r => r.selAmount === null
                    ? `<tr><td class="is-mono" style="font-size:10.5px">${r.hour}</td>
                        <td class="is-num wb-null">—</td><td class="is-num wb-null">—</td><td class="is-num wb-null">—</td></tr>`
                    : `<tr>
                        <td class="is-mono" style="font-size:10.5px">${r.hour}</td>
                        <td class="is-num" style="font-size:11px">${DEMO.fmtNum(r.selAmount, 0)}</td>
                        <td class="is-num" style="font-size:11px;color:var(--cg-fg-tertiary)">${DEMO.fmtNum(r.cmpAmount, 0)}</td>
                        <td class="is-num" style="font-size:11px">${r.selCount}</td>
                      </tr>`).join("")}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `, { cls: "wb-panel--glass" })}
    `;
  }

  function bind(root) {
    UI.bindCopy(root);
  }

  return { render, bind };
})();