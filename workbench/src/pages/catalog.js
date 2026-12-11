/* ============================================================
   页面：02 平台接入 / 03 站点档案
   ============================================================ */

/* ---------------- 02 平台接入 ---------------- */
const PAGE_ONBOARDING = (() => {
  let view = "consumer"; // provider | consumer

  function render() {
    return `
      ${UI.pageHead(
        "平台接入",
        "登记数据提供方与使用方，维护接入资料、授权站点与交付记录。",
        `<button class="wb-btn">${UI.icon.plus}接入提供方</button>
         <button class="wb-btn wb-btn--primary">${UI.icon.plus}登记使用方</button>`
      )}

      <div class="wb-tabs" id="onbTabs">
        <button class="wb-tab ${view === "provider" ? "is-active" : ""}" data-view="provider">接入提供方</button>
        <button class="wb-tab ${view === "consumer" ? "is-active" : ""}" data-view="consumer">管理使用方</button>
      </div>

      ${view === "consumer" ? consumerView() : providerView()}
    `;
  }

  /* 使用方视图（主图优先） */
  function consumerView() {
    return `
      <div class="wb-grid" style="grid-template-columns:minmax(0,1fr) 360px">
        <div class="wb-stack">
          ${UI.panel("平台状态", consumerStatus(), {
            flush: true,
            actions: `<span class="wb-panel__sub">3 个平台</span>`,
          })}
          ${UI.panel("平台与数据项矩阵", authorizeMatrix(), {
            flush: true,
            sub: "授权范围",
            actions: `<span class="wb-panel__sub">变更即时生效</span>`,
          })}
          ${UI.panel("接入推进", channelPipeline(), {})}
        </div>
        <div class="wb-stack">
          ${UI.panel("数据项授权", authorizeList())}
          ${UI.panel("交付记录", deliveryList())}
        </div>
      </div>

      <div class="wb-grid" style="margin-top:14px;grid-template-columns:repeat(3,minmax(0,1fr))">
        ${consumerCard("特来电", "待登记", "mute", "尚未开始数据传输", "接入准备中", [
          ["授权站点", "—"], ["数据项", "—"], ["同步约定", "待确认"],
        ], "进入接入准备", "prepare")}
        ${consumerCard("智慧光储充运营", "已授权", "live", "读取 3 站档案与订单统计", "每 30 分钟拉取", [
          ["授权站点", "3 站"], ["数据项", "4 类"], ["同步约定", "已确认"],
        ], "编辑授权", "edit")}
        ${consumerCard("城市交通数据中心", "已登记", "info", "仅读取充电流水号", "每 6 小时拉取", [
          ["授权站点", "2 站"], ["数据项", "1 类"], ["同步约定", "已确认"],
        ], "编辑授权", "edit")}
      </div>
    `;
  }

  /* 平台 × 数据项矩阵 */
  function authorizeMatrix() {
    const items = ["站桩枪档案", "站点费率档案", "充电枪状态", "充电订单统计"];
    const platforms = [
      { name: "智慧光储充运营", grants: [true, true, true, true] },
      { name: "城市交通数据中心", grants: [false, false, false, true] },
      { name: "特来电", grants: [false, false, false, false] },
    ];
    return `
      <table class="wb-table">
        <thead>
          <tr>
            <th style="width:200px">平台</th>
            ${items.map(i => `<th style="text-align:center">${i}</th>`).join("")}
            <th style="text-align:center;width:76px">合计</th>
          </tr>
        </thead>
        <tbody>
          ${platforms.map(p => {
            const n = p.grants.filter(Boolean).length;
            return `<tr>
              <td class="is-strong">${p.name}</td>
              ${p.grants.map(g => `<td style="text-align:center">${
                g ? `<span style="color:var(--cg-data-live);display:inline-flex;vertical-align:-2px">${UI.icon.check}</span>`
                  : `<span class="wb-null" style="font-size:11px">—</span>`
              }</td>`).join("")}
              <td class="is-num">${n} / 4</td>
            </tr>`;
          }).join("")}
        </tbody>
      </table>`;
  }

  /* 接入推进 */
  function channelPipeline() {
    const steps = [
      ["双杰", "已连接", "live", "3.13 历史订单 · 3.14 过程明细联调中", 4, 4],
      ["智慧光储充运营", "已授权", "live", "4 类数据项全部开放读取", 4, 4],
      ["城市交通数据中心", "已登记", "info", "仅开放订单统计，待补授权协议", 2, 4],
      ["特来电", "待登记", "mute", "授权范围与同步频率待确认", 1, 4],
    ];
    return `
      <div class="wb-stack" style="gap:0">
        ${steps.map(([n, st, k, desc, cur, total], i) => `
          <div style="display:flex;align-items:center;gap:13px;padding:11px 0;${i !== steps.length - 1 ? "border-bottom:1px solid var(--cg-line-hairline)" : ""}">
            <span class="wb-tag wb-tag--${k}" style="flex:none;width:70px;justify-content:center">${st}</span>
            <div style="flex:1 1 auto;min-width:0">
              <div style="font-size:12px;color:var(--cg-fg-primary)">${n}</div>
              <div style="font-size:10.5px;color:var(--cg-fg-quaternary);margin-top:3px">${desc}</div>
            </div>
            <div style="width:96px;flex:none">
              <div class="wb-progress"><div class="wb-progress__fill" style="width:${(cur / total * 100)}%"></div></div>
            </div>
            <span class="wb-panel__sub" style="flex:none;width:30px;text-align:right">${cur}/${total}</span>
          </div>`).join("")}
      </div>`;
  }

  function consumerStatus() {
    const cols = [
      { title: "平台", render: p => `
        <div style="color:var(--cg-fg-primary)">${p.name}</div>
        <div style="font-size:10px;color:var(--cg-fg-quaternary);margin-top:2px">${p.role}</div>` },
      { title: "数据来源", render: () => "双杰" },
      { title: "授权站点", render: p => p.name === "特来电" ? '<span class="wb-null">—</span>' : "3 站" },
      { title: "数据项", render: p => p.name === "特来电" ? '<span class="wb-null">—</span>' : "站桩枪档案 / 枪状态 / 订单统计" },
      { title: "同步约定", render: p => p.name === "特来电" ? "待确认" : "每 30 分钟" },
      { title: "状态", render: p => p.status === "online"
        ? `<span class="wb-tag wb-tag--live"><span class="wb-dot"></span>${p.statusText}</span>`
        : UI.tag(p.statusText, p.status === "pending" ? "mute" : "info") },
      { title: "", render: () => `<span class="wb-btn wb-btn--ghost wb-btn--sm">查看</span>` },
    ];
    return UI.table(cols, DEMO.PLATFORMS);
  }

  function authorizeList() {
    const items = [
      ["站桩枪档案", "3 站 / 24 桩 / 48 枪", true],
      ["站点费率档案", "分时费率", true],
      ["充电枪状态", "近 10 分钟", true],
      ["充电订单统计", "近 7 日 720 笔", true],
    ];
    return `<div class="wb-stack" style="gap:9px">${items.map(([n, s, on]) => `
      <div class="wb-row" style="display:flex;align-items:center;justify-content:space-between;gap:10px">
        <div style="min-width:0">
          <div style="font-size:12px;color:var(--cg-fg-primary)">${n}</div>
          <div style="font-size:10.5px;color:var(--cg-fg-quaternary);margin-top:2px">${s}</div>
        </div>
        <span class="wb-tag wb-tag--live" style="flex:none">已授权</span>
      </div>`).join("")}</div>
      <div class="wb-note" style="margin-top:12px">${UI.icon.info}<span>授权变更后立即生效，下游下次拉取即可读取。</span></div>`;
  }

  function deliveryList() {
    const recs = [
      ["2026-12-11 10:50", "订单统计", "720 笔"],
      ["2026-12-11 10:48", "枪状态", "48 枪"],
      ["2026-12-11 10:46", "站桩枪档案", "3 站"],
      ["2026-12-10 18:00", "订单统计", "604 笔"],
    ];
    return `<div class="wb-stack" style="gap:0">${recs.map(([t, n, c], i) => `
      <div style="display:flex;align-items:center;gap:10px;padding:8px 0;${i !== recs.length - 1 ? "border-bottom:1px solid var(--cg-line-hairline)" : ""}">
        <span style="font-family:var(--cg-font-mono);font-size:10px;color:var(--cg-fg-quaternary);flex:none">${t}</span>
        <span style="flex:1 1 auto;font-size:11.5px;color:var(--cg-fg-secondary);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${n}</span>
        <span style="font-size:11px;color:var(--cg-fg-tertiary);flex:none">${c}</span>
      </div>`).join("")}</div>`;
  }

  function consumerCard(name, statusText, kind, desc, sync, kv, action, act) {
    return UI.panel(name, `
      <div style="display:flex;flex-direction:column;gap:11px">
        <div style="display:flex;align-items:center;gap:8px">
          <span class="wb-tag wb-tag--${kind}">${statusText}</span>
          <span style="font-size:11px;color:var(--cg-fg-quaternary)">${sync}</span>
        </div>
        <div style="font-size:11.5px;color:var(--cg-fg-tertiary);line-height:1.55">${desc}</div>
        <div class="wb-kv" style="grid-template-columns:repeat(3,1fr);gap:8px">
          ${kv.map(([k, v]) => `<div class="wb-kv__item"><div class="wb-kv__k">${k}</div><div class="wb-kv__v" style="font-size:11.5px">${v}</div></div>`).join("")}
        </div>
        <button class="wb-btn wb-btn--sm" data-act="${act}" style="align-self:flex-start">${action}${UI.icon.arrowRight}</button>
      </div>`, { cls: "wb-panel--glass" });
  }

  /* 提供方视图 */
  function providerView() {
    return `
      <div class="wb-grid wb-grid--sidebar-l">
        ${UI.panel("接入资料", `
          <div class="wb-stack" style="gap:12px">
            <div class="wb-field"><span class="wb-field__label">名称</span><div class="wb-input" style="display:flex;align-items:center;color:var(--cg-fg-primary)">双杰</div></div>
            <div class="wb-field"><span class="wb-field__label">平台标识</span><div class="wb-input" style="display:flex;align-items:center;font-family:var(--cg-font-mono);font-size:11px">SJ-DATA-EXCHANGE</div></div>
            <div class="wb-field"><span class="wb-field__label">对接负责人</span><div class="wb-input" style="display:flex;align-items:center">王工 · 138****6621</div></div>
            <div class="wb-field"><span class="wb-field__label">数据传输方式</span><div class="wb-input" style="display:flex;align-items:center">主动查询 + 入站回调</div></div>
            <div class="wb-field"><span class="wb-field__label">试点站</span>
              <div style="display:flex;gap:6px;flex-wrap:wrap">
                ${DEMO.STATIONS.map(s => `<span class="wb-tag">${s.name}</span>`).join("")}
              </div>
            </div>
            <div class="wb-field"><span class="wb-field__label">待确认事项</span>
              <div class="wb-note wb-note--warn">${UI.icon.alert}<span>3.14 订单过程明细接口尚未联调完成，暂不纳入试点数据范围。</span></div>
            </div>
          </div>`, { actions: `<span class="wb-panel__sub">已保存</span>` })}

        <div class="wb-stack">
          ${UI.panel("已接入渠道", channelList([
            ["双杰", "已连接", "live", "3.13 历史订单 + 3.14 过程明细", "联调", true],
            ["特来电", "待接入", "mute", "尚未开始数据传输", "接入准备", false],
          ]))}
          ${UI.panel("接入清单", `
            <div class="wb-dl">
              <dt>接入方式</dt><dd class="is-strong">主动查询 + 回调</dd>
              <dt>鉴权</dt><dd>Token + 验签</dd>
              <dt>试点站</dt><dd>3 站 / 24 桩 / 48 枪</dd>
              <dt>数据范围</dt><dd>站桩枪档案、订单、结算</dd>
            </div>`)}
        </div>
      </div>`;
  }

  function channelList(list) {
    return `<div class="wb-stack" style="gap:0">${list.map(([name, st, kind, desc, act, ok], i) => `
      <div style="display:flex;align-items:center;gap:11px;padding:10px 0;${i !== list.length - 1 ? "border-bottom:1px solid var(--cg-line-hairline)" : ""}">
        <div style="flex:1 1 auto;min-width:0">
          <div style="display:flex;align-items:center;gap:7px">
            <span style="font-size:12.5px;color:var(--cg-fg-primary)">${name}</span>
            <span class="wb-tag wb-tag--${kind}">${st}</span>
          </div>
          <div style="font-size:10.5px;color:var(--cg-fg-quaternary);margin-top:3px">${desc}</div>
        </div>
        <button class="wb-btn wb-btn--sm" data-act="${ok ? "sandbox" : "prepare"}" style="flex:none">${act}</button>
      </div>`).join("")}</div>`;
  }

  function bind(root) {
    root.querySelectorAll("#onbTabs .wb-tab").forEach(t => {
      t.addEventListener("click", () => { view = t.dataset.view; rerender(); });
    });
    root.querySelectorAll('[data-act="prepare"]').forEach(b => {
      b.addEventListener("click", () => App.go("onboarding/prepare"));
    });
    root.querySelectorAll('[data-act="sandbox"]').forEach(b => {
      b.addEventListener("click", () => App.go("sandbox"));
    });
    root.querySelectorAll('[data-act="edit"]').forEach(b => {
      b.addEventListener("click", () => UI.toast("本地预览：授权编辑已模拟打开"));
    });
  }

  function rerender() {
    const host = document.getElementById("page");
    host.innerHTML = render();
    bind(host);
  }

  return { render, bind };
})();


/* ---------------- 02b 接入准备 ---------------- */
const PAGE_PREPARE = (() => {
  function render() {
    return `
      ${UI.pageHead(
        "接入准备 · 特来电",
        "登记使用方接入所需的基础信息与授权范围，完成后即可开始数据传输。",
        `<a class="wb-btn" href="#onboarding">${UI.icon.arrowRight}返回平台接入</a>
         <button class="wb-btn wb-btn--primary">保存草稿</button>`
      )}

      <div class="wb-grid" style="grid-template-columns:minmax(0,1fr) 380px">
        ${UI.panel("接入信息", `
          <div class="wb-grid wb-grid--2" style="gap:14px">
            <div class="wb-field"><span class="wb-field__label">平台名称</span><input class="wb-input" value="特来电"></div>
            <div class="wb-field"><span class="wb-field__label">平台标识</span><input class="wb-input" value="TELD-DATA" style="font-family:var(--cg-font-mono);font-size:11px"></div>
            <div class="wb-field"><span class="wb-field__label">对接负责人</span><input class="wb-input" placeholder="待填写"></div>
            <div class="wb-field"><span class="wb-field__label">联系方式</span><input class="wb-input" placeholder="待填写"></div>
            <div class="wb-field"><span class="wb-field__label">同步频率</span>
              <select class="wb-select"><option>每 30 分钟</option><option>每 1 小时</option><option>每 6 小时</option></select>
            </div>
            <div class="wb-field"><span class="wb-field__label">授权站点</span>
              <select class="wb-select"><option>全部 3 站</option><option>仅示例服务区东站</option></select>
            </div>
          </div>
          <div class="wb-divider" style="height:1px;background:var(--cg-line-hairline);margin:16px 0"></div>
          <div class="wb-field"><span class="wb-field__label">数据项授权</span>
            <div class="wb-stack" style="gap:8px;margin-top:4px">
              ${[["站桩枪档案", true], ["站点费率档案", true], ["充电枪状态", true], ["充电订单统计", false]].map(([n, on]) => `
                <label style="display:flex;align-items:center;gap:9px;font-size:12px;color:var(--cg-fg-secondary);cursor:pointer">
                  <span style="width:13px;height:13px;border-radius:3px;border:1px solid ${on ? "var(--cg-line-mid)" : "var(--cg-line-soft)"};background:${on ? "var(--cg-fg-primary)" : "transparent"};display:grid;place-items:center;color:var(--cg-surface-void);flex:none">
                    ${on ? UI.icon.check : ""}
                  </span>${n}
                </label>`).join("")}
            </div>
          </div>`, { actions: `<span class="wb-panel__sub">草稿未保存</span>` })}

        <div class="wb-stack">
          ${UI.panel("准备进度", `
            <div class="wb-stack" style="gap:12px">
              ${[
                ["登记平台信息", "已完成", "live"],
                ["确认授权站点", "已完成", "live"],
                ["确认数据项", "进行中", "warn"],
                ["填写对接负责人", "待完成", "mute"],
                ["开始数据传输", "未开始", "mute"],
              ].map(([n, s, k]) => `
                <div style="display:flex;align-items:center;gap:10px">
                  <span class="wb-dot" style="color:var(--cg-${k === "live" ? "data-live" : k === "warn" ? "data-amber" : "fg-quaternary"});background:currentColor"></span>
                  <span style="flex:1 1 auto;font-size:12px;color:var(--cg-fg-secondary)">${n}</span>
                  <span class="wb-tag wb-tag--${k === "mute" ? "mute" : k}">${s}</span>
                </div>`).join("")}
            </div>`, { tight: true })}
          ${UI.panel("说明", `
            <div class="wb-note">${UI.icon.info}<span>接入准备完成前，该使用方不会出现在「智慧光储充数据提供」的读取范围内。</span></div>`, { tight: true })}
        </div>
      </div>`;
  }
  function bind() {}
  return { render, bind };
})();


/* ---------------- 03 站点档案 ---------------- */
const PAGE_CATALOG = (() => {
  let mapMode = "map";       // map | card
  let selected = 0;          // 站点索引
  let openPile = 0;          // 展开的桩
  let openGun = null;        // 展开的枪

  function render() {
    const st = DEMO.STATIONS[selected];
    return `
      ${UI.pageHead(
        "站点档案",
        "保留站 → 桩 → 枪 的层级，查看已入库档案、枪状态分布与近 7 日订单。",
        `<button class="wb-btn">${UI.icon.download}导出本站档案</button>
         <button class="wb-btn">查看本站授权平台</button>`
      )}

      <div class="wb-toolbar">
        <div class="wb-field" style="min-width:150px">
          <span class="wb-field__label">数据来源</span>
          <select class="wb-select"><option>全部来源</option><option>双杰</option></select>
        </div>
        <div class="wb-field" style="min-width:190px">
          <span class="wb-field__label">站点</span>
          <select class="wb-select" id="stationSelect">
            ${DEMO.STATIONS.map((s, i) => `<option value="${i}" ${i === selected ? "selected" : ""}>${s.name}</option>`).join("")}
          </select>
        </div>
        <div class="wb-toolbar__spacer"></div>
        <div class="cg-segmented cg-segmented--compact" data-cg-segmented id="mapMode">
          <button class="cg-segmented__item ${mapMode === "map" ? "is-active" : ""}" aria-selected="${mapMode === "map"}" data-mode="map">地图</button>
          <button class="cg-segmented__item ${mapMode === "card" ? "is-active" : ""}" aria-selected="${mapMode === "card"}" data-mode="card">卡片</button>
        </div>
      </div>

      <div class="wb-grid" style="grid-template-columns:minmax(0,1fr) 420px;margin-bottom:14px">
        ${UI.panel("站点分布", mapMode === "map" ? mapBody() : cardBody(), {
          flush: true,
          actions: `<span class="wb-panel__sub">${DEMO.STATIONS.length} 站 · 位置为示意坐标</span>`,
        })}
        ${UI.panel(`${st.name} · ${st.code}`, stationDetail(st), {
          actions: `<span class="wb-tag">${st.version}</span>`,
        })}
      </div>

      ${UI.panel("设备层级 · 站 → 桩 → 枪", deviceTree(st), {
        flush: true,
        sub: `${st.piles} 桩 / ${st.guns} 枪`,
        actions: `<div class="wb-field" style="flex-direction:row;align-items:center;gap:7px">
            <span class="wb-field__label" style="white-space:nowrap">按桩号选择充电桩</span>
            <select class="wb-select" style="width:132px;height:26px;font-size:11px">
              <option>全部桩</option>
              ${DEMO.buildHierarchy(selected).map(p => `<option>${p.name}</option>`).join("")}
            </select>
          </div>`,
      })}
    `;
  }

  /* 地图 */
  function mapBody() {
    return `
      <div class="wb-map" style="height:326px">
        <svg class="wb-map__svg" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path class="wb-map__path" d="M 38 44 Q 46 54 54 62"/>
          <path class="wb-map__path" d="M 54 62 Q 63 48 72 34"/>
        </svg>
        ${DEMO.STATIONS.map((s, i) => `
          <div class="wb-marker ${i === selected ? "is-active" : ""}"
               style="left:${s.coordPct.x}%;top:${s.coordPct.y}%"
               data-marker="${i}">
            <span class="wb-marker__pin"></span>
            <span class="wb-marker__label">${s.name}</span>
          </div>`).join("")}
      </div>`;
  }

  /* 卡片对比 */
  function cardBody() {
    return `
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;padding:16px">
        ${DEMO.STATIONS.map((s, i) => `
          <div class="wb-panel ${i === selected ? "wb-panel--glass" : ""}" data-card="${i}"
               style="cursor:pointer;${i === selected ? "border-color:var(--cg-line-soft)" : ""}">
            <div class="wb-panel__body wb-panel__body--tight">
              <div style="display:flex;align-items:center;gap:7px;margin-bottom:9px">
                <span class="wb-marker__pin" style="width:7px;height:7px;box-shadow:0 0 0 2px ${s.status === "online" ? "rgba(74,222,128,.18)" : "rgba(240,161,60,.18)"},0 0 10px ${s.status === "online" ? "rgba(74,222,128,.5)" : "rgba(240,161,60,.5)"};background:${s.status === "online" ? "var(--cg-data-live)" : "var(--cg-data-amber)"}"></span>
                <span style="font-size:12.5px;color:var(--cg-fg-primary)">${s.name}</span>
              </div>
              <div class="wb-kv" style="grid-template-columns:1fr 1fr;gap:9px">
                <div class="wb-kv__item"><div class="wb-kv__k">最近活动</div><div class="wb-kv__v" style="font-size:11px">${s.lastActive}</div></div>
                <div class="wb-kv__item"><div class="wb-kv__k">桩 / 枪</div><div class="wb-kv__v" style="font-size:11px">${s.piles} / ${s.guns}</div></div>
                <div class="wb-kv__item"><div class="wb-kv__k">空闲 / 充电中</div><div class="wb-kv__v" style="font-size:11px">${5 + i} / ${6 + i}</div></div>
                <div class="wb-kv__item"><div class="wb-kv__k">近 7 日订单</div><div class="wb-kv__v" style="font-size:11px">${DEMO.fmtNum(s.orders7d)}</div></div>
              </div>
            </div>
          </div>`).join("")}
      </div>`;
  }

  /* 单站详情 */
  function stationDetail(st) {
    const dist = [
      { label: "充电中", count: 7 + selected, color: "live" },
      { label: "空闲", count: 5, color: "normal" },
      { label: "故障", count: 1 + (selected === 2 ? 1 : 0), color: "bad" },
      { label: "待更新", count: selected === 2 ? 2 : 1, color: "warn" },
    ];
    return `
      <div class="wb-dl" style="margin-bottom:14px">
        <dt>来源</dt><dd class="is-strong">${st.source}</dd>
        <dt>区域</dt><dd>${st.region}</dd>
        <dt>坐标</dt><dd class="is-mono">${st.coord}</dd>
        <dt>桩 / 枪</dt><dd class="is-strong">${st.piles} / ${st.guns}</dd>
        <dt>档案版本</dt><dd class="is-mono">${st.version}</dd>
        <dt>已入库档案</dt><dd>站 1 · 桩 8 · 枪 16</dd>
      </div>
      <div style="font-size:10px;color:var(--cg-fg-quaternary);letter-spacing:.08em;margin-bottom:8px">枪状态分布</div>
      ${UI.distRows(dist, st.guns)}
      <div class="wb-kv" style="margin-top:13px;padding-top:12px;border-top:1px solid var(--cg-line-hairline)">
        <div class="wb-kv__item"><div class="wb-kv__k">近 7 日订单</div><div class="wb-kv__v">${DEMO.fmtNum(st.orders7d)} 笔</div></div>
        <div class="wb-kv__item"><div class="wb-kv__k">近 7 日金额</div><div class="wb-kv__v">${DEMO.fmtMoney(st.amount7d)} 元</div></div>
        <div class="wb-kv__item"><div class="wb-kv__k">近 7 日电量</div><div class="wb-kv__v">${DEMO.fmtNum(st.kwh7d, 1)} kWh</div></div>
        <div class="wb-kv__item"><div class="wb-kv__k">最近活动</div><div class="wb-kv__v">${st.lastActive}</div></div>
      </div>`;
  }

  /* 设备层级表 */
  function deviceTree(st) {
    const piles = DEMO.buildHierarchy(selected);
    let rows = "";

    rows += `<tr class="wb-table tbody"><td colspan="6" style="padding:9px 12px;background:var(--cg-overlay-1)">
      <span style="font-size:11px;color:var(--cg-fg-tertiary)">${st.name}</span>
      <span style="font-family:var(--cg-font-mono);font-size:10px;color:var(--cg-fg-quaternary);margin-left:8px">${st.code}</span>
    </td></tr>`;

    piles.forEach((p, pi) => {
      const isOpenPile = openPile === pi;
      rows += `<tr class="wb-tree-row" data-pile="${pi}" style="cursor:pointer">
        <td style="padding-left:20px">
          <span class="wb-tree-caret ${isOpenPile ? "is-open" : ""}">${UI.icon.chevron}</span>
          <span style="color:var(--cg-fg-primary)">${p.name}</span>
          <span style="font-family:var(--cg-font-mono);font-size:10px;color:var(--cg-fg-quaternary);margin-left:7px">${p.code}</span>
        </td>
        <td style="font-size:11px;color:var(--cg-fg-tertiary)">${p.guns.length} 枪</td>
        <td class="is-num">${DEMO.fmtNum(p.orders7d)}</td>
        <td>${p.guns.map(g => `<span class="wb-tag ${g.status === "charging" ? "wb-tag--live" : g.status === "fault" ? "wb-tag--bad" : g.status === "pending" ? "wb-tag--warn" : ""}">${g.statusText}</span>`).join(" ")}</td>
        <td class="is-mono is-muted">${p.guns[0].observed}</td>
        <td style="text-align:right"><span class="wb-btn wb-btn--ghost wb-btn--sm">${isOpenPile ? "收起" : "展开"}</span></td>
      </tr>`;

      if (isOpenPile) {
        p.guns.forEach((g, gi) => {
          const gunOpen = openGun === `${pi}-${gi}`;
          rows += `<tr class="wb-tree-row" data-gun="${pi}-${gi}" style="cursor:pointer;background:var(--cg-overlay-1)">
            <td style="padding-left:48px">
              <span style="color:var(--cg-fg-secondary)">${g.name}</span>
              <span style="font-family:var(--cg-font-mono);font-size:10px;color:var(--cg-fg-quaternary);margin-left:7px">${g.code}</span>
            </td>
            <td>${UI.gunTag(g.status)}</td>
            <td class="is-num">${DEMO.fmtNum(g.orders7d)}</td>
            <td colspan="2" class="is-mono is-muted">最近入库观测 ${g.observed}</td>
            <td style="text-align:right"><span class="wb-btn wb-btn--ghost wb-btn--sm">${gunOpen ? "收起订单" : "关联订单"}</span></td>
          </tr>`;
          if (gunOpen) {
            const linked = DEMO.ORDERS.filter(o => o.gun === g.name.split("-").slice(1).join("-") || true).slice(0, 3);
            rows += `<tr class="wb-expand-row"><td colspan="6"><div class="wb-expand-inner">
              <div style="font-size:10.5px;color:var(--cg-fg-quaternary);margin-bottom:8px">关联订单（最近 3 笔）</div>
              <table class="wb-table">
                <thead><tr><th>订单编号</th><th>开始时间</th><th class="is-num">电量</th><th class="is-num">总额</th><th>状态</th></tr></thead>
                <tbody>
                  ${linked.map(o => `<tr>
                    <td class="is-mono"><span class="wb-copy" data-copy="${o.no}">${o.no}</span></td>
                    <td class="is-mono is-muted">${o.startDate} ${o.startTime}</td>
                    <td class="is-num">${DEMO.fmtNum(o.kwh, 2)}</td>
                    <td class="is-num">${DEMO.fmtMoney(o.total)}</td>
                    <td>${UI.tag(o.status === "settled" ? "已入库" : "已查询", o.status === "settled" ? "live" : "info")}</td>
                  </tr>`).join("")}
                </tbody>
              </table>
            </div></td></tr>`;
          }
        });
      }
    });

    const cols = [
      { title: "充电桩 / 充电枪", width: "38%" },
      { title: "枪状态 / 枪数", width: "16%" },
      { title: "近 7 日订单", num: true, width: "12%" },
      { title: "枪状态", width: "18%" },
      { title: "最近观测", width: "11%" },
      { title: "", width: "5%" },
    ];

    return `<div class="wb-table-wrap" style="max-height:420px">
      <table class="wb-table">
        <thead><tr>${cols.map(c => `<th class="${c.num ? "is-num" : ""}" style="${c.width ? "width:" + c.width : ""}">${c.title}</th>`).join("")}</tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
  }

  function bind(root) {
    root.querySelectorAll("#mapMode .cg-segmented__item").forEach(b => {
      b.addEventListener("click", () => { mapMode = b.dataset.mode; rerender(); });
    });
    root.querySelectorAll("[data-marker]").forEach(m => {
      m.addEventListener("click", () => { selected = +m.dataset.marker; openPile = 0; openGun = null; rerender(); });
    });
    root.querySelectorAll("[data-card]").forEach(c => {
      c.addEventListener("click", () => { selected = +c.dataset.card; openPile = 0; openGun = null; rerender(); });
    });
    const sel = root.querySelector("#stationSelect");
    if (sel) sel.addEventListener("change", () => { selected = +sel.value; openPile = 0; openGun = null; rerender(); });
    root.querySelectorAll("[data-pile]").forEach(r => {
      r.addEventListener("click", () => {
        const pi = +r.dataset.pile;
        openPile = openPile === pi ? -1 : pi;
        openGun = null;
        rerender();
      });
    });
    root.querySelectorAll("[data-gun]").forEach(r => {
      r.addEventListener("click", (e) => {
        e.stopPropagation();
        const key = r.dataset.gun;
        openGun = openGun === key ? null : key;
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