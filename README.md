# 数据平台 UI 预览 · Cinema Glass

场站数据交换平台的深色玻璃质感 UI。用于在测试环境快速验证新设计。

包含两层：

- **`cinema-glass/`** — 通用组件层（设计令牌 + 玻璃组件 + 行为脚本），零依赖
- **`workbench/`** — 完整工作台预览，11 个主菜单 + 4 个补充页面，含 19 张效果图

---

## 快速查看

```bash
# 在本仓库根目录
python -m http.server 8899 --bind 127.0.0.1
```

打开 http://127.0.0.1:8899/workbench/index.html

预览按 **1440×900** 设计，`1366×768` 与 `1920×1080` 已验证不溢出。

效果图直接在 [`workbench/shots/`](workbench/shots/) 里，无需运行即可查看。

---

## 仓库结构

```
.
├── cinema-glass/             通用组件层
│   ├── tokens/tokens.css     设计令牌（颜色/玻璃/字阶/间距/动效）
│   ├── css/cinema-glass.css  组件样式（18 组）
│   ├── js/cinema-glass.js    行为脚本（CG.init / 图表 / 计数 / 药丸）
│   └── README.md             组件 API 与设计规则
│
└── workbench/                工作台预览
    ├── index.html            入口（hash 路由单页）
    ├── src/
    │   ├── workbench.css     外壳样式（叠在组件层之上）
    │   ├── data.js           演示数据
    │   ├── ui.js             渲染原语
    │   ├── app.js            路由 / 抽屉 / 确认框
    │   └── pages/            6 个页面模块
    ├── shots/                19 张效果图（1440×900）
    └── README.md             页面清单与数据口径
```

---

## 页面覆盖

| # | 页面 | 路由 |
|---|---|---|
| 01 | 数据总览 | `#overview` |
| 02 | 平台接入 | `#onboarding` |
| 03 | 站点档案 | `#catalog` |
| 04 | 订单详情 | `#reports` |
| 05 | 智慧光储充数据提供 | `#operations-provision` |
| 06 | 接口联调 | `#sandbox` |
| 07 | 报文工作台 | `#editor` |
| 08 | 异常处理 | `#inbox` |
| 09 | 同步状态 | `#schedule` |
| 10 | 操作记录 | `#activity` |
| 11 | 系统设置 | `#settings` |
| — | 连接总览 | `#overview/connections` |
| — | 接入准备 | `#onboarding/prepare` |
| — | 独立登录页 | `#login` |
| — | 共用状态验证 | `#states` |

设计规范、数据口径、状态词表见 [workbench/README.md](workbench/README.md)。

---

## 设计要点

**表面**：不用纯黑，最深 `#08090A`。往上带一点冷调的深灰阶。

**玻璃**：半透明白 + 模糊 + 内高光边，三档强度（2%/8px、5.5%/24px、11%/40px）。缺了内高光边就不是玻璃，是灰塑料。

**字重**：数值只用 100–300，颜色只用白与灰。唯一的彩色是状态色（绿/红/橙），且只出现在标签、小点、单根柱子上。

**数字**：必须 `tabular-nums`，否则实时刷新会跳位。

**装饰**：占比 < 5%。网格线、刻度、流光都调到「几乎看不见」。

**动效**：统一 `cubic-bezier(0.16,1,0.3,1)`，320–1200ms，禁止弹跳。

完整规则见 [cinema-glass/README.md](cinema-glass/README.md)。

---

## 怎么用到测试环境

有两条路，按你的项目情况选：

### 路线 A：整体替换（最快看效果）

适合测试环境就是这套 11 个页面的结构。

1. 把 `cinema-glass/` 整个拷到项目的静态资源目录
2. 在两个 HTML 里引 CSS 和 JS：
   ```html
   <link rel="stylesheet" href="/cinema-glass/tokens/tokens.css" />
   <link rel="stylesheet" href="/cinema-glass/css/cinema-glass.css" />
   <script src="/cinema-glass/js/cinema-glass.js"></script>
   ```
3. 按 `workbench/src/pages/*.js` 的结构改写页面，或直接把 `workbench/` 当静态页挂上去

### 路线 B：只换皮（保留现有逻辑）

适合已有 React/Vue 项目，只想改视觉。

- 只拷 `cinema-glass/tokens/tokens.css` 和 `cinema-glass/css/cinema-glass.css`
- 把现有组件的类名对应到 `cg-*` 与 `wb-*`，或反过来把令牌套到你现有组件上
- `cinema-glass/js/cinema-glass.js` 只在需要图表/数字滚动/药丸交互时引入

`workbench/src/workbench.css` 里定义了后台密度（表格、表单、Tabs、抽屉、分页等），React 项目可以直接复用类名。

---

## 已知说明

- 演示数据全部本地模拟，不连接真实上游
- 卫星/地理底图用 CSS 渐变模拟，站点坐标为示意值
- 图表是手写 SVG，适合仪表盘微型图；需要缩放/tooltip/多轴时换成 ECharts，颜色按令牌配

---

## License

MIT
