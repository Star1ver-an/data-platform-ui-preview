/* ============================================================
   页面：06 接口联调 / 07 报文工作台
   ============================================================ */

/* ---------------- 06 接口联调 ---------------- */
const PAGE_SANDBOX = (() => {
  let apiId = "3.13";
  let state = "success";   // loading | success | error | unconfigured

  const APIS = {
    "3.1":  { name: "访问 Token",       params: [], result: null },
    "3.2":  { name: "站桩枪档案",       params: [["station", "站号", "0ST-SHA-001"], ["type", "档案类型", "全部"]], result: null },
    "3.7":  { name: "单站充电枪状态",   params: [["station", "站号", "0ST-SHA-001"]], result: null },
    "3.13": { name: "历史订单",         params: [["station", "站号", "0ST-SHA-001"], ["start", "开始时间（北京时间）", "2026-12-09 00:00:00"], ["end", "结束时间（北京时间）", "2026-12-09 23:59:59"], ["page", "页码", "1"], ["size", "每页条数", "20"]], result: DEMO.API_RESULT },
    "3.14": { name: "订单过程明细",     params: [["orderNo", "订单编号", "DEMO-ORD-0001"]], result: null, unconfigured: true },
  };

  function render() {
    return `
      ${UI.pageHead(
        "接口联调",
        "以「双杰正式请求」联调上游接口，左侧参数、右侧结果。所有请求由本地模拟。",
        `<span class="wb-tag wb-tag--live"><span class="wb-dot"></span>可联调</span>
         <button class="wb-btn">${UI.icon.refresh}重置参数</button>`,
        UI.tag("双杰正式请求", "info")
      )}

      <!-- 接口选择 -->
      <div class="wb-toolbar">
        <div class="cg-segmented cg-segmented--compact" data-cg-segmented id="apiSeg"
             style="flex-wrap:wrap">
          ${DEMO.API_CASES.map(c => `
            <button class="cg-segmented__item ${apiId === c.id ? "is-active" : ""}"
                    aria-selected="${apiId === c.id}" data-api="${c.id}">
              ${c.id} ${c.name}
              ${!c.configured ? `<span style="font-size:9px;opacity:.55">未配置</span>` : ""}
            </button>`).join("")}
        </div>
      </div>

      <div class="wb-split">
        <!-- 左：参数 -->
        <div class="wb-split__left">
          <div>
            <div style="font-size:10.5px;color:var(--cg-fg-quaternary);letter-spacing:.06em;margin-bottom:9px">请求参数</div>
            <div class="wb-stack" style="gap:10px">
              <div class="wb-field">
                <span class="wb-field__label">请求地址</span>
                <div class="wb-input" style="display:flex;align-items:center;font-family:var(--cg-font-mono);font-size:10.5px;color:var(--cg-fg-secondary);overflow:hidden;text-overflow:ellipsis">${APIS[apiId].unconfigured ? '<span class="wb-null">待配置</span>' : "https://api.example-shuangjie.test/v1"}</div>
              </div>
              ${(APIS[apiId].params || []).map(([k, label, v]) => `
                <div class="wb-field">
                  <span class="wb-field__label">${label} <span style="font-family:var(--cg-font-mono);font-size:9.5px;opacity:.6">${k}</span></span>
                  <input class="wb-input" value="${v}" style="font-family:var(--cg-font-mono);font-size:11px" ${APIS[apiId].unconfigured ? "disabled" : ""}>
                </div>`).join("")}
              ${!APIS[apiId].params?.length ? `<div class="wb-note">${UI.icon.info}<span>该接口无需参数，直接发起请求。</span></div>` : ""}
            </div>
          </div>

          <div style="margin-top:auto;padding-top:14px;border-top:1px solid var(--cg-line-hairline)">
            <div style="display:flex;gap:7px">
              <button class="wb-btn wb-btn--primary" data-act="send" ${APIS[apiId].unconfigured ? "disabled" : ""} style="flex:1 1 auto">
                ${UI.icon.arrowRight}发起请求
              </button>
              <button class="wb-btn" data-act="copy-curl" ${APIS[apiId].unconfigured ? "disabled" : ""} title="复制 cURL">复制</button>
            </div>
            <div style="font-size:10px;color:var(--cg-fg-quaternary);margin-top:8px;line-height:1.55">
              联调环境：正式 · 需验签 · 结果不写入业务库
            </div>
          </div>
        </div>

        <!-- 右：结果 -->
        <div class="wb-split__right">
          <div style="display:flex;align-items:center;gap:10px">
            <div style="font-size:10.5px;color:var(--cg-fg-quaternary);letter-spacing:.06em">处理结果</div>
            <div style="margin-left:auto;display:flex;gap:6px">
              ${["success", "loading", "error", "unconfigured"].map(s => `
                <button class="wb-tag ${state === s ? "wb-tag--info" : ""}" data-state="${s}" style="cursor:pointer;border-style:${state === s ? "solid" : "dashed"}">
                  ${{ success: "成功", loading: "请求中", error: "失败", unconfigured: "待配置" }[s]}
                </button>`).join("")}
            </div>
          </div>
          ${resultBody()}
        </div>
      </div>
    `;
  }

  function resultBody() {
    if (APIS[apiId].unconfigured || state === "unconfigured") {
      return `
        <div class="wb-state">
          <div class="wb-state__icon">${UI.icon.info}</div>
          <div class="wb-state__title">该接口待配置</div>
          <div class="wb-state__desc">${APIS[apiId].name}（${apiId}）尚未配置连接地址与凭证，请先到系统设置完成配置。</div>
          <a class="wb-btn wb-btn--sm" href="#settings" style="margin-top:6px">前往系统设置${UI.icon.arrowRight}</a>
        </div>`;
    }
    if (state === "loading") {
      return `
        <div style="display:flex;flex-direction:column;gap:12px">
          <div class="wb-note">${UI.icon.refresh}<span>正在请求上游，预计 200ms 内返回…</span></div>
          ${UI.skeletonRows(2, 4)}
          <div class="wb-skel" style="height:120px"></div>
        </div>`;
    }
    if (state === "error") {
      return `
        <div class="wb-note wb-note--bad" style="margin-bottom:12px">${UI.icon.alert}<span>HTTP 504 · 上游网关超时（30.0s）· 已自动重试 2 次</span></div>
        <div class="wb-kv" style="margin-bottom:14px">
          <div class="wb-kv__item"><div class="wb-kv__k">HTTP 状态</div><div class="wb-kv__v" style="color:var(--cg-data-alert)">504 Gateway Timeout</div></div>
          <div class="wb-kv__item"><div class="wb-kv__k">耗时</div><div class="wb-kv__v">30,012 ms</div></div>
          <div class="wb-kv__item"><div class="wb-kv__k">验签结果</div><div class="wb-kv__v">—</div></div>
        </div>
        <div class="wb-code" style="font-size:10.5px">${JSON.stringify({
          code: 504,
          message: "upstream gateway timeout",
          traceId: "sj-20261211-101204-8f3a",
          retry: 2,
        }, null, 2)}</div>
        <button class="wb-btn wb-btn--sm" style="margin-top:12px;align-self:flex-start" data-act="send">${UI.icon.refresh}重新请求</button>`;
    }

    const r = DEMO.API_RESULT;
    return `
      <div class="wb-note wb-note--ok">${UI.icon.check}<span>请求成功 · HTTP ${r.response.http} · 耗时 ${r.response.elapsed} · ${r.response.sign}</span></div>

      <div class="wb-grid wb-grid--4" style="gap:10px">
        ${UI.kpi("上游总记录", r.response.upstreamTotal, "条", "")}
        ${UI.kpi("本页收到", r.response.received, "条", "")}
        ${UI.kpi("归属匹配", r.response.matched, "条", "")}
        ${UI.kpi("归属不匹配", r.response.unmatched, "条", "")}
      </div>

      <div>
        <div style="display:flex;align-items:center;gap:9px;margin-bottom:8px">
          <div style="font-size:10.5px;color:var(--cg-fg-quaternary);letter-spacing:.06em">示例逐笔</div>
          <span class="wb-tag wb-tag--warn" style="margin-left:auto">1 条归属不匹配</span>
        </div>
        <div class="wb-table-wrap" style="border:1px solid var(--cg-line-hairline);border-radius:var(--cg-radius-sm);max-height:150px">
          <table class="wb-table">
            <thead><tr><th>订单编号</th><th>站号</th><th>枪</th><th class="is-num">电量</th><th>归属</th></tr></thead>
            <tbody>
              ${DEMO.ORDERS.slice(0, 5).map((o, i) => `<tr>
                <td class="is-mono" style="font-size:10.5px">${o.no}</td>
                <td class="is-mono" style="font-size:10.5px">${o.station.code}</td>
                <td class="is-mono" style="font-size:10.5px">${o.gun}</td>
                <td class="is-num">${DEMO.fmtNum(o.kwh, 2)}</td>
                <td>${i === 4 ? `<span class="wb-tag wb-tag--warn">不匹配</span>` : `<span class="wb-tag wb-tag--live">已匹配</span>`}</td>
              </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div class="wb-kv" style="padding-top:12px;border-top:1px solid var(--cg-line-hairline)">
        <div class="wb-kv__item"><div class="wb-kv__k">归档信息</div><div class="wb-kv__v wb-kv__v--mono" style="font-size:10.5px">${r.response.archived}</div></div>
        <div class="wb-kv__item"><div class="wb-kv__k">归档时间</div><div class="wb-kv__v wb-kv__v--mono">2026-12-11 10:48:12</div></div>
      </div>

      <details style="margin-top:4px">
        <summary style="font-size:11px;color:var(--cg-fg-tertiary);cursor:pointer;padding:6px 0">查看原始响应</summary>
        <div class="wb-code" style="margin-top:8px;font-size:10.5px;max-height:180px">${JSON.stringify({
          code: 200,
          message: "success",
          data: {
            total: r.response.upstreamTotal,
            page: r.request.page,
            size: r.request.size,
            records: DEMO.ORDERS.slice(0, 2).map(o => ({
              orderNo: o.no, flowNo: o.flowNo,
              stationNo: o.station.code, gunNo: o.gun,
              kwh: o.kwh, amount: o.total,
            })),
          },
        }, null, 2)}</div>
      </details>`;
  }

  function bind(root) {
    root.querySelectorAll("#apiSeg .cg-segmented__item").forEach(b => {
      b.addEventListener("click", () => {
        apiId = b.dataset.api;
        state = APIS[apiId].unconfigured ? "unconfigured" : "success";
        rerender();
      });
    });
    root.querySelectorAll("[data-state]").forEach(b => {
      b.addEventListener("click", () => { state = b.dataset.state; rerender(); });
    });
    root.querySelectorAll('[data-act="send"]').forEach(b => {
      b.addEventListener("click", () => {
        state = "loading";
        rerender();
        setTimeout(() => { state = "success"; rerender(); UI.toast("请求完成 · HTTP 200 · 182ms"); }, 900);
      });
    });
    root.querySelectorAll('[data-act="copy-curl"]').forEach(b => {
      b.addEventListener("click", () => UI.toast("已复制 cURL 命令"));
    });
    UI.bindCopy(root);
  }

  function rerender() {
    const host = document.getElementById("page");
    host.innerHTML = render();
    bind(host);
  }

  return { render, bind };
})();


/* ---------------- 07 报文工作台 ---------------- */
const PAGE_EDITOR = (() => {
  let checked = false;
  let written = false;

  const SAMPLE = `{
  "channel": "shuangjie",
  "type": "station_archive",
  "version": "3.2",
  "generatedAt": "2026-12-11T10:46:00+08:00",
  "stations": [
    {
      "stationNo": "0ST-SHA-001",
      "name": "示例服务区东站",
      "piles": [
        { "pileNo": "P01", "guns": [
            { "gunNo": "G01", "status": "charging", "observedAt": "2026-12-11T10:46:00+08:00" },
            { "gunNo": "G02", "status": "idle",     "observedAt": "2026-12-11T10:46:00+08:00" }
        ]}
      ]
    }
  ]
}`;

  function render() {
    return `
      ${UI.pageHead(
        "报文工作台",
        "粘贴或选择采集报文 JSON，预检校验通过后可写入数据库。预检不会写入业务数据。",
        `<button class="wb-btn">${UI.icon.plus}选择文件</button>
         <button class="wb-btn">格式化</button>`,
        UI.tag("本地模拟", "mute")
      )}

      <div class="wb-split">
        <!-- 左：采集报文 -->
        <div class="wb-split__left" style="padding:0">
          <div class="wb-panel__head" style="border-bottom:1px solid var(--cg-line-hairline)">
            <h2 class="wb-panel__title">采集报文</h2>
            <span class="wb-panel__sub" style="font-size:10px">${DEMO.MESSAGE_FILE.name}</span>
          </div>
          <div style="padding:14px;display:flex;flex-direction:column;gap:10px;flex:1 1 auto;min-height:0">
            <div class="wb-json-wrap" style="flex:1 1 auto">
              <div class="wb-json-gutter" id="gutter"></div>
              <textarea class="wb-json" id="jsonInput" spellcheck="false">${SAMPLE}</textarea>
            </div>
            <div style="display:flex;gap:7px;align-items:center">
              <button class="wb-btn wb-btn--primary" data-act="check" style="flex:1 1 auto">预检报文</button>
              <button class="wb-btn" data-act="write" ${!checked ? "disabled" : ""} style="flex:1 1 auto">写入数据库</button>
            </div>
            <div style="font-size:10px;color:var(--cg-fg-quaternary);line-height:1.5">
              ${DEMO.MESSAGE_FILE.lines} 行 · UTF-8 · 预检只做校验，不落库
            </div>
          </div>
        </div>

        <!-- 右：处理结果 -->
        <div class="wb-split__right">
          <div style="font-size:10.5px;color:var(--cg-fg-quaternary);letter-spacing:.06em">处理结果</div>
          ${resultBody()}
        </div>
      </div>
    `;
  }

  function resultBody() {
    if (!checked) {
      return UI.stateEmpty(
        "尚未预检",
        "在左侧粘贴报文后点击「预检报文」，校验结果会显示在这里。"
      );
    }
    const r = DEMO.MESSAGE_RESULT;
    return `
      <div class="wb-note wb-note--ok">${UI.icon.check}<span>${r.message}${written ? "（已写入）" : ""}</span></div>

      <div class="wb-grid wb-grid--4" style="gap:10px">
        ${UI.kpi("新增", r.inserted, "条", "")}
        ${UI.kpi("更新", r.updated, "条", "")}
        ${UI.kpi("重复", r.duplicated, "条", "")}
        ${UI.kpi("旧版本", r.outdated, "条", "")}
      </div>

      <div>
        <div style="font-size:10.5px;color:var(--cg-fg-quaternary);letter-spacing:.06em;margin-bottom:8px">分类明细</div>
        <div class="wb-table-wrap" style="border:1px solid var(--cg-line-hairline);border-radius:var(--cg-radius-sm)">
          <table class="wb-table">
            <thead><tr><th>类别</th><th class="is-num">新增</th><th class="is-num">更新</th><th class="is-num">重复</th><th class="is-num">旧版本</th></tr></thead>
            <tbody>
              ${r.categories.map(c => `<tr>
                <td class="is-strong">${c.name}</td>
                <td class="is-num">${c.inserted}</td>
                <td class="is-num">${c.updated}</td>
                <td class="is-num">${c.duplicated}</td>
                <td class="is-num">${c.outdated}</td>
              </tr>`).join("")}
            </tbody>
            <tfoot><tr>
              <td>合计</td>
              <td class="is-num">${r.inserted}</td>
              <td class="is-num">${r.updated}</td>
              <td class="is-num">${r.duplicated}</td>
              <td class="is-num">${r.outdated}</td>
            </tr></tfoot>
          </table>
        </div>
      </div>

      ${r.duplicated ? `<div class="wb-note wb-note--warn">${UI.icon.alert}<span>2 条充电枪档案与库中记录重复（枪号相同、观测时间相同），写入时将被跳过。</span></div>` : ""}
      ${r.outdated ? `<div class="wb-note">${UI.icon.info}<span>1 条枪档案版本较库中记录更旧，写入时保留库中较新版本。</span></div>` : ""}

      ${written ? `<div class="wb-note wb-note--ok">${UI.icon.check}<span>已写入 ${r.inserted + r.updated} 条业务数据，重复与旧版本已跳过。</span></div>` : ""}
    `;
  }

  function bind(root) {
    const ta = root.querySelector("#jsonInput");
    const gutter = root.querySelector("#gutter");
    const renderGutter = () => {
      const lines = ta.value.split("\n").length;
      gutter.innerHTML = Array.from({ length: lines }, (_, i) => `<span>${i + 1}</span>`).join("");
    };
    if (ta) {
      renderGutter();
      ta.addEventListener("input", renderGutter);
      ta.addEventListener("scroll", () => { gutter.scrollTop = ta.scrollTop; });
    }
    root.querySelectorAll('[data-act="check"]').forEach(b => {
      b.addEventListener("click", () => {
        checked = true; written = false;
        rerender();
        UI.toast("预检通过，业务数据尚未写入");
      });
    });
    root.querySelectorAll('[data-act="write"]').forEach(b => {
      b.addEventListener("click", () => {
        if (!checked) return;
        written = true;
        rerender();
        UI.toast("已写入 24 条业务数据");
      });
    });
    root.querySelectorAll('[data-act="check"] + button, button').forEach(() => {});
  }

  function rerender() {
    const host = document.getElementById("page");
    host.innerHTML = render();
    bind(host);
  }

  return { render, bind };
})();