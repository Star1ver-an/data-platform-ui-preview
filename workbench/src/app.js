/* ============================================================
   工作台入口 — 路由、外壳、抽屉、确认框
   ============================================================ */

const App = (() => {

  const PAGES = {
    "":                    { title: "数据总览",           page: () => PAGE_OVERVIEW, crumb: [] },
    "overview":            { title: "数据总览",           page: () => PAGE_OVERVIEW, crumb: [] },
    "overview/connections":{ title: "连接总览",           page: () => PAGE_CONNECTIONS, crumb: ["数据总览"] },
    "onboarding":          { title: "平台接入",           page: () => PAGE_ONBOARDING, crumb: [] },
    "onboarding/prepare":  { title: "接入准备",           page: () => PAGE_PREPARE, crumb: ["平台接入"] },
    "catalog":             { title: "站点档案",           page: () => PAGE_CATALOG, crumb: [] },
    "reports":             { title: "订单详情",           page: () => PAGE_REPORTS, crumb: [] },
    "operations-provision":{ title: "智慧光储充数据提供", page: () => PAGE_PROVISION, crumb: [] },
    "sandbox":             { title: "接口联调",           page: () => PAGE_SANDBOX, crumb: [] },
    "editor":              { title: "报文工作台",         page: () => PAGE_EDITOR, crumb: [] },
    "inbox":               { title: "异常处理",           page: () => PAGE_INBOX, crumb: [] },
    "schedule":            { title: "同步状态",           page: () => PAGE_SCHEDULE, crumb: [] },
    "activity":            { title: "操作记录",           page: () => PAGE_ACTIVITY, crumb: [] },
    "settings":            { title: "系统设置",           page: () => PAGE_SETTINGS, crumb: [] },
    "login":               { title: "管理员登录",         page: () => PAGE_LOGIN, crumb: [], bare: true },
    "states":              { title: "共用状态",           page: () => PAGE_STATES, crumb: [] },
  };

  let current = "";

  /* ---------------- 外壳 ---------------- */
  function shell() {
    return `
      <div class="wb">
        <aside class="wb-side">
          <div class="wb-brand">
            <div class="wb-brand__row">
              <span class="wb-brand__mark">${UI.logoMark}</span>
              <span class="wb-brand__name">场站数据交换平台</span>
            </div>
            <div class="wb-brand__meta">
              <div class="wb-brand__workspace">
                <span style="width:5px;height:5px;border-radius:50%;background:var(--cg-fg-quaternary);flex:none"></span>
                <span>场站工作区</span>
                <span style="font-family:var(--cg-font-mono);font-size:10px;color:var(--cg-fg-quaternary)">/integration/</span>
              </div>
              <span class="wb-env"><span class="wb-dot wb-dot--pulse"></span>正式环境</span>
            </div>
          </div>

          <nav class="wb-nav" id="nav">
            <div class="wb-nav__label">工作台</div>
            ${UI.MENUS.map(m => `
              <a class="wb-nav-item" href="#${m.view}" data-key="${m.key}">
                <span class="wb-nav-item__no">${m.no}</span>
                <span class="wb-nav-item__text">${m.name}</span>
                ${m.badge ? `<span class="wb-nav-item__badge">${m.badge}</span>` : ""}
              </a>`).join("")}
            <div class="wb-nav__label" style="margin-top:14px">补充画面</div>
            <a class="wb-nav-item" href="#login" data-key="login">
              <span class="wb-nav-item__no">—</span>
              <span class="wb-nav-item__text">独立登录页</span>
            </a>
            <a class="wb-nav-item" href="#states" data-key="states">
              <span class="wb-nav-item__no">—</span>
              <span class="wb-nav-item__text">共用状态验证</span>
            </a>
          </nav>

          <div class="wb-side-foot">
            <span class="wb-avatar">王</span>
            <div class="wb-side-foot__body">
              <div class="wb-side-foot__name">王管理员</div>
              <div class="wb-side-foot__sub">管理员</div>
            </div>
            <button class="wb-icon-btn" title="退出登录" id="logout">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3">
                <path d="M4.6 2.4H2.4v7.2h2.2M7.4 4.2 9.4 6l-2 1.8M9.2 6H4.8"/>
              </svg>
            </button>
          </div>
        </aside>

        <main class="wb-main">
          <div class="wb-topbar">
            <div class="wb-crumb" id="crumb"></div>
            <div class="wb-topbar__right">
              <span class="wb-timestamp">
                <span style="width:5px;height:5px;border-radius:50%;background:var(--cg-data-live)"></span>
                <span id="clock">${DEMO.NOW.time}</span>
              </span>
              <span class="wb-tag wb-tag--live" style="font-size:10px">双杰 已连接</span>
              <button class="wb-icon-btn" id="themeToggle" title="切换亮/暗主题" aria-label="切换亮暗主题">
                <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.3">
                  <circle cx="7" cy="7" r="3.1"/>
                  <path d="M7 1v1.6M7 11.4V13M1 7h1.6M11.4 7H13M2.8 2.8l1.1 1.1M10.1 10.1l1.1 1.1M11.2 2.8l-1.1 1.1M3.9 10.1l-1.1 1.1"/>
                </svg>
              </button>
            </div>
          </div>
          <div class="wb-scroll" id="scroll">
            <div id="page"></div>
          </div>
        </main>
      </div>

      <!-- 抽屉 -->
      <div class="wb-scrim" id="scrim"></div>
      <aside class="wb-drawer" id="drawer">
        <div class="wb-drawer__head">
          <div style="flex:1 1 auto;min-width:0">
            <h2 class="wb-drawer__title" id="drawerTitle"></h2>
            <div class="wb-drawer__sub" id="drawerSub"></div>
          </div>
          <button class="wb-icon-btn" id="drawerClose">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4"><path d="m3 3 6 6M9 3 3 9"/></svg>
          </button>
        </div>
        <div class="wb-drawer__body" id="drawerBody"></div>
        <div class="wb-drawer__foot" id="drawerFoot"></div>
      </aside>

      <!-- 确认框 -->
      <div class="wb-scrim" id="confirmScrim"></div>
      <div id="confirmHost" style="position:fixed;inset:0;z-index:91;display:none;place-items:center;pointer-events:none">
        <div class="wb-panel wb-panel--glass" id="confirmBox" style="width:360px;pointer-events:auto"></div>
      </div>`;
  }

  /* ---------------- 路由 ---------------- */
  function parseHash() {
    const h = (location.hash || "").replace(/^#\/?/, "");
    return h.split("?")[0];
  }

  function go(key) {
    if (location.hash === "#" + key) {
      render();
    } else {
      location.hash = "#" + key;
    }
  }

  function render() {
    const key = parseHash();
    current = key;
    const def = PAGES[key] || PAGES[""];

    // 高亮导航
    document.querySelectorAll(".wb-nav-item").forEach(a => {
      const k = a.dataset.key;
      const active = (def.page === PAGES[""].page && (k === "overview")) ||
        (PAGES[key] && a.getAttribute("href") === "#" + key) ||
        (key === "overview/connections" && k === "overview") ||
        (key === "onboarding/prepare" && k === "onboarding") ||
        (key === "" && k === "overview") ||
        (key === "overview" && k === "overview");
      a.classList.toggle("is-active", !!active);
    });

    // 面包屑
    const crumbEl = document.getElementById("crumb");
    if (crumbEl) {
      const parts = [...def.crumb, def.title];
      crumbEl.innerHTML = `<span>场站工作区</span><span class="wb-crumb__sep">/</span>` +
        parts.map((p, i) => i === parts.length - 1
          ? `<span class="wb-crumb__cur">${p}</span>`
          : `<span>${p}</span><span class="wb-crumb__sep">/</span>`).join("");
    }

    // 登录页特殊处理：隐藏外壳，页面挂到独立宿主
    const wb = document.querySelector(".wb");
    let bareHost = document.getElementById("bareHost");

    if (def.bare) {
      wb.style.display = "none";
      if (!bareHost) {
        bareHost = document.createElement("div");
        bareHost.id = "bareHost";
        bareHost.style.cssText = "position:fixed;inset:0;z-index:10;";
        document.body.appendChild(bareHost);
      }
      bareHost.style.display = "";
      bareHost.style.cssText = "position:fixed;inset:0;z-index:10;";
      const mod = def.page();
      bareHost.innerHTML = mod.render();
      mod.bind(bareHost);
      document.title = def.title + " · 场站数据交换平台";
      return;
    }

    if (bareHost) { bareHost.style.display = "none"; bareHost.innerHTML = ""; }
    wb.style.display = "";

    const page = document.getElementById("page");
    const mod = def.page();
    page.innerHTML = mod.render();
    mod.bind(page);

    // 滚动复位
    const sc = document.getElementById("scroll");
    if (sc) sc.scrollTop = 0;

    // 动态数据的图表初始化
    if (window.CG) window.CG.init(page);

    document.title = def.title + " · 场站数据交换平台";
  }

  /* ---------------- 抽屉 ---------------- */
  function drawer({ title, sub = "", body = "", foot = "", onMount }) {
    document.getElementById("drawerTitle").textContent = title;
    document.getElementById("drawerSub").textContent = sub;
    document.getElementById("drawerBody").innerHTML = body;
    const footEl = document.getElementById("drawerFoot");
    footEl.innerHTML = foot;
    document.getElementById("scrim").classList.add("is-open");
    document.getElementById("drawer").classList.add("is-open");
    if (onMount) onMount(footEl.parentElement);
  }

  function closeDrawer() {
    document.getElementById("scrim").classList.remove("is-open");
    document.getElementById("drawer").classList.remove("is-open");
  }

  /* ---------------- 确认框 ---------------- */
  function confirm({ title, desc, okText = "确定", cancelText = "取消", danger = false, onOk }) {
    const host = document.getElementById("confirmHost");
    const box = document.getElementById("confirmBox");
    box.innerHTML = `
      <div class="wb-panel__body">
        <div style="font-size:14px;font-weight:500;color:var(--cg-fg-primary);margin-bottom:8px">${title}</div>
        <div style="font-size:11.5px;line-height:1.65;color:var(--cg-fg-tertiary)">${desc}</div>
        <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:20px">
          <button class="wb-btn" data-cancel>${cancelText}</button>
          <button class="wb-btn ${danger ? "wb-btn--danger" : "wb-btn--primary"}" data-ok>${okText}</button>
        </div>
      </div>`;
    host.style.display = "grid";
    document.getElementById("confirmScrim").classList.add("is-open");
    box.querySelector("[data-cancel]").onclick = closeConfirm;
    box.querySelector("[data-ok]").onclick = () => { closeConfirm(); onOk && onOk(); };
  }

  function closeConfirm() {
    document.getElementById("confirmHost").style.display = "none";
    document.getElementById("confirmScrim").classList.remove("is-open");
  }

  /* ---------------- 时钟 ---------------- */
  function startClock() {
    const el = document.getElementById("clock");
    if (!el) return;
    setInterval(() => {
      const d = new Date();
      el.textContent = [d.getHours(), d.getMinutes(), d.getSeconds()]
        .map(n => String(n).padStart(2, "0")).join(":");
    }, 1000);
  }

  /* ---------------- 启动 ---------------- */
  function boot() {
    document.getElementById("app").innerHTML = shell();
    startClock();

    window.addEventListener("hashchange", render);
    document.getElementById("scrim").addEventListener("click", closeDrawer);
    document.getElementById("drawerClose").addEventListener("click", closeDrawer);
    document.getElementById("confirmScrim").addEventListener("click", closeConfirm);

    /* 主题切换：写入 <html data-theme>，偏好存 localStorage */
    const applyTheme = (t) => {
      document.documentElement.setAttribute("data-theme", t);
      try { localStorage.setItem("wb-theme", t); } catch (e) {}
      const btn = document.getElementById("themeToggle");
      if (btn) btn.title = t === "light" ? "切换到暗色" : "切换到亮色";
    };
    let savedTheme = "dark";
    try { savedTheme = localStorage.getItem("wb-theme") || "dark"; } catch (e) {}
    applyTheme(savedTheme);
    document.getElementById("themeToggle").addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
      applyTheme(cur === "light" ? "dark" : "light");
    });

    document.getElementById("logout").addEventListener("click", () => {
      confirm({
        title: "退出登录？",
        desc: "本地预览中退出后将返回登录页。",
        okText: "退出",
        onOk: () => go("login"),
      });
    });

    if (!location.hash) location.hash = "#overview";
    render();
  }

  return { boot, go, render, drawer, closeDrawer, confirm, closeConfirm };
})();


/* ---------------- 共用状态验证页 ---------------- */
const PAGE_STATES = (() => {
  function render() {
    return `
      ${UI.pageHead(
        "共用状态验证",
        "加载态、空态与错误态的共用组件展示，用于评审时核对视觉一致性。",
        `<a class="wb-btn" href="#overview">${UI.icon.arrowRight}返回数据总览</a>`
      )}

      <div class="wb-grid wb-grid--3">
        ${UI.panel("加载态 · 表格骨架", UI.skeletonRows(6, 5), { flush: true, sub: "loading" })}
        ${UI.panel("加载态 · 图表骨架", `
          <div class="wb-skel" style="height:118px;margin-bottom:12px"></div>
          <div style="display:flex;gap:8px">
            <div class="wb-skel" style="height:9px;flex:1"></div>
            <div class="wb-skel" style="height:9px;flex:2"></div>
            <div class="wb-skel" style="height:9px;flex:1"></div>
          </div>`, { sub: "loading" })}
        ${UI.panel("请求中 · 接口联调", `
          <div class="wb-note" style="margin-bottom:12px">${UI.icon.refresh}<span>正在请求上游，预计 200ms 内返回…</span></div>
          <div class="wb-skel" style="height:72px"></div>`, { sub: "loading" })}
      </div>

      <div class="wb-grid wb-grid--3" style="margin-top:14px">
        ${UI.panel("空态 · 列表", UI.stateEmpty(
          "待办已清空",
          "当前没有需要跟进的异常事项。",
          `<button class="wb-btn wb-btn--sm" style="margin-top:6px">查看同步状态</button>`
        ), { flush: true, sub: "empty" })}
        ${UI.panel("空态 · 筛选结果", UI.stateEmpty(
          "该筛选条件下没有记录",
          "请调整数据范围或清空搜索条件后重试。",
          `<button class="wb-btn wb-btn--sm" style="margin-top:6px">清空筛选</button>`
        ), { flush: true, sub: "empty" })}
        ${UI.panel("空态 · 未启用任务", UI.stateEmpty(
          "该类型暂无任务",
          "当前没有配置此类同步任务，可在同步状态中启用。"
        ), { flush: true, sub: "empty" })}
      </div>

      <div class="wb-grid wb-grid--3" style="margin-top:14px">
        ${UI.panel("错误态 · 接口失败", UI.stateError(
          "请求失败",
          "HTTP 504 · 上游网关超时。已自动重试 2 次，请稍后重试或检查接入配置。",
          `<div style="display:flex;gap:7px;margin-top:6px">
             <button class="wb-btn wb-btn--sm">重新请求</button>
             <a class="wb-btn wb-btn--sm" href="#settings">检查配置</a>
           </div>`
        ), { flush: true, sub: "error" })}
        ${UI.panel("错误态 · 待配置", UI.stateError(
          "该接口待配置",
          "3.14 订单过程明细尚未配置连接地址与凭证。",
          `<a class="wb-btn wb-btn--sm" href="#settings" style="margin-top:6px">前往系统设置</a>`
        ), { flush: true, sub: "error" })}
        ${UI.panel("错误态 · 验签失败", UI.stateError(
          "回调验签失败",
          "结算回调的签名与凭证不匹配，已暂停入站处理。请更换凭证后重试。",
          `<button class="wb-btn wb-btn--sm" style="margin-top:6px">更换凭证</button>`
        ), { flush: true, sub: "error" })}
      </div>

      <div class="wb-grid wb-grid--2" style="margin-top:14px">
        ${UI.panel("提示条", `
          <div class="wb-stack" style="gap:10px">
            <div class="wb-note">${UI.icon.info}<span>普通提示：数据口径按北京时间完单归属。</span></div>
            <div class="wb-note wb-note--ok">${UI.icon.check}<span>成功提示：预检通过，业务数据尚未写入。</span></div>
            <div class="wb-note wb-note--warn">${UI.icon.alert}<span>警告提示：2 条枪档案与库中记录重复。</span></div>
            <div class="wb-note wb-note--bad">${UI.icon.alert}<span>错误提示：HTTP 504 · 上游网关超时。</span></div>
          </div>`, {})}
        ${UI.panel("状态标签", `
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            ${UI.tag("默认", "")}
            ${UI.tag("已连接", "live")}
            ${UI.tag("跟进中", "warn")}
            ${UI.tag("失败", "bad")}
            ${UI.tag("已授权", "info")}
            ${UI.tag("未启用", "mute")}
            <span class="wb-tag wb-tag--live"><span class="wb-dot wb-dot--pulse"></span>系统正常</span>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
            ${UI.tag("已核对", "live")}${UI.tag("已入库暂计", "warn")}${UI.tag("缺少覆盖记录", "bad")}
            ${UI.tag("订单未授权", "mute")}${UI.tag("已核对无完单", "info")}
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
            ${UI.tag("待观测", "mute")}${UI.tag("恢复中", "warn")}${UI.tag("已恢复", "live")}${UI.tag("待核对", "info")}
          </div>`, {})}
      </div>`;
  }
  function bind(root) { UI.bindCopy(root); }
  return { render, bind };
})();


/* ---------------- 启动 ---------------- */
document.addEventListener("DOMContentLoaded", () => {
  App.boot();
  if (window.CG) CG.init();
});