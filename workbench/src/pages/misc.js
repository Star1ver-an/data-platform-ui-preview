/* ============================================================
   页面：10 操作记录 / 11 系统设置 / 登录 / 连接总览
   ============================================================ */

/* ---------------- 10 操作记录 ---------------- */
const PAGE_ACTIVITY = (() => {
  let filter = "all";   // all | packet | request | callback
  let result = "all";   // all | success | fail

  const TYPE_MAP = {
    packet: ["报文处理", "info"],
    request: ["接口请求", ""],
    callback: ["入站回调", "live"],
  };

  function render() {
    let rows = DEMO.ACTIVITY;
    if (filter !== "all") {
      const name = TYPE_MAP[filter][0];
      rows = rows.filter(r => r.type === name);
    }
    if (result !== "all") rows = rows.filter(r => r.result === result);

    const cols = [
      { title: "操作", render: r => `<span style="color:var(--cg-fg-primary)">${r.action}</span>` },
      { title: "类型", render: r => {
        const key = Object.keys(TYPE_MAP).find(k => TYPE_MAP[k][0] === r.type);
        const [, kind] = TYPE_MAP[key];
        return `<span class="wb-tag ${kind ? "wb-tag--" + kind : ""}">${r.type}</span>`;
      }},
      { title: "结果", render: r => r.result === "success" ? UI.tag("成功", "live") : UI.tag("失败", "bad") },
      { title: "渠道", render: r => `<span class="wb-tag">${r.channel}</span>` },
      { title: "时间", render: r => `<span style="font-family:var(--cg-font-mono);font-size:10.5px;color:var(--cg-fg-tertiary)">${r.time}</span>` },
      { title: "耗时", num: true, render: r => `<span style="font-family:var(--cg-font-mono);font-size:10.5px">${r.cost}</span>` },
      { title: "摘要", render: r => `<span style="font-size:11px;color:var(--cg-fg-tertiary)">${r.summary}</span>` },
      { title: "", render: r => `<span class="wb-btn wb-btn--ghost wb-btn--sm" data-log="${r.id}">详情</span>` },
    ];

    return `
      ${UI.pageHead(
        "操作记录",
        "接口请求、报文处理与入站回调的联调流水。日志内容为虚拟样例。",
        `<button class="wb-btn">${UI.icon.download}导出日志</button>`
      )}

      <div class="wb-toolbar">
        <div class="cg-segmented cg-segmented--compact" data-cg-segmented id="typeSeg">
          <button class="cg-segmented__item ${filter === "all" ? "is-active" : ""}" aria-selected="${filter === "all"}" data-type="all">全部类型</button>
          <button class="cg-segmented__item ${filter === "packet" ? "is-active" : ""}" aria-selected="${filter === "packet"}" data-type="packet">报文处理</button>
          <button class="cg-segmented__item ${filter === "request" ? "is-active" : ""}" aria-selected="${filter === "request"}" data-type="request">接口请求</button>
          <button class="cg-segmented__item ${filter === "callback" ? "is-active" : ""}" aria-selected="${filter === "callback"}" data-type="callback">入站回调</button>
        </div>
        <div class="wb-toolbar__spacer"></div>
        <div class="cg-segmented cg-segmented--compact" data-cg-segmented id="resultSeg">
          <button class="cg-segmented__item ${result === "all" ? "is-active" : ""}" aria-selected="${result === "all"}" data-result="all">全部结果</button>
          <button class="cg-segmented__item ${result === "success" ? "is-active" : ""}" aria-selected="${result === "success"}" data-result="success">成功</button>
          <button class="cg-segmented__item ${result === "fail" ? "is-active" : ""}" aria-selected="${result === "fail"}" data-result="fail">失败</button>
        </div>
      </div>

      ${UI.panel("联调流水", `
        ${UI.table(cols, rows, { emptyText: "当前筛选条件下没有记录" })}
        <div class="wb-pager">
          <span>共 ${rows.length} 条</span>
          <span class="wb-pager__spacer"></span>
          <button class="wb-pager__btn" disabled>上一页</button>
          <button class="wb-pager__btn is-active">1</button>
          <button class="wb-pager__btn">下一页</button>
        </div>`, { flush: true, sub: `${rows.length} 条` })}
    `;
  }

  function bind(root) {
    root.querySelectorAll("#typeSeg .cg-segmented__item").forEach(b => {
      b.addEventListener("click", () => { filter = b.dataset.type; rerender(); });
    });
    root.querySelectorAll("#resultSeg .cg-segmented__item").forEach(b => {
      b.addEventListener("click", () => { result = b.dataset.result; rerender(); });
    });
    root.querySelectorAll("[data-log]").forEach(b => {
      b.addEventListener("click", () => {
        const id = b.dataset.log;
        openLogDrawer(id);
      });
    });
  }

  function openLogDrawer(id) {
    const r = DEMO.ACTIVITY.find(x => x.id === id);
    if (!r) return;
    App.drawer({
      title: r.action,
      sub: `${r.id} · ${r.type} · ${r.time}`,
      body: `
        <div class="wb-dl" style="margin-bottom:16px">
          <dt>结果</dt><dd>${r.result === "success" ? UI.tag("成功", "live") : UI.tag("失败", "bad")}</dd>
          <dt>渠道</dt><dd>${r.channel}</dd>
          <dt>耗时</dt><dd class="is-mono">${r.cost}</dd>
          <dt>摘要</dt><dd>${r.summary}</dd>
        </div>
        <div style="font-size:10.5px;color:var(--cg-fg-quaternary);letter-spacing:.06em;margin-bottom:8px">请求 / 响应</div>
        <div class="wb-code" style="font-size:10.5px">${JSON.stringify({
          id: r.id,
          action: r.action,
          channel: r.channel,
          result: r.result,
          cost: r.cost,
          summary: r.summary,
          traceId: "sj-20261211-" + r.id.toLowerCase().replace("a-", ""),
        }, null, 2)}</div>`,
      foot: r.result === "fail"
        ? `<button class="wb-btn" data-close>关闭</button><button class="wb-btn wb-btn--primary" data-retry>重新执行</button>`
        : `<button class="wb-btn" data-close>关闭</button>`,
      onMount: (el) => {
        el.querySelector("[data-close]")?.addEventListener("click", () => App.closeDrawer());
        el.querySelector("[data-retry]")?.addEventListener("click", () => {
          UI.toast("已重新发起请求");
          App.closeDrawer();
        });
      },
    });
  }

  function rerender() {
    const host = document.getElementById("page");
    host.innerHTML = render();
    bind(host);
  }

  return { render, bind };
})();


/* ---------------- 11 系统设置 ---------------- */
const PAGE_SETTINGS = (() => {

  function render() {
    const s = DEMO.SETTINGS;
    return `
      ${UI.pageHead(
        "系统设置",
        "管理工作台 IP 白名单与双杰连接配置。以下均为虚拟地址与模拟状态。",
        `<button class="wb-btn">重置为默认</button>`
      )}

      <!-- IP 白名单 -->
      ${UI.panel("管理工作台 IP 白名单", whitelistBody(s.whitelist), {
        flush: true,
        actions: `<button class="wb-btn wb-btn--sm">${UI.icon.plus}添加地址</button>`,
      })}

      <div class="wb-grid wb-grid--2" style="margin-top:14px">
        <!-- 双杰连接配置 -->
        ${UI.panel("双杰连接配置", shuangjieBody(s.shuangjie), {
          actions: `<button class="wb-btn wb-btn--sm wb-btn--primary">配置地址与凭证</button>`,
        })}

        <div class="wb-stack">
          ${UI.panel("郑州测试报送凭证", `
            <div class="wb-note" style="margin-bottom:12px">${UI.icon.info}<span>${s.testReport.note}</span></div>
            <div class="wb-dl">
              <dt>模块名称</dt><dd class="is-strong">${s.testReport.name}</dd>
              <dt>状态</dt><dd><span class="wb-tag wb-tag--live">${s.testReport.status}</span></dd>
              <dt>凭证</dt><dd class="is-mono">${s.testReport.mask}</dd>
            </div>
            <div style="display:flex;gap:7px;margin-top:14px">
              <button class="wb-btn wb-btn--sm" data-act="rotate">换证</button>
              <button class="wb-btn wb-btn--sm wb-btn--danger" data-act="delete">删除</button>
            </div>`, { tight: true })}

          ${UI.panel("环境信息", `
            <div class="wb-dl">
              <dt>工作区</dt><dd class="is-mono">/integration/</dd>
              <dt>环境</dt><dd><span class="wb-tag wb-tag--live">正式环境</span></dd>
              <dt>管理员</dt><dd>王管理员</dd>
              <dt>最后变更</dt><dd class="is-mono">${s.shuangjie.lastChanged}</dd>
            </div>`, { tight: true })}
        </div>
      </div>
    `;
  }

  function whitelistBody(list) {
    const cols = [
      { title: "地址", render: r => `<span class="wb-copy" data-copy="${r.ip}">${r.ip}</span>` },
      { title: "类型", render: r => {
        const m = { "受保护地址": "info", "可管理地址": "", "当前出口": "live" };
        return `<span class="wb-tag ${m[r.type] ? "wb-tag--" + m[r.type] : ""}">${r.type}</span>`;
      }},
      { title: "说明", render: r => `<span style="font-size:11px;color:var(--cg-fg-tertiary)">${r.note}</span>` },
      { title: "确认状态", render: r => r.confirmed
        ? `<span style="display:inline-flex;align-items:center;gap:5px;font-size:11px;color:var(--cg-data-live)">${UI.icon.check}已确认</span>`
        : `<span class="wb-tag wb-tag--warn">待确认</span>` },
      { title: "", render: r => r.removable
        ? `<button class="wb-btn wb-btn--ghost wb-btn--sm" data-remove="${r.ip}">移除</button>`
        : `<span class="wb-null" style="font-size:10.5px">不可移除</span>` },
    ];
    return UI.table(cols, list);
  }

  function shuangjieBody(s) {
    return `
      <div class="wb-dl" style="margin-bottom:16px">
        <dt>工作区</dt><dd class="is-mono">${s.workspace}</dd>
        <dt>查询地址</dt><dd class="is-mono" style="font-size:10.5px">${s.queryUrl}</dd>
        <dt>查询凭证</dt>
          <dd><span class="wb-tag wb-tag--live">${s.credentialStatus}</span>
            <span class="is-mono" style="margin-left:7px;font-size:10.5px;color:var(--cg-fg-quaternary)">${s.credentialMask}</span></dd>
        <dt>回调地址</dt><dd class="is-mono" style="font-size:10.5px">${s.callbackUrl}</dd>
        <dt>回调状态</dt><dd><span class="wb-tag wb-tag--live">${s.callbackStatus}</span></dd>
      </div>

      <div class="wb-grid wb-grid--2" style="gap:12px">
        <div style="padding:12px;border:1px solid var(--cg-line-hairline);border-radius:var(--cg-radius-sm);background:rgba(255,255,255,.014)">
          <div style="font-size:11px;color:var(--cg-fg-secondary);margin-bottom:9px">主动查询</div>
          <div class="wb-field" style="margin-bottom:8px">
            <span class="wb-field__label" style="font-size:10px">请求地址</span>
            <div class="wb-input" style="display:flex;align-items:center;font-family:var(--cg-font-mono);font-size:10px;height:26px">/v1/history</div>
          </div>
          <div class="wb-field">
            <span class="wb-field__label" style="font-size:10px">凭证</span>
            <div class="wb-input" style="display:flex;align-items:center;font-family:var(--cg-font-mono);font-size:10px;height:26px;color:var(--cg-fg-quaternary)">••••••••3f7a</div>
          </div>
        </div>
        <div style="padding:12px;border:1px solid var(--cg-line-hairline);border-radius:var(--cg-radius-sm);background:rgba(255,255,255,.014)">
          <div style="font-size:11px;color:var(--cg-fg-secondary);margin-bottom:9px">接收回调</div>
          <div class="wb-field" style="margin-bottom:8px">
            <span class="wb-field__label" style="font-size:10px">回调路径</span>
            <div class="wb-input" style="display:flex;align-items:center;font-family:var(--cg-font-mono);font-size:10px;height:26px">/callback</div>
          </div>
          <div class="wb-field">
            <span class="wb-field__label" style="font-size:10px">验签密钥</span>
            <div class="wb-input" style="display:flex;align-items:center;font-family:var(--cg-font-mono);font-size:10px;height:26px;color:var(--cg-fg-quaternary)">••••••••7c21</div>
          </div>
        </div>
      </div>`;
  }

  function bind(root) {
    root.querySelectorAll("[data-remove]").forEach(b => {
      b.addEventListener("click", () => {
        App.confirm({
          title: "移除该地址？",
          desc: `移除后 ${b.dataset.remove} 将无法访问管理工作台。此操作在本地预览中仅作演示。`,
          okText: "移除",
          danger: true,
          onOk: () => UI.toast("已移除 " + b.dataset.remove),
        });
      });
    });
    root.querySelectorAll('[data-act="rotate"]').forEach(b => {
      b.addEventListener("click", () => App.confirm({
        title: "更换报送凭证？",
        desc: "换证后旧凭证立即失效，需要重新报送时使用新凭证。",
        okText: "换证",
        onOk: () => UI.toast("已生成新凭证"),
      }));
    });
    root.querySelectorAll('[data-act="delete"]').forEach(b => {
      b.addEventListener("click", () => App.confirm({
        title: "删除该模块？",
        desc: "删除后测试报送将停止，本页环境仍为正式环境。",
        okText: "删除",
        danger: true,
        onOk: () => UI.toast("已删除郑州测试报送凭证"),
      }));
    });
    UI.bindCopy(root);
  }

  return { render, bind };
})();


/* ---------------- 连接总览 ---------------- */
const PAGE_CONNECTIONS = (() => {
  function render() {
    return `
      ${UI.pageHead(
        "连接总览",
        "各平台连接状态、通信质量与最近调用记录。",
        `<a class="wb-btn" href="#overview">${UI.icon.arrowRight}返回数据总览</a>
         <button class="wb-btn">${UI.icon.refresh}重新探测</button>`
      )}

      <div class="wb-grid wb-grid--4" style="margin-bottom:14px">
        ${UI.kpi("已连接平台", 2, "个", "共 3 个平台 · 1 个待接入")}
        ${UI.kpi("平均响应", "182", "ms", "双杰 3.13 最近 10 次")}
        ${UI.kpi("今日调用", 148, "次", "成功 146 · 失败 2")}
        ${UI.kpi("最近通信", DEMO.NOW.time, "", "双杰 · 已连接")}
      </div>

      ${UI.panel("平台连接明细", `
        <div class="wb-table-wrap">
          <table class="wb-table">
            <thead><tr>
              <th>平台</th><th>角色</th><th>状态</th><th>最近通信</th>
              <th class="is-num">今日调用</th><th class="is-num">成功率</th><th>接口范围</th><th>配置</th>
            </tr></thead>
            <tbody>
              ${[
                ["双杰", "提供方", "已连接", "10:49:58", 124, "98.4%", "3.1 / 3.2 / 3.7 / 3.13", "已配置", "live"],
                ["智慧光储充运营", "使用方", "已授权", "10:47:02", 20, "100%", "读取档案 + 订单统计", "已配置", "live"],
                ["特来电", "使用方", "待接入", "—", 0, "—", "未开始数据传输", "未配置", "mute"],
              ].map(([n, role, st, time, calls, rate, scope, cfg, kind]) => `
                <tr>
                  <td class="is-strong">${n}</td>
                  <td><span class="wb-tag">${role}</span></td>
                  <td><span class="wb-tag wb-tag--${kind}">${kind === "live" ? '<span class="wb-dot wb-dot--pulse"></span>' : ""}${st}</span></td>
                  <td class="is-mono" style="font-size:10.5px">${time}</td>
                  <td class="is-num">${calls}</td>
                  <td class="is-num">${rate}</td>
                  <td style="font-size:11px;color:var(--cg-fg-tertiary)">${scope}</td>
                  <td><span class="wb-tag wb-tag--${cfg === "已配置" ? "live" : "mute"}">${cfg}</span></td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>`, { flush: true })}

      <div class="wb-grid wb-grid--2" style="margin-top:14px">
        ${UI.panel("最近调用", `
          <div class="wb-stack" style="gap:0">
            ${[
              ["10:48:12", "3.13 历史订单", "200 · 182ms", "live"],
              ["10:42:30", "3.13 历史订单", "200 · 176ms", "live"],
              ["10:38:04", "结算回调", "200 · 64ms", "live"],
              ["10:32:18", "3.7 单站枪状态", "200 · 96ms", "live"],
              ["10:12:04", "3.13 历史订单", "504 · 30.0s", "bad"],
            ].map(([t, n, r, k], i, arr) => `
              <div style="display:flex;align-items:center;gap:11px;padding:8px 0;${i !== arr.length - 1 ? "border-bottom:1px solid var(--cg-line-hairline)" : ""}">
                <span style="font-family:var(--cg-font-mono);font-size:10px;color:var(--cg-fg-quaternary);flex:none;width:48px">${t}</span>
                <span style="flex:1 1 auto;font-size:11.5px;color:var(--cg-fg-secondary);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${n}</span>
                <span class="wb-tag wb-tag--${k}" style="flex:none">${r}</span>
              </div>`).join("")}
          </div>`, { tight: true })}

        ${UI.panel("最近 7 日调用量", `
          ${UI.barChart([16, 22, 19, 24, 21, 26, 20], {
            w: 480, h: 148, labels: DEMO.DAYS.map(d => d.slice(3)), accentLast: true,
          })}
          <div class="wb-legend" style="margin-top:10px">
            <span class="wb-legend__item"><span class="wb-legend__swatch" style="background:rgba(255,255,255,.55)"></span>调用次数</span>
            <span class="wb-legend__item"><span class="wb-legend__swatch" style="background:var(--cg-data-amber)"></span>今日</span>
          </div>`, {})}
      </div>
    `;
  }

  function bind(root) { UI.bindCopy(root); }
  return { render, bind };
})();


/* ---------------- 独立登录页 ---------------- */
const PAGE_LOGIN = (() => {
  function render() {
    return `
      <div style="position:fixed;inset:0;display:grid;place-items:center;z-index:5;overflow:hidden">
        <div class="sat-bg" style="position:absolute;inset:0;
          background:
            radial-gradient(ellipse 52% 46% at 62% 34%, rgba(56,72,58,.42), transparent 66%),
            radial-gradient(ellipse 44% 40% at 30% 72%, rgba(38,50,66,.4), transparent 62%),
            radial-gradient(ellipse 130% 110% at 50% 50%, #0d1015 0%, #07080a 70%, #050506 100%);"></div>
        <div style="position:absolute;inset:0;opacity:.4;
          background-image:
            linear-gradient(rgba(255,255,255,.024) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,.024) 1px, transparent 1px);
          background-size:64px 64px;"></div>

        <div style="position:relative;z-index:2;width:392px">
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:26px">
            <span style="width:26px;height:26px;color:#fff;display:block">${UI.logoMark}</span>
            <div>
              <div style="font-size:14px;font-weight:500;color:var(--cg-fg-primary);letter-spacing:-.01em">场站数据交换平台</div>
              <div style="font-size:10.5px;color:var(--cg-fg-quaternary);margin-top:2px;letter-spacing:.03em">STATION DATA EXCHANGE</div>
            </div>
          </div>

          <div class="wb-panel wb-panel--glass" style="padding:26px">
            <div style="font-size:17px;font-weight:300;letter-spacing:-.01em;color:var(--cg-fg-primary);margin-bottom:4px">管理员登录</div>
            <div style="font-size:11.5px;color:var(--cg-fg-quaternary);margin-bottom:22px">独立数据工作台 · /integration/</div>

            <div style="display:flex;flex-direction:column;gap:14px">
              <div class="wb-field">
                <span class="wb-field__label">账号</span>
                <input class="wb-input" value="admin" style="height:34px">
              </div>
              <div class="wb-field">
                <span class="wb-field__label">密码</span>
                <div style="position:relative">
                  <input class="wb-input" type="password" value="demo1234" style="height:34px;width:100%;padding-right:52px">
                  <button style="position:absolute;right:8px;top:50%;transform:translateY(-50%);background:none;border:none;color:var(--cg-fg-tertiary);font-size:10.5px;cursor:pointer;font-family:inherit;padding:2px 4px" id="togglePw">显示密码</button>
                </div>
              </div>
              <button class="wb-btn wb-btn--primary" style="height:36px;margin-top:6px;width:100%;font-size:12.5px" id="loginBtn">登录</button>
            </div>

            <div style="display:flex;align-items:center;gap:8px;margin-top:20px;padding-top:16px;border-top:1px solid var(--cg-line-hairline)">
              <span class="wb-tag wb-tag--live"><span class="wb-dot"></span>正式环境</span>
              <span style="font-size:10.5px;color:var(--cg-fg-quaternary);margin-left:auto">本地模拟登录</span>
            </div>
          </div>

          <div style="text-align:center;margin-top:18px;font-size:10.5px;color:var(--cg-fg-quaternary)">
            场站工作区 · 数据由本地模拟，不连接真实上游
          </div>
        </div>
      </div>`;
  }

  function bind(root) {
    const btn = root.querySelector("#togglePw");
    if (btn) btn.addEventListener("click", () => {
      const inp = root.querySelector('input[type="password"], input[data-pw]');
      if (!inp) return;
      const isPw = inp.type === "password";
      inp.type = isPw ? "text" : "password";
      btn.textContent = isPw ? "隐藏密码" : "显示密码";
    });
    const lb = root.querySelector("#loginBtn");
    if (lb) lb.addEventListener("click", () => App.go("overview"));
  }

  return { render, bind };
})();