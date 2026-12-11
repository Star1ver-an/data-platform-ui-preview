/* ============================================================
   页面：01 数据总览
   ============================================================ */

const PAGE_OVERVIEW = (() => {

  let scope = "all";        // all | shuangjie
  let trendMetric = "orders"; // orders | kwh | amount
  let selectedDay = 6;      // 索引

  /* 有效状态枪数：排除故障、离网、未知。全站口径 = 42 */
  const VALID_GUNS = DEMO.GUN_STATUS
    .filter(g => g.key !== "fault" && g.key !== "offline" && g.key !== "unknown")
    .reduce((s, g) => s + g.count, 0);

  const METRIC_META = {
    orders: { label: "订单量", unit: "笔", axis: "" },
    kwh: { label: "电量", unit: "kWh", axis: "" },
    amount: { label: "金额", unit: "元", axis: "" },
  };

  function render() {
    return `
      ${UI.pageHead(
        "数据总览",
        `管理充电场站数据接入、核对与交付。当前展示近 ${DEMO.PERIOD_DAYS} 个营业日（北京时间），数据由本地模拟。`,
        `<button class="wb-btn" data-act="refresh">${UI.icon.refresh}刷新</button>
         <button class="wb-btn">${UI.icon.download}导出汇总</button>`,
        UI.tag("正式环境", "live")
      )}

      <!-- 数据范围筛选 -->
      <div class="wb-toolbar">
        <div class="wb-field" style="min-width:190px">
          <span class="wb-field__label">数据范围</span>
          <div class="cg-segmented" data-cg-segmented id="scopeSeg">
            <button class="cg-segmented__item is-active" aria-selected="true" data-scope="all">整体数据记录</button>
            <button class="cg-segmented__item" aria-selected="false" data-scope="shuangjie">双杰平台数据</button>
          </div>
        </div>
        <div class="wb-toolbar__spacer"></div>
        <div class="wb-timestamp">
          ${UI.icon.refresh}
          <span>统计时间 ${DEMO.NOW.date} ${DEMO.NOW.time}</span>
        </div>
      </div>

      <!-- KPI 四格 -->
      <div class="wb-grid wb-grid--4" style="margin-bottom:14px">
        ${kpiBlock()}
      </div>

      <!-- 趋势 + 枪状态 -->
      <div class="wb-grid" style="grid-template-columns:minmax(0,1fr) 348px;margin-bottom:14px">
        ${UI.panel("近 7 日订单趋势", trendBody(), {
          sub: `单位：${METRIC_META[trendMetric].unit}`,
          actions: `<div class="cg-segmented" data-cg-segmented id="trendSeg" style="transform:scale(.94);transform-origin:right center">
            <button class="cg-segmented__item is-active" aria-selected="true" data-metric="orders">订单量</button>
            <button class="cg-segmented__item" aria-selected="false" data-metric="kwh">电量</button>
            <button class="cg-segmented__item" aria-selected="false" data-metric="amount">金额</button>
          </div>`,
        })}
        ${UI.panel("充电枪状态分布", gunStatusBody(), {
          sub: `${DEMO.TOTAL.guns} 枪`,
          actions: `<span class="wb-panel__sub">有效 ${VALID_GUNS} / ${DEMO.TOTAL.guns}</span>`,
        })}
      </div>

      <!-- 站点数据记录 + 平台连接 -->
      <div class="wb-grid" style="grid-template-columns:minmax(0,1fr) 400px">
        ${UI.panel("站点数据记录", stationTable(), {
          sub: "3 站",
          flush: true,
          actions: `<a class="wb-btn wb-btn--ghost wb-btn--sm" href="#catalog">站点档案${UI.icon.arrowUpRight}</a>`,
        })}
        ${UI.panel("平台连接状态", platformTable(), {
          flush: true,
          actions: `<a class="wb-btn wb-btn--ghost wb-btn--sm" href="#overview/connections">连接详情${UI.icon.arrowUpRight}</a>`,
        })}
      </div>

      ${scope === "shuangjie" ? shuangjieBlock() : ""}
    `;
  }

  /* ---------- KPI ---------- */
  function kpiBlock() {
    const todayOrders = DEMO.TODAY.orders;
    const todayKwh = DEMO.TODAY.kwh;
    const todayAmount = DEMO.TODAY.amount;
    const isSj = scope === "shuangjie";
    const mult = isSj ? 1 : 1;

    return [
      UI.kpi(
        "近 7 日订单",
        DEMO.fmtNum(Math.round(DEMO.TOTAL.orders7d * mult)),
        "笔",
        `今日 <b>${DEMO.fmtNum(todayOrders)}</b> 笔 · 日均 <b>${Math.round(DEMO.TOTAL.orders7d / 7)}</b> 笔`
      ),
      UI.kpi(
        "近 7 日充电量",
        DEMO.fmtNum(DEMO.TOTAL.kwh7d / 1000, 1),
        "MWh",
        `今日 <b>${DEMO.fmtNum(todayKwh / 1000, 1)}</b> MWh · 合计 ${DEMO.fmtNum(DEMO.TOTAL.kwh7d, 1)} kWh`
      ),
      UI.kpi(
        "近 7 日订单金额",
        DEMO.fmtNum(DEMO.TOTAL.amount7d / 10000, 2),
        "万元",
        `今日 <b>${DEMO.fmtNum(todayAmount / 10000, 2)}</b> 万元 · 合计 ${DEMO.fmtMoney(DEMO.TOTAL.amount7d)} 元`
      ),
      UI.kpi(
        "在册充电枪",
        DEMO.TOTAL.guns,
        "枪",
        `<b>${DEMO.STATIONS.length}</b> 站 · <b>${DEMO.TOTAL.piles}</b> 桩 · 有效 ${VALID_GUNS} 枪`
      ),
    ].join("");
  }

  /* ---------- 趋势 ---------- */
  function trendBody() {
    const series = DEMO.TREND[trendMetric];
    const meta = METRIC_META[trendMetric];
    const labels = DEMO.DAYS.map(d => d.slice(3) + "日");
    const maxV = Math.max(...series);
    const sum = series.reduce((a, b) => a + b, 0);
    const avg = sum / series.length;

    return `
      <div class="wb-chart-toolbar" style="margin-bottom:6px">
        <div class="wb-chart-readout">
          <span>合计 <b>${DEMO.fmtNum(sum)}</b> ${meta.unit}</span>
          <span>日均 <b>${DEMO.fmtNum(avg, meta.unit === "元" ? 0 : 1)}</b></span>
          <span>峰值 <b>${DEMO.fmtNum(maxV)}</b> · ${DEMO.DAYS[series.indexOf(maxV)].replace("-", "/")}</span>
        </div>
      </div>
      ${UI.lineChart(series, {
        w: 760, h: 180, labels,
        padL: 46, padB: 26,
      })}
      <div class="wb-chart-readout" style="margin-top:8px;padding-top:9px;border-top:1px solid var(--cg-line-hairline)">
        <span>点选日期查看当天三项值</span>
      </div>
      <div class="cg-segmented cg-segmented--compact" data-cg-segmented id="daySeg"
           style="margin-top:8px;flex-wrap:nowrap;overflow-x:auto">
        ${DEMO.DAYS.map((d, i) => `
          <button class="cg-segmented__item ${i === selectedDay ? "is-active" : ""}"
                  aria-selected="${i === selectedDay}" data-day="${i}"
                  style="flex:none">${d.replace("-", "/")}</button>`).join("")}
      </div>
      <div class="wb-kv" style="margin-top:12px;padding-top:11px;border-top:1px solid var(--cg-line-hairline)">
        <div class="wb-kv__item"><div class="wb-kv__k">当日订单量</div><div class="wb-kv__v">${DEMO.fmtNum(DEMO.TREND.orders[selectedDay])} 笔</div></div>
        <div class="wb-kv__item"><div class="wb-kv__k">当日电量</div><div class="wb-kv__v">${DEMO.fmtNum(DEMO.TREND.kwh[selectedDay], 1)} kWh</div></div>
        <div class="wb-kv__item"><div class="wb-kv__k">当日金额</div><div class="wb-kv__v">${DEMO.fmtMoney(DEMO.TREND.amount[selectedDay])} 元</div></div>
      </div>`;
  }

  /* ---------- 枪状态 ---------- */
  function gunStatusBody() {
    return `
      ${UI.distRows(DEMO.GUN_STATUS, DEMO.TOTAL.guns)}
      <div class="wb-kv" style="margin-top:14px;padding-top:12px;border-top:1px solid var(--cg-line-hairline)">
        <div class="wb-kv__item">
          <div class="wb-kv__k">最近观测</div>
          <div class="wb-kv__v wb-kv__v--mono">${DEMO.NOW.time}</div>
        </div>
        <div class="wb-kv__item">
          <div class="wb-kv__k">近 10 分钟有效状态</div>
          <div class="wb-kv__v">${VALID_GUNS} / ${DEMO.TOTAL.guns} 枪</div>
        </div>
      </div>
      <div class="wb-note" style="margin-top:12px">
        ${UI.icon.info}
        <span>故障 3 枪 · 离网 2 枪，需在异常处理中跟进。</span>
      </div>`;
  }

  /* ---------- 站点数据记录 ---------- */
  function stationTable() {
    const rows = DEMO.STATIONS.map(s => ({ ...s, id: s.id }));
    const cols = [
      { title: "站点 / 站号", render: s => `
        <a class="wb-copy" href="#catalog" style="text-decoration:none">
          <span style="color:var(--cg-fg-primary)">${s.name}</span>
        </a>
        <div style="font-family:var(--cg-font-mono);font-size:10px;color:var(--cg-fg-quaternary);margin-top:2px">${s.code}</div>` },
      { title: "桩 / 枪", num: false, render: s => `${s.piles} / ${s.guns}` },
      { title: "近 7 日订单", num: true, render: s => DEMO.fmtNum(s.orders7d) },
      { title: "累计订单", num: true, render: s => DEMO.fmtNum(s.ordersTotal) },
      { title: "状态", render: s => s.status === "online"
        ? UI.dotTag("正常", "live")
        : UI.tag("降级", "warn") },
    ];
    const foot = `<tr>
      <td colspan="2" style="text-align:right;color:var(--cg-fg-quaternary)">合计</td>
      <td class="is-num">${DEMO.fmtNum(DEMO.TOTAL.orders7d)}</td>
      <td class="is-num">${DEMO.fmtNum(DEMO.STATIONS.reduce((a, s) => a + s.ordersTotal, 0))}</td>
      <td></td>
    </tr>`;
    return UI.table(cols, rows, { foot });
  }

  /* ---------- 平台连接 ---------- */
  function platformTable() {
    const rows = DEMO.PLATFORMS.map(p => ({ ...p, id: p.id }));
    const cols = [
      { title: "平台", render: p => `
        <div style="color:var(--cg-fg-primary)">${p.name}</div>
        <div style="font-size:10px;color:var(--cg-fg-quaternary);margin-top:2px">${p.role}</div>` },
      { title: "状态", render: p => p.status === "online"
        ? `<span class="wb-tag wb-tag--live"><span class="wb-dot wb-dot--pulse"></span>${p.statusText}</span>`
        : p.status === "pending" ? UI.tag(p.statusText, "mute") : UI.tag(p.statusText, "warn") },
      { title: "最近通信", render: p => `<span style="font-family:var(--cg-font-mono);font-size:10.5px;color:var(--cg-fg-tertiary)">${p.lastComm}</span>` },
    ];
    return UI.table(cols, rows);
  }

  /* ---------- 双杰业务明细 ---------- */
  function shuangjieBlock() {
    const s = DEMO.SHUANGJIE;
    return `
      <div class="wb-panel wb-panel--glass" style="margin-top:14px">
        <div class="wb-panel__head">
          <h2 class="wb-panel__title">双杰业务明细</h2>
          <span class="wb-panel__sub">渠道：双杰</span>
          <div class="wb-panel__actions">
            <span class="wb-panel__sub">场站范围 ${s.stationScope}</span>
          </div>
        </div>
        <div class="wb-panel__body">
          <div class="wb-grid wb-grid--4" style="margin-bottom:14px">
            ${UI.kpi("入账订单", DEMO.fmtNum(s.receiptOrders), "笔", "已入账并完成核对")}
            ${UI.kpi("历史查询预览", DEMO.fmtNum(s.historyQueries), "条", "3.13 上游分页拉取")}
            ${UI.kpi("结算回调", DEMO.fmtNum(s.settleCallbacks), "笔", "已收结算通知")}
            ${UI.kpi("过程采样", DEMO.fmtNum(s.samples), "条", "3.14 订单过程明细")}
          </div>

          <div class="wb-grid" style="grid-template-columns:minmax(0,1fr) 300px">
            <div>
              <div class="wb-label" style="font-size:10px;color:var(--cg-fg-quaternary);letter-spacing:.08em;margin-bottom:8px">订单趋势（近 7 日）</div>
              ${UI.lineChart(s.orderTrend, {
                w: 620, h: 130, labels: DEMO.DAYS.map(d => d.slice(3)),
              })}
            </div>
            <div>
              <div style="font-size:10px;color:var(--cg-fg-quaternary);letter-spacing:.08em;margin-bottom:8px">费用构成</div>
              <div class="wb-dist">
                <div class="wb-dist__row">
                  <span class="wb-dist__name">电费</span>
                  <span class="wb-dist__bar"><span class="wb-dist__fill" style="width:${(s.feeBreak.electric / (s.feeBreak.electric + s.feeBreak.service) * 100).toFixed(1)}%"></span></span>
                  <span class="wb-dist__val">${DEMO.fmtNum(s.feeBreak.electric / 10000, 1)}</span>
                  <span class="wb-dist__pct">万</span>
                </div>
                <div class="wb-dist__row">
                  <span class="wb-dist__name">服务费</span>
                  <span class="wb-dist__bar"><span class="wb-dist__fill" style="width:${(s.feeBreak.service / (s.feeBreak.electric + s.feeBreak.service) * 100).toFixed(1)}%"></span></span>
                  <span class="wb-dist__val">${DEMO.fmtNum(s.feeBreak.service / 10000, 1)}</span>
                  <span class="wb-dist__pct">万</span>
                </div>
              </div>
              <div class="wb-kv" style="margin-top:14px">
                <div class="wb-kv__item"><div class="wb-kv__k">费用合计</div><div class="wb-kv__v">${DEMO.fmtMoney(s.feeBreak.electric + s.feeBreak.service)} 元</div></div>
              </div>
            </div>
          </div>
        </div>
      </div>`;
  }

  /* ---------- 绑定 ---------- */
  function bind(root) {
    root.querySelectorAll("#scopeSeg .cg-segmented__item").forEach(b => {
      b.addEventListener("click", () => {
        scope = b.dataset.scope;
        rerender();
      });
    });
    root.querySelectorAll("#trendSeg .cg-segmented__item").forEach(b => {
      b.addEventListener("click", () => {
        trendMetric = b.dataset.metric;
        document.getElementById("trendMetricLabel");
        rerender();
      });
    });
    root.querySelectorAll("#daySeg .cg-segmented__item").forEach(b => {
      b.addEventListener("click", () => {
        selectedDay = +b.dataset.day;
        rerender();
      });
    });
    const rf = root.querySelector('[data-act="refresh"]');
    if (rf) rf.addEventListener("click", () => UI.toast("已刷新 · " + DEMO.NOW.time));
    UI.bindCopy(root);
  }

  function rerender() {
    const host = document.getElementById("page");
    host.innerHTML = render();
    bind(host);
  }

  return { render, bind };
})();