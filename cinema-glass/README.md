# Cinema Glass

电影感深色大屏 + 液态玻璃的组件层，附亮色主题。零依赖，纯 CSS 变量 + 原生 JS。

灵感来自 [Rondesignlab 的 Vexto Telemetry](https://rondesignlab.com/cases/vexto-telemetry-transit-saas-dashboard-ux-ui-design) 与 [Quaylo Port Operations](https://www.behance.net/gallery/259200535/Quaylo-Port-Operations-Dashboard)。

---

## 双主题

默认深色。加一个属性即可切亮色：

```html
<html data-theme="light">
```

或局部切换：

```html
<section data-theme="light">
  <!-- 这一块用亮色主题 -->
</section>
```

两套主题共用同一组令牌名，组件样式里**没有一处硬编码颜色**——全部走 `var(--cg-*)`。切换主题只是换令牌值。

运行时切换：

```js
document.documentElement.setAttribute("data-theme", "light");
```

### 两种主题的设计差异

| 维度 | 深色 | 亮色 |
|---|---|---|
| 表面 | `#08090A` 起，越深越底 | `#F4F5F6` 起，越白越浮 |
| 叠加方向 | 叠**白**（overlay 1–6） | 叠**黑**（overlay 1–6） |
| 玻璃不透明度 | 2% / 5.5% / 11% | 78% / 90% / 96% |
| 前景文字 | `#F2F3F2`，次级降到 22% | `#101418`，次级只降到 56% |
| 状态色 | 明亮（`#4ADE80` 绿） | 压暗（`#06663A` 绿） |
| 阴影 | 大面积纯黑，撑起浮层 | 冷灰细阴影，避免脏污 |
| 胶片颗粒 | 叠亮噪点 | 叠暗噪点（multiply） |

亮色的关键约束：**前景不透明度必须比深色高**。深色底上 22% 的白刚好，白底上 22% 的黑基本看不见。所以 quaternary 从 22% 提到 60%。

---

## 快速开始

```html
<link rel="stylesheet" href="tokens/tokens.css" />
<link rel="stylesheet" href="css/cinema-glass.css" />

<div class="cg-stage">
  <div class="cg-canvas cg-app">
    <!-- 1920×1080 的内容 -->
  </div>
</div>

<script src="js/cinema-glass.js"></script>
```

`cinema-glass.js` 加载时自动执行 `CG.init()`。

不需要 1920 缩放：去掉 `.cg-stage` / `.cg-canvas` 两层包装，把所有组件直接放进普通页面即可，它们都不依赖画布尺寸。

---

## 文件结构

```
cinema-glass/
├── tokens/tokens.css        设计令牌（颜色/玻璃/字体/间距/动效）
├── css/cinema-glass.css     全部组件样式
├── js/cinema-glass.js       行为脚本（无依赖）
└── preview/
    ├── dashboard.html       1920×1080 完整大屏示例
    └── components.html      组件总览（逐块查看 + 代码片段）
```

预览：在 `cinema-glass/` 下跑 `python -m http.server 8777`，然后访问
`http://127.0.0.1:8777/preview/dashboard.html`。

---

## 设计规则

这套风格能成立，靠的是几条硬约束。改样式时请守住：

**1. 不用纯黑。** 最深只到 `#08090A`，往上带一点冷调的深灰。纯黑会让玻璃失去层次。

**2. 玻璃是"半透明白 + 模糊 + 内高光边"三件套。** 缺了内高光边（`--cg-glass-inner-light`）就像一块灰色塑料，不是玻璃。

**3. 字重只用 100–300 做数值，颜色只用白与灰。** 唯一的彩色是状态色（绿/红/橙），且只出现在标签、小点、单根柱子上。大面积着色会立刻破坏电影感。

**4. 数字必须 tabular-nums。** 实时刷新时会跳位，大屏上非常刺眼。

**5. 装饰占比 < 5%。** 网格线、刻度、流光都调到"几乎看不见"的程度。科技感靠氛围，不靠堆元素。

**6. 动效慢而有惯性。** 统一用 `--cg-ease-out`（`cubic-bezier(0.16,1,0.3,1)`），时长 320–1200ms。禁止弹跳。

---

## 玻璃三档

| 类名 | 深色 | 亮色 | 适用 |
|---|---|---|---|
| `.cg-glass--subtle` | 2% 白 / 8px | 78% 白 / 6px | 大面积容器、KPI 卡 |
| `.cg-glass` | 5.5% 白 / 24px | 90% 白 / 16px | 主面板 |
| `.cg-glass--strong` | 11% 白 / 40px | 96% 白 / 28px | 浮层 / 弹层 |
| `.cg-glass--flat` | 3.5% 白 / 无模糊 | 80% 白 / 无模糊 | 性能敏感或纯色底 |

三档都必须叠在**有内容的背景**上（卫星图、实景照、渐变地形），否则看不出效果。

玻璃的三件套（缺一不可）：

1. 半透明底色（`--cg-glass-*-bg`）
2. 背景模糊（`backdrop-filter: blur()`）
3. **内高光边**（`inset 0 1px 0 rgba(255,255,255,.16)`）

少了第 3 条，玻璃就变成灰塑料。

---

## 叠加层令牌

组件里所有「在底色上再叠一层」的地方（hover、选中、输入框、标签）都用这组，不写死 rgba：

| 令牌 | 深色（叠白） | 用途 |
|---|---|---|
| `--cg-overlay-1` | 2.2% | 表格 hover、凹陷 |
| `--cg-overlay-2` | 3.5% | 输入框、次级按钮 |
| `--cg-overlay-3` | 5.5% | 标签、卡片 |
| `--cg-overlay-4` | 8.5% | 选中态、药丸容器 |
| `--cg-overlay-5` | 13% | 选中项实心 |
| `--cg-overlay-6` | 22% | 描边高亮 |

亮色主题里这六个值全部反向（改成叠黑）。**这是双主题能成立的核心**——改这一组，整套组件自动反转明暗关系。

同理还有图表专用的一组：`--cg-viz-line` / `--cg-viz-grid` / `--cg-viz-bar` / `--cg-viz-axis` 等，深色是浅色线条，亮色是深色线条。


---

## 组件速查

### 布局
```html
<div class="cg-panel">            <!-- 面板内容区，含 padding -->
  <div class="cg-panel__head">
    <h3 class="cg-panel__title">标题</h3>
    <button class="cg-panel__action">↗</button>
  </div>
  <div class="cg-panel__body">…</div>
</div>
```
修饰：`.cg-panel--tight` / `.cg-panel--loose`

### 文字
```html
<span class="cg-label">TODAY EFFICIENCY</span>     <!-- 全大写微标签 -->
<div class="cg-metric cg-metric--hero">
  <span class="cg-num">87.4</span>
  <span class="cg-metric__unit">%</span>
</div>
```
尺寸：`.cg-metric--hero`(96) / `--display`(64) / 默认(44) / `--sm`(28)

### 分段药丸
```html
<div class="cg-segmented" data-cg-segmented>
  <button class="cg-segmented__item is-active" aria-selected="true">
    <span class="cg-segmented__count">24</span> 公交
  </button>
</div>
```
窄容器加 `.cg-segmented--compact`（如 400px 侧栏）。

点击会派发 `cg:segment` 事件，`detail: { index, el }`。

### 标签
`.cg-tag` / `.cg-tag--live` / `.cg-tag--alert` / `.cg-tag--amber`
状态点：`.cg-dot`，加 `.cg-dot--pulse` 有呼吸动画。

### 车辆线稿卡
```html
<article class="cg-vehicle">
  <div class="cg-vehicle__head">
    <div>
      <div class="cg-vehicle__id">Bus 6023</div>
      <div class="cg-vehicle__time">08.03.2026 · 02:37:53</div>
    </div>
    <span class="cg-tag cg-tag--live"><span class="cg-dot"></span>在线</span>
  </div>
  <div class="cg-vehicle__art" id="art"></div>   <!-- JS 注入线稿 -->
  <div class="cg-vehicle__foot">
    <span class="cg-vehicle__signals">GPS · LTE</span>
    <span class="cg-label">L45423</span>
  </div>
</article>
```
```js
document.getElementById("art").innerHTML = CG.vehicleArt("bus"); // 或 "tram"
```

### 路线层
压在底图上的 SVG，白色细线 + 虚线规划路径 + 流光：

```html
<div class="cg-route-layer">
  <svg viewBox="0 0 1000 620" preserveAspectRatio="none">
    <path class="cg-route-path" d="M 120 470 C …" />
    <path class="cg-route-path cg-route-path--planned" d="M 880 158 C …" />
    <path class="cg-route-flow" d="M 120 470 C …" />
    <circle class="cg-route-node" cx="120" cy="470" r="4" />
    <circle class="cg-route-node cg-route-node--active" cx="880" cy="158" r="5" />
    <circle class="cg-route-ring" cx="880" cy="158" r="8" />
  </svg>
</div>
```

### 图表（声明式，无需图表库）
```html
<!-- 平滑折线 -->
<div class="cg-chart" data-cg-line="42,55,48,63,58,71,66,78"></div>

<!-- 柱状 -->
<div class="cg-bars"
     data-cg-bars="38,52,74,96,88,64"
     data-cg-bar-labels="06,07,08,09,10,11"
     data-cg-bar-accent="3"></div>

<!-- 环形仪表 -->
<div class="cg-gauge" data-cg-gauge="94.2">
  <div class="cg-gauge__center">…</div>
</div>
```

### 数字
```html
<!-- 入场滚动 -->
<span data-cg-count="142580" data-cg-decimals="0" data-cg-duration="1800">0</span>

<!-- 实时漂移（数据会上下浮动） -->
<span class="cg-num" data-cg-live="248" data-cg-live-range="±4" data-cg-live-every="3200">248</span>
```
可选 `data-cg-prefix` / `data-cg-suffix`。

### 其他
- 表格 `.cg-table`，滚动区 `.cg-scroll`（细滚动条），渐隐 `.cg-fade-bottom`
- 列表 `.cg-list` > `.cg-item`（`__title` / `__sub`）
- 进度 `.cg-progress` > `.cg-progress__fill`
- 刻度 `.cg-ticks` > `.cg-ticks__tick.is-on`，铺满加 `.cg-ticks--fill`
- 分隔 `.cg-divider`，带装饰 `.cg-divider--ornament` > `<span>`
- 玻璃图标坞 `.cg-dock` > `.cg-dock__btn`（`.is-active`）
- 四角标记 `.cg-corners`
- 暗角 `.cg-vignette`
- 错峰入场：元素加 `data-cg-stagger`，自动分配延迟

---

## JS API

```js
CG.init(root)         // 扫描并初始化所有声明式组件（幂等，可重复调）
CG.fitStage()         // 重算 1920 缩放
CG.countUp(el)        // 手动触发数字滚动
CG.lineChart(el)      // 手动渲染折线
CG.bars(el)           // 手动渲染柱状
CG.gauge(el)          // 手动渲染环形
CG.segmented(el)      // 手动绑定药丸交互
CG.live(el)           // 手动开启实时漂移
CG.stagger(root, step) // 手动分配入场延迟
CG.vehicleArt(kind)   // 返回线稿 SVG 字符串："bus" | "tram"
```

所有组件都做了幂等保护，动态插入内容后直接 `CG.init()` 即可，不会重复渲染或叠加重绘。

---

## 在框架里用

因为全部是 class + data 属性，不需要包装组件：

**Vue**
```vue
<div class="cg-glass cg-panel">
  <span data-cg-count="1284">0</span>
</div>
<script setup>
import { onMounted } from 'vue'
onMounted(() => window.CG.init())
</script>
```

**React**
```jsx
useEffect(() => { window.CG.init() }, [data])
return <div className="cg-glass cg-panel">…</div>
```

样式表按需引入即可，JS 通过 `<script>` 加载后挂到 `window.CG`。

---

## 适配与性能

- 大屏缩放用 `transform: scale()`，不是 `zoom`：不会触发重排，4K 下也清晰。
- `.cg-canvas` 固定 1920×1080，靠 `translate(-50%,-50%)` 居中。**别改回 grid/flex 居中**——元素比容器大时浏览器会把 `center` 降级成 `start`，画布会偏到一边。
- 长跑大屏注意：`.cg-dot--pulse`、`.cg-route-flow`、`.cg-route-ring` 三个动画是无限循环的。如果帧率吃紧，优先关掉它们。
- 已内置 `prefers-reduced-motion` 降级。

---

## 已知取舍

- **图表是 SVG 手绘的，不是图表库。** 适合仪表盘里的微型图（sparkline、柱状、环形）。需要交互式大图表（缩放、tooltip、多轴）时，把 ECharts 主题按 tokens 里的颜色配一遍再嵌进来。
- **卫星底图没有内置。** 示例页用 CSS 渐变 + feTurbulence 模拟。真实项目替换成卫星瓦片或实景照片，记得压一层 60–70% 黑色蒙层，否则文字读不清。
- **玻璃吃性能。** 一屏超过 8–10 个带 backdrop-filter 的元素就可能掉帧。大屏上大量小卡片建议用 `.cg-glass--flat`。