# 测试环境换新 UI · 实施提示词

把下面整段内容复制给你的编码助手（Claude Code / Cursor / Codex 等），在测试环境项目里执行。

---

````markdown
# 任务：给测试环境换上 Cinema Glass 深色玻璃 UI

## 背景

仓库 https://github.com/Star1ver-an/data-platform-ui-preview 提供了一套已经验证过的深色玻璃质感 UI：

- `cinema-glass/` — 通用组件层，零依赖，纯 CSS 变量 + 原生 JS
- `workbench/` — 11 个页面的完整预览，可直接跑起来看效果

现在要在当前测试环境项目里套用这套视觉，**保留现有业务逻辑，只换外观**。

## 第一步：先把参考仓库拉到本地（不要直接改它）

```bash
git clone https://github.com/Star1ver-an/data-platform-ui-preview.git .ref-ui
```

然后**先把参考实现跑起来看一遍**，理解视觉意图再动手：

```bash
cd .ref-ui && python -m http.server 8899
# 打开 http://127.0.0.1:8899/workbench/index.html
```

至少看完这几个页面再开始改代码：数据总览、订单详情、站点档案、系统设置。

## 第二步：判断你的项目属于哪种情况

### 情况 A：项目是纯 HTML/CSS/JS 或静态页面

1. 把 `.ref-ui/cinema-glass/` 整个复制到项目的静态资源目录（例如 `public/cinema-glass/`）
2. 在每个页面的 `<head>` 里按顺序引入：
   ```html
   <link rel="stylesheet" href="/cinema-glass/tokens/tokens.css" />
   <link rel="stylesheet" href="/cinema-glass/css/cinema-glass.css" />
   ```
   在 `</body>` 前引入行为脚本（用到图表/数字滚动/分段药丸时才需要）：
   ```html
   <script src="/cinema-glass/js/cinema-glass.js"></script>
   ```
3. 把页面的 class 换成本套命名：
   - 外壳：`wb`（两栏）、`wb-side`（侧边栏）、`wb-main`（主区）、`wb-topbar`、`wb-scroll`
   - 面板：`wb-panel` + `wb-panel__head` + `wb-panel__body`
   - 指标卡：`wb-kpi` + `wb-kpi__label` / `__value` / `__unit` / `__sub`
   - 表格：`wb-table` 包在 `wb-table-wrap` 里
   - 状态：`wb-tag` 加 `--live` / `--warn` / `--bad` / `--info` / `--mute`
   - 按钮：`wb-btn`，主按钮加 `--primary`
   - 玻璃容器：`cg-glass`，浮层加 `--strong`
4. 把 `.ref-ui/workbench/src/workbench.css` 也复制过去，它定义了后台密度（表格、表单、Tabs、抽屉、分页、时间线等）。你可以只挑需要的区块。

### 情况 B：项目是 React / Vue

**不要照搬 DOM 结构**，只接管视觉：

1. 把 `tokens/tokens.css` 和 `css/cinema-glass.css` 复制到项目（例如 `src/styles/`），在入口文件里 import
2. 把 `workbench.css` 也复制过去，作为后台密度的基础
3. 改造现有组件时只在 className 上加本套类名，不改组件 API：
   ```jsx
   // 改前
   <div className="card">
     <h3 className="card-title">{title}</h3>
     <div className="card-body">{children}</div>
   </div>

   // 改后
   <div className="wb-panel">
     <div className="wb-panel__head"><h3 className="wb-panel__title">{title}</h3></div>
     <div className="wb-panel__body">{children}</div>
   </div>
   ```
4. 如果项目用了 Ant Design / Arco / Element Plus，**不要删掉它们**，两件事同时做：
   - 保留组件，只把主题变量指向本套令牌
   - 表格/表单/标签这些高频组件，优先用本套类名重写样式，减小组件库的视觉存在感
5. `cinema-glass.js` 只在需要时才引（图表、数字滚动、药丸切换）。React 里用 `useEffect` 调 `window.CG.init()`

### 情况 C：项目用的是 Tailwind / CSS-in-JS

把 `tokens/tokens.css` 里的变量映射过去：

```js
// tailwind.config.js 里扩展颜色
colors: {
  void: 'var(--cg-surface-void)',
  base: 'var(--cg-surface-base)',
  raised: 'var(--cg-surface-raised)',
  live: 'var(--cg-data-live)',
  alert: 'var(--cg-data-alert)',
  amber: 'var(--cg-data-amber)',
}
```

玻璃效果用自定义 class 实现，不要硬塞进 Tailwind 的 utility：

```css
@layer components {
  .glass-panel {
    background: var(--cg-glass-regular-bg);
    border: 1px solid var(--cg-glass-border);
    border-radius: var(--cg-radius-md);
    backdrop-filter: blur(var(--cg-glass-regular-blur)) saturate(1.25);
    box-shadow: var(--cg-glass-inner-light), var(--cg-glass-shadow);
  }
}
```

## 第三步：按顺序改，一次只验证一处

**不要一次性全改完再跑**，很难定位问题。按这个顺序：

1. **先换底色和字体** — `body` 背景改成 `--cg-surface-void`，正文色改 `--cg-fg-primary`，字重 300。跑一遍，确认没有大面积阅读困难
2. **再换外壳** — 侧边栏、顶栏、内容区三块。确认布局没塌
3. **然后换面板和表格** — 这是视觉主体。注意：表格要 `border-spacing: 0` 加 `separate`，否则圆角出不来
4. **最后加玻璃** — 只给需要浮起的元素加 `cg-glass` / `--strong`，不要全加
5. **图表最后调** — 折线改细白线，柱状改渐变，去掉彩色

每步改完刷新页面看一遍。

## 视觉规则（必须遵守，否则会跑偏）

**1. 不用纯黑。** 最深 `#08090A`。纯黑会让玻璃失去层次。

**2. 玻璃三件套。** 半透明白 + `backdrop-filter: blur()` + 内高光边（`inset 0 1px 0 rgba(255,255,255,.16)`）。缺了内高光边就像灰塑料。

**3. 字重只用 100–300 做数值，颜色只用白与灰。** 唯一的彩色是状态色，且只出现在标签、小点、单根柱子上。大面积着色会立刻毁掉质感。

**4. 数字必须 tabular-nums。** 否则实时刷新会跳位，在大屏上非常刺眼。

**5. 装饰占比 < 5%。** 网格线、刻度、流光都调到「几乎看不见」。科技感靠氛围，不靠堆元素。

**6. 动效 `cubic-bezier(0.16,1,0.3,1)`，320–1200ms，禁止弹跳。**

**7. 表格表头要 sticky。** 长表横向滚动时表头必须跟着，否则读不了。

**8. 数据缺失统一用「—」。** 不要留空，不要用 N/A。

## 必须保留的东西

- 所有业务逻辑、接口调用、状态管理不动
- 所有表单校验、权限控制不动
- 所有路由、菜单顺序不动
- 原有的可访问性标记（aria-*、label 关联）不动
- 中文文案原样保留，不要翻译也不要改写

## 容易踩的坑

**`backdrop-filter` 失效**：父元素有 `overflow: hidden` 且没有 `isolation: isolate` 时可能失效。本套 CSS 已经处理，但你新加容器时要注意。

**玻璃吃性能**：一屏超过 8–10 个带 `backdrop-filter` 的元素就可能掉帧。大量小卡片改成 `cg-glass--flat`（无模糊）或直接给不透明底色。

**`box-sizing`**：本套 CSS 在 `.cg-app` 下统一了 `border-box`。如果你不在 `.cg-app` 里，记得自己加上。

**表头被玻璃遮住**：`sticky` 表头需要 `z-index` 和不透明背景。`workbench.css` 里已经写了 `background: #111314`。

**深色下的图片**：卫星图、实景照要压一层 60–70% 黑色蒙层，否则玻璃上的文字读不清。

**滚动条**：`workbench.css` 里定义了细滚动条样式，只在 WebKit 生效。Firefox 用 `scrollbar-width: thin`。

## 验收标准

改完后逐项检查：

- [ ] 在 1440×900 下没有横向溢出（`document.body.scrollWidth <= window.innerWidth`）
- [ ] 在 1366×768 下宽表能横向滚动，表头不跑位
- [ ] 所有数字右对齐且换行时不跳位
- [ ] 所有状态标签颜色语义正确（成功绿、失败红、警告橙、中性灰）
- [ ] 玻璃面板在深色背景上能看出边缘，不是一块死灰
- [ ] 鼠标悬停表格行有轻微高亮，不刺眼
- [ ] 没有纯黑 `#000` 出现
- [ ] 没有彩色大面积填充（除了状态小标签）
- [ ] 长编号（订单号、流水号）可以选中复制
- [ ] 键盘 Tab 能走完所有可交互元素，焦点样式可见

## 如果只能改一部分

时间紧的话，按这个优先级：

1. **令牌 + 外壳 + 面板 + 表格**（占视觉感知的 80%）
2. **状态标签 + 按钮**
3. **图表配色**
4. **玻璃浮层**（锦上添花，最后做）

即使只做第 1 项，页面也会明显「变高级」。

## 出问题怎么办

1. 先跑参考实现 `.ref-ui/workbench/index.html`，确认是参考本身的问题还是你的改造问题
2. 对比 `workbench/src/workbench.css` 里对应区块，逐条比对
3. 用浏览器 DevTools 检查 `backdrop-filter` 是否被覆盖、`z-index` 是否打架
4. 如果视觉跑偏了，回到上面「视觉规则」逐条核对——通常是多了彩色或字重太重

## 完成后

给我一份简短说明：

- 改了哪些文件
- 用了哪条路线（A/B/C）
- 有没有跳过的页面或组件，为什么
- 截图对比（改前/改后各一张，1440×900）
````

---

## 一句话版本

如果只想给个最简单的指令：

> 克隆 https://github.com/Star1ver-an/data-platform-ui-preview，跑起来看 `workbench/index.html`。然后把 `cinema-glass/tokens/tokens.css`、`cinema-glass/css/cinema-glass.css`、`workbench/src/workbench.css` 三个文件引进项目，把页面 class 换成 `wb-*` 与 `cg-*`。先改外壳和面板，别一次全改。