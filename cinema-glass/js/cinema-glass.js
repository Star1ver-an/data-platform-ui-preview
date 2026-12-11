/* ============================================================
   Cinema Glass — Behaviors
   零依赖。通过 data-cg-* 属性声明式绑定。
   可单独调用某个 API，也可 CG.init() 一次扫描全文档。
   ============================================================ */

(function (global) {
  "use strict";

  const CG = {};

  /* ------------------------------------------------------------
     fitStage — 1920×1080 设计稿等比缩放到视口
     缩放值写入 :root 的 --cg-scale，由 CSS 的 .cg-canvas 消费
     ------------------------------------------------------------ */
  CG.fitStage = function (designW = 1920, designH = 1080) {
    const apply = () => {
      const scale = Math.min(
        window.innerWidth / designW,
        window.innerHeight / designH
      );
      document.documentElement.style.setProperty("--cg-scale", scale);
    };
    apply();

    if (!CG._stageBound) {
      CG._stageBound = true;
      let raf = 0;
      window.addEventListener("resize", () => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(apply);
      });
    }
    return CG;
  };

  /* ------------------------------------------------------------
     数字滚动 countUp
     <span data-cg-count="1284" data-cg-decimals="0" data-cg-duration="1200">0</span>
     ------------------------------------------------------------ */
  CG.countUp = function (el) {
    if (el.dataset.cgInit === "count") return;
    const target = parseFloat(el.dataset.cgCount);
    if (!Number.isFinite(target)) return;
    el.dataset.cgInit = "count";
    const decimals = parseInt(el.dataset.cgDecimals || "0", 10);
    const duration = parseInt(el.dataset.cgDuration || "1400", 10);
    const prefix = el.dataset.cgPrefix || "";
    const suffix = el.dataset.cgSuffix || "";
    const start = performance.now();

    const fmt = (v) =>
      prefix +
      v.toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }) +
      suffix;

    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      // easeOutExpo：快起慢收，电影感的节奏
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      el.textContent = fmt(target * eased);
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = fmt(target);
    };
    requestAnimationFrame(tick);
  };

  /* ------------------------------------------------------------
     折线图 lineChart
     <div data-cg-line="12,45,23,67,40" data-cg-trend="1"></div>
     自动生成 SVG 路径 + 面积 + 网格，铺满容器
     ------------------------------------------------------------ */
  CG.lineChart = function (el) {
    if (el.dataset.cgInit === "line") return;
    el.dataset.cgInit = "line";
    const raw = el.dataset.cgLine;
    if (!raw) return;
    const data = raw.split(",").map(Number).filter(Number.isFinite);
    if (data.length < 2) return;

    const W = 600;
    const H = 160;
    const padY = 12;
    const min = Math.min(...data);
    const max = Math.max(...data);
    const span = max - min || 1;

    const stepX = W / (data.length - 1);
    const points = data.map((v, i) => {
      const x = i * stepX;
      const y = H - padY - ((v - min) / span) * (H - padY * 2);
      return [x, y];
    });

    // 平滑曲线：Catmull-Rom 转三次贝塞尔，避免折线太"硬"
    const smooth = (pts) => {
      if (pts.length < 3) return pts;
      let d = `M ${pts[0][0]} ${pts[0][1]}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i - 1] || pts[i];
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const p3 = pts[i + 2] || p2;
        const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
        const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
        const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
        const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
        d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2[0]} ${p2[1]}`;
      }
      return d;
    };

    const linePath = smooth(points);
    const areaPath = `${linePath} L ${W} ${H} L 0 ${H} Z`;

    const gridLines = [0, 0.25, 0.5, 0.75, 1]
      .map((t) => {
        const y = padY + t * (H - padY * 2);
        return `<line class="cg-chart__grid" x1="0" y1="${y}" x2="${W}" y2="${y}" />`;
      })
      .join("");

    // 高亮点：取极值点
    const maxIdx = data.indexOf(max);
    const minIdx = data.indexOf(min);
    const dots =
      `<circle class="cg-chart__point" cx="${points[maxIdx][0]}" cy="${points[maxIdx][1]}" r="2.5" />` +
      `<circle class="cg-chart__point cg-chart__point--amber" cx="${points[minIdx][0]}" cy="${points[minIdx][1]}" r="2.5" />`;

    const showArea = el.dataset.cgArea !== "0";
    const gid = "cgAreaGrad_" + Math.random().toString(36).slice(2, 8);

    el.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="rgba(255,255,255,0.16)" />
            <stop offset="100%" stop-color="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>
        ${gridLines}
        ${showArea ? `<path d="${areaPath}" fill="url(#${gid})" />` : ""}
        <path class="cg-chart__line" d="${linePath}" />
        ${dots}
      </svg>`;
  };

  /* ------------------------------------------------------------
     柱状图 bars
     <div data-cg-bars="120,340,210,480" data-cg-bar-labels="Q1,Q2,Q3,Q4"></div>
     ------------------------------------------------------------ */
  CG.bars = function (el) {
    if (el.dataset.cgInit === "bars") return;
    el.dataset.cgInit = "bars";
    const raw = el.dataset.cgBars;
    if (!raw) return;
    const data = raw.split(",").map(Number).filter(Number.isFinite);
    if (!data.length) return;
    const labels = (el.dataset.cgBarLabels || "").split(",");
    const max = Math.max(...data) || 1;
    const accentIdx = parseInt(el.dataset.cgBarAccent || "-1", 10);

    el.innerHTML = data
      .map((v, i) => {
        const h = Math.max((v / max) * 100, 3);
        const cls =
          "cg-bars__bar" +
          (i === accentIdx ? " cg-bars__bar--accent" : "") +
          (el.dataset.cgBarDim === String(i) ? " cg-bars__bar--dim" : "");
        const label = labels[i] ? `<span class="cg-bars__label">${labels[i]}</span>` : "";
        return `<div class="cg-bars__col">
                  <div class="${cls}" style="height:${h}%"></div>
                  ${label}
                </div>`;
      })
      .join("");
  };

  /* ------------------------------------------------------------
     环形仪表 gauge
     <div class="cg-gauge" data-cg-gauge="78.3">
       <div class="cg-gauge__center"> ... </div>
     </div>
     ------------------------------------------------------------ */
  CG.gauge = function (el) {
    if (el.dataset.cgInit === "gauge") return; // 幂等：重复 init 不重复插入
    const value = parseFloat(el.dataset.cgGauge);
    if (!Number.isFinite(value)) return;

    const pct = Math.max(0, Math.min(value, 100));
    const R = 44;
    const C = 2 * Math.PI * R;
    const offset = C * (1 - pct / 100);

    const svg = `
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle class="cg-gauge__track" cx="50" cy="50" r="${R}" />
        <circle class="cg-gauge__value" cx="50" cy="50" r="${R}"
          stroke-dasharray="${C}" stroke-dashoffset="${C}" />
      </svg>`;

    el.insertAdjacentHTML("afterbegin", svg);
    el.dataset.cgInit = "gauge";
    const ring = el.querySelector(".cg-gauge__value");
    // 下一帧再写 offset，让 CSS transition 触发
    requestAnimationFrame(() => {
      ring.style.strokeDashoffset = offset;
    });
  };

  /* ------------------------------------------------------------
     分段药丸 segmented
     <div class="cg-segmented" data-cg-segmented>
       <button class="cg-segmented__item is-active">24 <span class="cg-segmented__count">Bus</span></button>
       ...
     </div>
     ------------------------------------------------------------ */
  CG.segmented = function (el) {
    if (el.dataset.cgInit === "segmented") return;
    el.dataset.cgInit = "segmented";
    const items = el.querySelectorAll(".cg-segmented__item");
    items.forEach((item) => {
      item.addEventListener("click", () => {
        items.forEach((i) => {
          i.classList.remove("is-active");
          i.setAttribute("aria-selected", "false");
        });
        item.classList.add("is-active");
        item.setAttribute("aria-selected", "true");
        el.dispatchEvent(
          new CustomEvent("cg:segment", {
            bubbles: true,
            detail: { index: [...items].indexOf(item), el: item },
          })
        );
      });
    });
  };

  /* ------------------------------------------------------------
     实时数据模拟 live
     <span data-cg-live="1284" data-cg-live-range="±6" data-cg-live-every="2400">
     每 N 毫秒在原值附近随机漂移，模拟实时刷新
     ------------------------------------------------------------ */
  CG.live = function (el) {
    if (el.dataset.cgInit === "live") return;
    const base = parseFloat(el.dataset.cgLive);
    if (!Number.isFinite(base)) return;
    el.dataset.cgInit = "live";
    const range = parseFloat(el.dataset.cgLiveRange || "±4").replace("±", "") | 0 || 4;
    const every = parseInt(el.dataset.cgLiveEvery || "2600", 10);
    const decimals = parseInt(el.dataset.cgDecimals || "0", 10);
    const prefix = el.dataset.cgPrefix || "";
    const suffix = el.dataset.cgSuffix || "";

    setInterval(() => {
      const drift = (Math.random() - 0.5) * 2 * range;
      const v = base + drift;
      el.textContent =
        prefix +
        v.toLocaleString("en-US", {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        }) +
        suffix;
    }, every);
  };

  /* ------------------------------------------------------------
     车辆线稿 SVG 生成器
     CG.vehicleArt("bus") → 返回 SVG 字符串
     线稿是这套风格的标识元素之一
     ------------------------------------------------------------ */
  CG.vehicleArt = function (kind = "bus") {
    if (kind === "bus") {
      return `<svg viewBox="0 0 160 52" fill="none" stroke="currentColor" stroke-width="0.9">
        <rect x="2" y="10" width="156" height="30" rx="7" />
        <path d="M2 24h156" />
        <rect x="10" y="15" width="16" height="6" rx="1.5" />
        <rect x="31" y="15" width="16" height="6" rx="1.5" />
        <rect x="52" y="15" width="16" height="6" rx="1.5" />
        <rect x="73" y="15" width="16" height="6" rx="1.5" />
        <rect x="94" y="15" width="16" height="6" rx="1.5" />
        <path d="M120 15h30v6h-30z" />
        <circle cx="34" cy="42" r="7" />
        <circle cx="34" cy="42" r="3" />
        <circle cx="126" cy="42" r="7" />
        <circle cx="126" cy="42" r="3" />
        <path d="M2 30h156" opacity="0.35" />
      </svg>`;
    }
    if (kind === "tram") {
      return `<svg viewBox="0 0 160 58" fill="none" stroke="currentColor" stroke-width="0.9">
        <path d="M20 6h120l8 10v28H12V16z" />
        <path d="M12 26h136" />
        <rect x="24" y="31" width="22" height="9" rx="2" />
        <rect x="52" y="31" width="22" height="9" rx="2" />
        <rect x="80" y="31" width="22" height="9" rx="2" />
        <rect x="108" y="31" width="22" height="9" rx="2" />
        <path d="M60 6V0M100 6V0" />
        <path d="M30 44v8M130 44v8" />
        <circle cx="30" cy="44" r="0.5" fill="currentColor" />
        <circle cx="130" cy="44" r="0.5" fill="currentColor" />
      </svg>`;
    }
    return "";
  };

  /* ------------------------------------------------------------
     入场错峰：给同组元素自动分配 delay
     CG.stagger(container, selector)
     ------------------------------------------------------------ */
  CG.stagger = function (root = document, step = 70) {
    const items = root.querySelectorAll("[data-cg-stagger]");
    items.forEach((item) => {
      const group = item.parentElement;
      const sibs = group ? [...group.children].filter((c) => c.hasAttribute("data-cg-stagger")) : [item];
      const idx = sibs.indexOf(item);
      item.style.setProperty("--cg-delay", idx * step + "ms");
      item.classList.add("cg-enter");
    });
  };

  /* ------------------------------------------------------------
     init — 扫描文档并绑定所有声明式组件
     ------------------------------------------------------------ */
  CG.init = function (root = document) {
    CG.fitStage();

    if (root.querySelector(".cg-canvas")) CG.fitStage();

    root.querySelectorAll("[data-cg-count]").forEach((el) => CG.countUp(el));
    root.querySelectorAll("[data-cg-line]").forEach((el) => CG.lineChart(el));
    root.querySelectorAll("[data-cg-bars]").forEach((el) => CG.bars(el));
    root.querySelectorAll("[data-cg-gauge]").forEach((el) => CG.gauge(el));
    root.querySelectorAll("[data-cg-segmented]").forEach((el) => CG.segmented(el));
    root.querySelectorAll("[data-cg-live]").forEach((el) => CG.live(el));
    CG.stagger(root);

    return CG;
  };

  global.CG = CG;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => CG.init());
  } else {
    CG.init();
  }
})(window);