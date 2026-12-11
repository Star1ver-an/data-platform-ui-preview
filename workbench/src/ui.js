/* ============================================================
   工作台渲染层 — 页面拼装、路由、交互
   依赖 data.js（DEMO）
   ============================================================ */

const UI = (() => {

  /* ---------------- 基础片段 ---------------- */

  const icon = {
    search: `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="5" cy="5" r="3.2"/><path d="m7.4 7.4 3 3"/></svg>`,
    chevron: `<svg width="9" height="9" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.4"><path d="m3.5 2 3.5 3-3.5 3"/></svg>`,
    arrowUpRight: `<svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M3.5 8.5 8.5 3.5M8.5 3.5H4.4M8.5 3.5v4.1"/></svg>`,
    arrowRight: `<svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M2.5 6h7M6.5 3l3 3-3 3"/></svg>`,
    arrowDown: `<svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M6 2.5v7M3 6.5l3 3 3-3"/></svg>`,
    download: `<svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M6 2v5M3.5 4.8 6 7.3l2.5-2.5M2.4 9.5h7.2"/></svg>`,
    refresh: `<svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M10 6a4 4 0 1 1-1.2-2.8"/><path d="M9.9 1.6v2.2H7.7"/></svg>`,
    check: `<svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="m2.4 6.2 2.4 2.4 4.8-4.8"/></svg>`,
    x: `<svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4"><path d="m3 3 6 6M9 3 3 9"/></svg>`,
    alert: `<svg width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M7 1.6 12.6 12H1.4z"/><path d="M7 5.4v3.1"/><circle cx="7" cy="10.2" r=".7" fill="currentColor" stroke="none"/></svg>`,
    info: `<svg width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="7" cy="7" r="5.4"/><path d="M7 6.2v4"/><circle cx="7" cy="4.2" r=".7" fill="currentColor" stroke="none"/></svg>`,
    empty: `<svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M2.5 6.5 9 2.6l6.5 3.9v5.8L9 16.2l-6.5-3.9z"/><path d="M2.5 6.5 9 10.4l6.5-3.9M9 10.4v5.8"/></svg>`,
    pin: `<svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M6 11s4-3.6 4-6.2A4 4 0 0 0 2 4.8C2 7.4 6 11 6 11z"/><circle cx="6" cy="4.7" r="1.4"/></svg>`,
    grid: `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2"><rect x="1.6" y="1.6" width="3.4" height="3.4" rx=".6"/><rect x="7" y="1.6" width="3.4" height="3.4" rx=".6"/><rect x="1.6" y="7" width="3.4" height="3.4" rx=".6"/><rect x="7" y="7" width="3.4" height="3.4" rx=".6"/></svg>`,
    layers: `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M6 1.8 1.6 4 6 6.2 10.4 4 6 1.8Z"/><path d="M1.6 8 6 10.2 10.4 8" opacity=".5"/></svg>`,
    plus: `<svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M6 2.4v7.2M2.4 6h7.2"/></svg>`,
  };

  const logoMark = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">
    <path d="M4 14.6 10.6 8"/>
    <path d="M7 18 15 10"/>
    <path d="M11 20.6 20 11.6"/>
    <circle cx="6.2" cy="10.2" r="1" fill="currentColor" stroke="none"/>
    <circle cx="15.9" cy="6.3" r="1" fill="currentColor" stroke="none"/>
  </svg>`;

  /* ---------------- 菜单 ---------------- */
  const MENUS = [
    { no: "01", key: "overview", name: "数据总览", view: "", badge: null },
    { no: "02", key: "onboarding", name: "平台接入", view: "onboarding", badge: null },
    { no: "03", key: "catalog", name: "站点档案", view: "catalog", badge: null },
    { no: "04", key: "reports", name: "订单详情", view: "reports", badge: null },
    { no: "05", key: "operations-provision", name: "智慧光储充数据提供", view: "operations-provision", badge: null },
    { no: "06", key: "sandbox", name: "接口联调", view: "sandbox", badge: null },
    { no: "07", key: "editor", name: "报文工作台", view: "editor", badge: null },
    { no: "08", key: "inbox", name: "异常处理", view: "inbox", badge: 3 },
    { no: "09", key: "schedule", name: "同步状态", view: "schedule", badge: null },
    { no: "10", key: "activity", name: "操作记录", view: "activity", badge: null },
    { no: "11", key: "settings", name: "系统设置", view: "settings", badge: null },
  ];

  /* ---------------- 页头 ---------------- */
  function pageHead(title, desc, actions = "", tag = "") {
    return `
      <div class="wb-page-head">
        <div class="wb-page-head__body">
          <h1 class="wb-page-title">${title}${tag}</h1>
          ${desc ? `<p class="wb-page-desc">${desc}</p>` : ""}
        </div>
        ${actions ? `<div class="wb-page-actions">${actions}</div>` : ""}
      </div>`;
  }

  /* ---------------- KPI ---------------- */
  function kpi(label, value, unit, sub, extra = "") {
    return `
      <div class="wb-kpi">
        <div class="wb-kpi__label">${label}${extra}</div>
        <div class="wb-kpi__value">${value}<span class="wb-kpi__unit">${unit || ""}</span></div>
        ${sub ? `<div class="wb-kpi__sub">${sub}</div>` : ""}
      </div>`;
  }

  /* ---------------- 标签 ---------------- */
  function tag(text, kind = "") {
    return `<span class="wb-tag ${kind ? "wb-tag--" + kind : ""}">${text}</span>`;
  }

  function dotTag(text, kind) {
    return `<span class="wb-tag wb-tag--${kind}"><span class="wb-dot wb-dot--pulse"></span>${text}</span>`;
  }

  /* 枪状态 → 标签类 */
  function gunTag(statusKey) {
    const map = {
      charging: "live", idle: "", occupied: "", reserved: "info",
      fault: "bad", offline: "bad", pending: "warn", unknown: "mute",
    };
    return `<span class="wb-tag ${map[statusKey] ? "wb-tag--" + map[statusKey] : ""}">
      <span class="wb-dot"></span>${DEMO.gunLabel(statusKey)}</span>`;
  }

  /* ---------------- 面板 ---------------- */
  function panel(title, body, opts = {}) {
    const {
      sub = "", actions = "", flush = false, tight = false,
      glass = false, cls = "", style = "", bodyStyle = "",
    } = opts;
    return `
      <section class="wb-panel ${glass ? "wb-panel--glass" : ""} ${cls}" style="${style}">
        ${title || actions ? `
        <div class="wb-panel__head">
          ${title ? `<h2 class="wb-panel__title">${title}</h2>` : ""}
          ${sub ? `<span class="wb-panel__sub">${sub}</span>` : ""}
          ${actions ? `<div class="wb-panel__actions">${actions}</div>` : ""}
        </div>` : ""}
        <div class="wb-panel__body ${flush ? "wb-panel__body--flush" : ""} ${tight ? "wb-panel__body--tight" : ""}" style="${bodyStyle}">${body}</div>
      </section>`;
  }

  /* ---------------- 表格 ---------------- */
  function table(cols, rows, opts = {}) {
    const { foot = "", cls = "", emptyText = "暂无可展示的记录" } = opts;
    if (!rows.length) {
      return `<div class="wb-state">
        <div class="wb-state__icon">${icon.empty}</div>
        <div class="wb-state__title">${emptyText}</div>
      </div>`;
    }
    const head = cols.map(c =>
      `<th class="${c.num ? "is-num" : ""}" style="${c.width ? "width:" + c.width : ""}">${c.title}</th>`
    ).join("");
    const body = rows.map(r => {
      const cells = cols.map(c => {
        const v = typeof c.render === "function" ? c.render(r) : r[c.key];
        const cls2 = [c.num ? "is-num" : "", c.strong ? "is-strong" : "", c.mono ? "is-mono" : "", c.muted ? "is-muted" : ""].join(" ");
        return `<td class="${cls2}" ${c.tdAttrs || ""}>${v ?? '<span class="wb-null">—</span>'}</td>`;
      }).join("");
      return `<tr data-row="${r.id || r.no || ""}">${cells}</tr>`;
    }).join("");
    return `
      <div class="wb-table-wrap ${cls}">
        <table class="wb-table">
          <thead><tr>${head}</tr></thead>
          <tbody>${body}</tbody>
          ${foot ? `<tfoot>${foot}</tfoot>` : ""}
        </table>
      </div>`;
  }

  /* ---------------- 趋势图（内联 SVG） ---------------- */
  function lineChart(series, opts = {}) {
    const {
      w = 720, h = 168, padL = 34, padR = 8, padT = 14, padB = 24,
      labels = [], unit = "", showArea = true, compare = null, id = "c" + Math.random().toString(36).slice(2, 7),
    } = opts;

    const all = compare ? series.concat(compare) : series;
    const min = Math.min(...all);
    const max = Math.max(...all);
    const span = max - min || 1;
    const iw = w - padL - padR;
    const ih = h - padT - padB;
    const stepX = series.length > 1 ? iw / (series.length - 1) : 0;

    const pt = (v, i) => {
      const x = padL + i * stepX;
      const y = padT + ih - ((v - min) / span) * ih;
      return [x, y];
    };

    const smooth = (pts) => {
      if (pts.length < 3) return `M ${pts.map(p => p.join(" ")).join(" L ")}`;
      let d = `M ${pts[0][0]} ${pts[0][1]}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
        const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
        const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
        d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2[0]} ${p2[1]}`;
      }
      return d;
    };

    const pts = series.map((v, i) => pt(v, i));
    const path = smooth(pts);
    const area = `${path} L ${pts[pts.length - 1][0]} ${padT + ih} L ${pts[0][0]} ${padT + ih} Z`;

    const gridN = 4;
    let grid = "";
    for (let i = 0; i <= gridN; i++) {
      const y = padT + (ih / gridN) * i;
      const val = max - (span / gridN) * i;
      grid += `<line class="wb-chart__grid" x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}"/>`;
      grid += `<text class="wb-chart__axis" x="${padL - 6}" y="${y + 3}" text-anchor="end">${fmtAxis(val)}</text>`;
    }

    const xLabels = labels.map((l, i) => {
      const [x] = pt(series[i], i);
      return `<text class="wb-chart__axis" x="${x}" y="${h - 6}" text-anchor="middle">${l}</text>`;
    }).join("");

    let cmpPath = "";
    if (compare) {
      const cpts = compare.map((v, i) => pt(v, i));
      cmpPath = `<path class="wb-chart__line wb-chart__line--dim" d="${smooth(cpts)}"/>`;
    }

    const dots = pts.map(([x, y], i) =>
      `<circle class="wb-chart__dot" cx="${x}" cy="${y}" r="${i === pts.length - 1 ? 3 : 2}" />`
    ).join("");

    return `
      <div class="wb-chart" style="min-height:${Math.round(h * 0.9)}px">
        <svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" style="width:100%;height:${Math.round(h * 0.9)}px">
          <defs>
            <linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="rgba(255,255,255,0.15)"/>
              <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
            </linearGradient>
          </defs>
          ${grid}
          ${showArea ? `<path d="${area}" fill="url(#${id})"/>` : ""}
          ${cmpPath}
          <path class="wb-chart__line" d="${path}"/>
          ${dots}
          ${xLabels}
        </svg>
      </div>`;
  }

  function fmtAxis(v) {
    if (Math.abs(v) >= 10000) return (v / 10000).toFixed(1) + "万";
    if (Math.abs(v) >= 1000) return (v / 1000).toFixed(1) + "k";
    return Math.round(v);
  }

  /* ---------------- 柱状图 ---------------- */
  function barChart(series, opts = {}) {
    const {
      w = 720, h = 168, padL = 34, padR = 8, padT = 14, padB = 26,
      labels = [], compare = null, accentLast = true,
    } = opts;

    const max = Math.max(...series, ...(compare || []));
    const iw = w - padL - padR;
    const ih = h - padT - padB;
    const n = series.length;
    const slot = iw / n;
    const barW = Math.min(slot * (compare ? 0.32 : 0.46), 26);

    let bars = "";
    series.forEach((v, i) => {
      const x = padL + slot * i + slot / 2;
      const bh = (v / max) * ih;
      const y = padT + ih - bh;
      const isLast = accentLast && i === n - 1;
      bars += `<rect class="wb-chart__bar ${isLast ? "wb-chart__bar--accent" : ""}"
        x="${x - barW / 2 - (compare ? barW / 2 : 0)}" y="${y}" width="${barW}" height="${bh}" rx="1.5"/>`;
      if (compare) {
        const cv = compare[i];
        const ch = (cv / max) * ih;
        bars += `<rect class="wb-chart__bar wb-chart__bar--alt"
          x="${x + barW / 2 - (compare ? barW / 2 : 0) + 1}" y="${padT + ih - ch}" width="${barW}" height="${ch}" rx="1.5"/>`;
      }
    });

    let grid = "";
    for (let i = 0; i <= 4; i++) {
      const y = padT + (ih / 4) * i;
      grid += `<line class="wb-chart__grid" x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}"/>`;
      grid += `<text class="wb-chart__axis" x="${padL - 6}" y="${y + 3}" text-anchor="end">${fmtAxis(max - (max / 4) * i)}</text>`;
    }

    const xLabels = labels.map((l, i) => {
      const x = padL + slot * i + slot / 2;
      return `<text class="wb-chart__axis" x="${x}" y="${h - 7}" text-anchor="middle">${l}</text>`;
    }).join("");

    return `
      <div class="wb-chart" style="min-height:${Math.round(h * 0.9)}px">
        <svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" style="width:100%;height:${Math.round(h * 0.9)}px">
          ${grid}${bars}${xLabels}
        </svg>
      </div>`;
  }

  /* ---------------- 空/加载/错误态 ---------------- */
  function stateEmpty(title, desc, action = "") {
    return `<div class="wb-state">
      <div class="wb-state__icon">${icon.empty}</div>
      <div class="wb-state__title">${title}</div>
      ${desc ? `<div class="wb-state__desc">${desc}</div>` : ""}
      ${action}
    </div>`;
  }

  function stateError(title, desc, action = "") {
    return `<div class="wb-state">
      <div class="wb-state__icon" style="color:var(--cg-data-alert);border-color:rgba(239,68,68,.24)">${icon.alert}</div>
      <div class="wb-state__title">${title}</div>
      ${desc ? `<div class="wb-state__desc">${desc}</div>` : ""}
      ${action}
    </div>`;
  }

  function skeletonRows(n = 5, cols = 5) {
    let rows = "";
    for (let i = 0; i < n; i++) {
      let tds = "";
      for (let c = 0; c < cols; c++) {
        const w = [56, 34, 44, 30, 38][c % 5];
        tds += `<td><div class="wb-skel" style="height:9px;width:${w}%"></div></td>`;
      }
      rows += `<tr>${tds}</tr>`;
    }
    return `<div class="wb-table-wrap"><table class="wb-table"><tbody>${rows}</tbody></table></div>`;
  }

  /* ---------------- 分布条 ---------------- */
  function distRows(items, total) {
    return `<div class="wb-dist">${items.map(it => {
      const pct = (it.count / total) * 100;
      const color = it.color === "live" ? "rgba(74,222,128,.62)"
        : it.color === "bad" ? "rgba(239,68,68,.6)"
        : it.color === "warn" ? "rgba(240,161,60,.62)"
        : it.color === "info" ? "rgba(143,179,201,.6)"
        : "rgba(255,255,255,.5)";
      return `<div class="wb-dist__row">
        <span class="wb-dist__name">${it.label}</span>
        <span class="wb-dist__bar"><span class="wb-dist__fill" style="width:${pct}%;background:${color}"></span></span>
        <span class="wb-dist__val">${it.count}</span>
        <span class="wb-dist__pct">${pct.toFixed(1)}%</span>
      </div>`;
    }).join("")}</div>`;
  }

  /* ---------------- Toast ---------------- */
  let toastHost = null;
  function toast(msg) {
    if (!toastHost) {
      toastHost = document.createElement("div");
      toastHost.className = "wb-toast-host";
      document.body.appendChild(toastHost);
    }
    const el = document.createElement("div");
    el.className = "wb-toast";
    el.innerHTML = `${icon.check}<span>${msg}</span>`;
    toastHost.appendChild(el);
    setTimeout(() => {
      el.style.transition = "opacity .24s ease, transform .24s ease";
      el.style.opacity = "0";
      el.style.transform = "translateY(6px)";
      setTimeout(() => el.remove(), 260);
    }, 1900);
  }

  /* ---------------- 可复制 ---------------- */
  function bindCopy(root) {
    root.querySelectorAll("[data-copy]").forEach(el => {
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        const v = el.dataset.copy;
        if (navigator.clipboard) navigator.clipboard.writeText(v).catch(() => {});
        toast("已复制 " + v);
      });
    });
  }

  return {
    icon, logoMark, MENUS,
    pageHead, kpi, tag, dotTag, gunTag, panel, table,
    lineChart, barChart, fmtAxis,
    stateEmpty, stateError, skeletonRows, distRows,
    toast, bindCopy,
  };
})();