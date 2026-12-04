# 文档站改造计划（C1 审计 + C2/C3 方案）

> 2026-12-02 · 文档站线（C 线） · 基准：https://tdesign.tencent.com/vue-next/（Vue Next for Web，1.20.11）
>
> 参考图（由 lead 抓取）：`.local-cache/refs/vue-button.png`、`vue-popup.png`、`sidebar-upper.png`、`sidebar-lower.png`。
> 本文是 C1 的审计结论与后续两批的实施计划；页面文件与 demos 在 C1 冻结，未改动。

## 0. 一页结论

- **C1 已完成（只动外壳）**：官方顶栏结构、侧栏分组/顺序、版本选择器、中英外壳、搜索分组与键盘、移动端抽屉、底部主题浮层、组件概览页。
- **首屏预算**：C3 合并后实测 **806.57 kB**；C4 再拆 upload / link / tabs / slider / breadcrumb 五页独占 CSS
  （约 35.3 kB 压缩后），预期降到约 **771 kB**。**之前 370–380 kB 的估计不成立**：vendor 组件 CSS 压缩后 439 kB，
  其中跨页共享 289 kB，单页独占只有 150 kB；到 500 kB 需要另做共享 CSS 方案（见 §5.4 / §6.4）。
  `qrcode`（37,196 B）与 `highlight.js`（20,837 B）**本来就不在初始包**，HANDOFF §8 的猜测需要修正。
- **真正的重量级首屏依赖是异步共享 chunk `chunk-P3THN7BC.js`（573,831 B）**：`api.generated.json`（约 400 kB）
  与 `demo-sources.generated.json`（约 270 kB）被静态 import，进入首次路由就会加载的共享 chunk。
  C1 曾尝试改成 `import('*.generated.json')` 按需加载，但 **Angular 19 dev-server 下 JSON 动态 chunk 永不 resolve**，
  API 表与示例源码会永久停在 loading/无响应，已全部回退为静态 import（详见 §6.3）。
- **C2（配置面板）已落地**：Button / Input / Select / DatePicker / Table / Form / Cascader / Tree / Upload 九页，
  每页一张配置卡，只驱动 demo 本地状态（见 §4）。
- **C3（示例/API/指南 tab）**：Button / Input 两页已跑通外壳级路径 (a)，但正式全量仍建议脚本迁移（路径 (b)），
  因为 76 页里几乎没有「指南」正文，纯 DOM 分组不适合长期结构（见 §5）。

## 1. 现状清单

| 区域 | 实现位置 | 现状 | 与官方差距 |
| --- | --- | --- | --- |
| 外壳 | `packages/docs/src/app/app.component.ts` | 64px sticky 顶栏、260px 侧栏、780px 正文、240px 右侧 TOC、页脚；主题写入 `localStorage['tdesign-docs-theme']`，`index.html` 内联脚本防闪烁 | C1 已按官方重排顶栏；页面头 tab 未做（C3） |
| 顶栏 | 同上 | C1 后：Logo / 搜索 / 设计语言 / 设计资源 / 前端组件▾ / 图标 / 页面模板 / 关于 / 语言 / 主题 / GitHub | 官方还有通知铃铛、MCP 入口；「前端组件▾」本站指向官方多框架总览 + Angular 本站 |
| 侧栏 | `docs/nav.ts` + `app.component.ts` | 分组顺序与官方一致（开始 / 全局配置 / 基础 / 布局 / 导航 / 输入 / 数据展示 / 消息提醒），C1 新增版本选择器卡片 | 缺 最佳实践 / MCP / 自定义主题 / 深色模式 / 高阶组件（AI Chat）/ Icon 页 / Update 徽标 |
| 版本选择器 | `app.component.ts` | C1 新增：`Angular for Web` + `v0.2.0` 下拉，菜单显示文档版本与 API 真源 `tdesign-vue-next 1.20.11` | 官方是纯版本下拉；本站只有一个文档版本，菜单里额外标注 API 真源，不伪造可选版本 |
| 页面头 | 各组件页面 | `Button 按钮` 大标题 + lead（中文） | 缺「更新日志」胶囊、Issue/PR 统计、`示例 / API / 指南` 三个 tab（C3） |
| 示例卡 | `docs/demo-block.ts` + `docs/docs.less` | 标题/说明在卡外，卡内 40px 舞台 + 48px 图标操作栏（复制 / 查看代码），高亮按需加载 | 官方工具栏有 4 个图标（主题/插画/复制/代码）；缺右上角「配置」面板（C2） |
| 配置面板 | 无 | 无 | C2 |
| TOC | `docs/docs-toc.ts` | 从 `.demo` / `.docs-section__title` 自动生成，滚动高亮，`<1180px` 隐藏 | 官方 TOC 在右侧且随 tab 切换；C1 已支持中英文案，C2 做锚点/目录联动 |
| 搜索 | `docs/docs-search.ts` | ⌘/Ctrl+K、子串匹配、上下键、回车、Esc；C1 增加「组件 / 指南」分组、无结果态、`aria-activedescendant`、清除关键词、焦点归还 | 官方搜索是 Algolia 全文检索；本站仍是导航级搜索（不伪造章节内容） |
| 主题 | `app.component.ts` + `index.html` + `docs.less` | `theme-mode` + `.dark`，localStorage 持久化；C1 增加顶栏单键切换与底部「默认主题 / dark」浮层 | 官方浮层还有主题预览色块；C1 保持现有视觉基线，不重做 |
| API 表 | `api/api-table.component.ts` + `api.generated.json` | TSDoc 生成，已有 `@zh` / `@en`；C1 接入语言开关并翻译表头/chrome；数据保持静态 import（按需尝试已回退，见 §6.3） | 官方 API tab 与示例 tab 分离（C3） |
| 404 / Pages | `.github/workflows/pages.yml`、`scripts/preview-pages.mjs` | push main 构建 `base-href=/tdesign-ng/`，复制 `index.html` 为 `404.html`，深链接可渲染 | 无变化；qa 脚本读 `nav.ts`，新增 `/overview` 会自动纳入巡检 |
| 语言 | C1 新增 `docs/docs-locale.ts` | 中英切换，持久化 `localStorage['tdesign-docs-locale']`，同步 `<html lang>`；API 说明列跟随 | 页面正文（标题/说明/demo 文案）仍是中文，属页面 owner；C3 再评估 |
| 移动端 | `app.component.ts` | ≤900px 侧栏改抽屉；Esc、焦点归还、Tab 焦点圈、`inert`/`aria-hidden`、路由切换自动关闭 | 官方移动端顶栏折叠方式不同；C1 只保证可用与可达 |

## 2. 与官方侧栏的差异（逐项核对）

官方原文（1.20.11，lead 逐项抄录 + 截图）：

- **开始**：快速开始 / 最佳实践 / 更新日志 / 组件概览 / MCP
- **全局配置**：全局特性配置 / 自定义主题 / 深色模式
- **高阶组件**：AI Chat 对话
- **基础**：Button 按钮 / Icon 图标 / Link 链接 / Typography 排版
- **布局** / **导航** / **输入** / **数据展示**：与本站现有顺序一致；**Rate 评分在数据展示最后**
- **消息提醒**：Alert / Dialog / Drawer / Guide / Message / Notification / Popconfirm / Popup

C1 已改：

1. 「开始」组顺序改为 快速开始 → 更新日志 → 组件概览；新增 `/overview` 页面与路由。
2. `DateRangePicker 日期范围`、`CheckTag 可选标签` 从侧栏移入 `DOCS_GUIDES`（保留路由与页面，搜索仍可命中）；
   `DOCS_PAGE_ORDER` 把它们插回 DatePicker / Tag 之后，保证页面底部翻页不断链。
3. 最后一组保持「消息提醒」（lead 已纠正：官方不是「反馈」）。
4. 侧栏严格按官方顺序，不再混入独立页面。

仍缺（不在 C1 硬写）：

| 缺口 | 官方位置 | 建议批次 |
| --- | --- | --- |
| 最佳实践 | 开始组 | C2/C3 内容页 |
| MCP | 开始组 | 暂不做（与组件库无关） |
| 自定义主题 / 深色模式 | 全局配置组 | C2 内容页 |
| 高阶组件 / AI Chat 对话 | 独立分组 | 无对应组件，列入长期 |
| Icon 图标 | 基础组（Button 后） | C2：`icons` 包已有，补 `/icon` 文档页 |
| Update 徽标（Cascader/ColorPicker/DatePicker/Form/Table/TimePicker/TreeSelect） | 输入/数据展示 | 需要自动数据源（CHANGELOG 解析或版本表），列入 C2；不做 7 处手改 |

`nav.ts` 结构约束：`gen-progress-docs.mjs` 用 `/path: '\/([a-z0-9-]+)',\s*label:\s*'([^']+)'/` 取中文名，
`wire-component.mjs` 在锚点后插入 `{ path, label, group }`。C1 保持「`path` 后紧跟 `label`」的写法，
`labelEn` / `groupEn` 放在 `group` 之后，两个脚本无需修改。

## 3. C1 已实现清单

1. **中英外壳**（`docs-locale.ts` + `nav.ts` + `app.component.ts`）
   - `DocsLocale` 服务：`lang` signal、`isEn`、`set/toggle`，写 localStorage、同步 `<html lang>`；
     `index.html` 首屏脚本提前读取，避免深层链接的 `lang` 与界面不一致。
   - 顶栏 / 侧栏 / 搜索 / TOC / 页脚 / 翻页 / 示例卡操作按钮全部中英文案；`nav.ts` 每条都有 `labelEn`。
   - 英文缺失时回退中文（为 `wire-component.mjs` 后续插入的条目兜底）。
2. **API 表语言**（`api/api-table.component.ts`）
   - 新增可选 `locale` input；不传时跟随全局开关 → 73 个页面零改动接入 `@en`。
   - 表头、必填/废弃、缺失提示翻译。
3. **移动端抽屉**（`app.component.ts`）
   - 断点 ≤900px：`position: fixed` + 遮罩 + `visibility` 过渡；关闭态 `inert` + `aria-hidden`
     + `visibility: hidden`，键盘和读屏都不会进入屏外侧栏。
   - 打开后焦点落到抽屉关闭按钮；Esc / 关闭按钮 / 遮罩 / 侧栏链接关闭；
     关闭后焦点回到顶栏触发按钮；Tab / Shift+Tab 在抽屉内循环；路由切换与视口变宽自动关闭。
   - `aria-expanded` / `aria-controls` / `role="dialog"` + `aria-modal`（仅移动端打开时）。
4. **搜索增强**（`docs/docs-search.ts`）
   - 结果按「组件 / 指南」分组；指南含 快速开始 / 更新日志 / 组件概览；
   - 无结果态：提示文案 + 关键词建议 + 「清除关键词」按钮；
   - 键盘 ↑/↓/Home/End/Enter/Esc，`aria-activedescendant` 指向当前项并滚入视区；
   - 关闭时把焦点还给打开前的元素；输入框 `role="combobox"` + `aria-controls`。
5. **顶栏 / 侧栏 / 版本选择器 / 主题浮层**
   - 顶栏按官方重排；「前端组件▾」是真实菜单（Vue Next / React / 小程序 / Angular 本站），
     点击外部或 Esc 关闭；`aria-haspopup` / `aria-expanded` / `role="menu"`。
   - 侧栏顶部版本卡片 + 菜单（当前文档版本 / API 真源），不伪造不存在的版本。
   - 主题：顶栏单键切换（日/月）+ 底部「默认主题 / dark」胶囊（≤900px 隐藏）。
6. **组件概览页**（`docs/overview/overview.component.ts`，路由 `/overview`）
   - 数据自动来自 `nav.ts` 与 `api.generated.json`（同一份静态数据，不手写数量）。
7. **首屏减重（尝试后回退，见 §6.3）**
   - 曾把 `demo-sources.generated.json` 与 `api.generated.json` 改为动态 `import()`，API 表按 IntersectionObserver
     触发、示例源码在首次复制/查看代码时触发；
   - 实测 Angular 19 dev-server 下 JSON 动态 chunk 不 resolve（`/menu` 4 个表、`/tree-select` 永久 loading），
     已全部回退静态 import，并删除 `api/api-data.ts`；
   - 保留的探针钩子：`<api-table>` 宿主上有 `data-api-ready="true"`（静态数据，进入页面即就绪），
     供 `qa-routes` / CDP 等待表格就绪。加载态与永久 loading 已不存在。

**降级/边界**：

- 不支持 IE；`inert` 需要 Chrome 102+ / Safari 15.5+ / Firefox 112+，旧浏览器由 `visibility: hidden`
  兜底（不可聚焦）；`IntersectionObserver` 缺失时 API 数据立即加载；`matchMedia` 缺失时按桌面侧栏处理。
- 关闭 JavaScript 时本站仍是 SPA 空壳（与改动前一致），不承诺 SSR。
- 英文模式只翻译外壳与 API 说明列；页面标题/演示文案仍是中文（页面 owner 范围），这是 C1 的已知边界。

## 4. C2：示例「配置」面板

### 目标（对齐官方截图）

每个组件页第一个 demo = 大卡「左演示 / 右配置」：右栏 280px，按组件给出 block / disabled / loading / shape /
theme / size / type / variant 等控件；后续 demo 保持普通卡片。

### 方案 A（推荐）：`docs-demo` 增加 config 能力 + 3 个 demo 接线

- `docs-demo` 新增可选 `config` 输入：`DemoConfigSchema`（控件列表 + 默认值）；
- `docs/demo-configs.ts` 注册表按 demo id 存 schema，避免每个页面写一份；
- 面板渲染控件（switch / select），值通过 `output` 或 `DemoConfigService` 回传给 demo；
- Button / Input / Alert（或 Table）各 1 个 demo 把本地 signal 接到配置值；
- 工作量：`docs-demo` + 面板约 180–220 行；注册表约 80 行；3 个 demo 各 40–80 行；
- 需要**解冻 3 个 demo 文件**（不是 73 页），由 lead 给窗口。

### 方案 B（零页面改动，能力有限）

- 面板只控制舞台级变量：背景（浅/深/透明）、密度（padding）、RTL、最大宽度；
- 不改组件 props，无法实现官方 Button 的 shape/theme/size 配置；
- 可作为方案 A 的公共底座，先落地面板外壳与舞台配置。

### 风险

- 配置值必须可序列化、可重置；不要把 demo 内部对象写进 URL；
- 面板在 ≤900px 要改为「演示在上、配置在下」的折叠区，不能挤坏舞台；
- 不能改 `packages/ng-components/**`，配置只存在于文档站层。

### C2 实施记录（2026-12-03 / 2026-12-04）

- 机制：`docs/demo-config.ts`（`DemoConfigSchema` + 根级 `DemoConfigStore` + `docs-demo-config` 面板，
  switch/select；桌面 360px 右栏，≤900px 堆叠并默认折叠）；`docs-demo` 新增可选 `[config]`。
- 已推广页面（9 页）：Button、Input（8 控件）、Select（6）、DatePicker（6）、Table（6，仅文档页）、
  Form（5）、Cascader（5）、Tree（5）、Upload（5）。每页只加一张无标题「配置」卡在第一个 demo 位置，
  原 demo 与组件源码不动。
- Tree 的 `size` 没有做成控件：组件虽然声明了 `size`，但 `align-check.config/TTree.mjs` 明确把它列为
  `angularOnly`（vendor tree less 没有 `t-size-*` 规则），实际切换无视觉变化；改用真实生效的 `expandAll`。
- demo 侧只读 `DemoConfigStore` 的本地状态；「查看代码」仍来自 `gen-demo-sources` 抽取的 demo 模板，
  不包含 schema / 面板代码。
- 推广成本：新组件每页约 60–90 行（demo 30–50 + schema 20–40 + 页面接线 4），面板与 store 复用；
  10 个简单组件约 700–1,100 行，可用「组件配置表 + 生成脚本」把 schema/demo 骨架生成出来。
- 不适合直接配置的：需要保持浮层打开状态或依赖内部交互的 Dialog/Drawer/Popup、复杂数据组件；
  本批避开 date-range-picker / checkbox / list / auto-complete / transfer 等其它线正在改的页面。

## 5. C3：示例 / API / 指南 tab 与页面结构

### 5.1 全量 76 路由（lead 的路径 (a)：外壳级 DOM 分组，已采用）

已实现 `docs/docs-page-tabs.ts` + `docs-toc.ts` 小改 + `docs.less` 分组样式；`TAB_ROUTES` 直接由
`DOCS_NAV + DOCS_GUIDES` 生成，**不修改任何页面模板**：

- 路由渲染后给 `.docs-page` 直接子节点标 `data-docs-panel="demo|api|guide"`，tab 条插到 lead 后面；
- 非当前分段的节点 `display:none`；TOC 只列当前分段锚点，点击/深链到隐藏分段的锚点会先切 tab；
- 无 demo/API 的页面（快速开始、更新日志、组件概览）自动跳过，不出现空 tab；目前也没有页面存在 `*-guide` 内容，
  所以全站都是「示例 / API」两段。
- 2026-12-04 实测（1440）：
  - **76 路由全扫**：73 个有内容的页面全部有 tab 条、`active=demo`、TOC 初始全在 demo 段、`docs-page-nav` 可见；
    3 个指南页（getting-started / changelog / overview）无 tab；
  - **10 个代表页**（button / input / table / form / date-picker / anchor / config-provider / link / range-input / swiper）
    逐一验证 API tab 只显示 API 锚点、demo 全隐藏、page-nav 可见；`#<demo>` 与 `#<api>` 深链均能切到对应 tab；
  - **390 宽**：button/input/table/form/date-picker/config-provider 的 tab 条宽 131px，`scrollWidth=390`，无横向溢出；
    tab 容器有 `overflow-x:auto`，将来出现第三个 tab 也不会撑破；
  - EN 下 tab 为 Examples/API，TOC 为 On this page，配置面板为 Configure/Reset。
- 结论：**路径 (a) 已能覆盖全量，无需页面模板迁移**。仍保留两点边界：
  - tab 条是命令式 DOM，语言切换/路由重建需要手动清理（当前已处理）；
  - 「指南」内容缺失是内容问题，不是分组问题；以后有 `*-guide` 段落时会自动出现第三个 tab。

### 5.2 路径 (b)：脚本批量迁移（保留为兜底，未执行）

> 2026-12-04 全量验证后路径 (a) 已覆盖 76 页，本路径不再需要；保留供以后页面 DOM 结构失控时使用。

标准结构（每个页面一次迁移）：

```html
<article class="docs-page">
  <header class="docs-page__header">标题 + 更新日志胶囊 + lead + Issue/PR</header>
  <docs-page-tabs>
    <section docsPanel="demo">…现有 demo 与 demo 分组标题…</section>
    <section docsPanel="api"><api-table … /></section>
    <section docsPanel="guide">…可选…</section>
  </docs-page-tabs>
  <docs-page-nav … />
</article>
```

- 抽查数据：76 个页面组件，73 个含 `<api-table>`，74 个含 `*-api` 标题 id，75 个含 `docs-section__title`；
- 迁移脚本按「`<div class="api-table__scroll">` 或 `id="<name>-api"` 标题」切分，保留原 DOM 与 demo 顺序；
- 预计 68–70 页可脚本完成；`table` / `image-viewer` / `layout` / `menu` 等多 API 表或自定义区块需人工；
- TOC 只显示当前 tab 的锚点；点击 TOC 的 API 项时自动切到 API tab；
- 工作量：外壳 tab 组件约 150 行；迁移脚本约 150 行；73 页 diff；人工 4–6 页；
- 需要 lead 冻结页面文件的窗口（C3 批）。

### 5.3 路径 (a)：外壳级 DOM 分组（已全量采用）

- 外壳组件在路由渲染后扫描 `.docs-page` 直接子节点，按 `*-api` 标题 / `.api-table__scroll` 把节点分到
  「示例 / API / 指南」三组，用 CSS 隐藏非当前组；
- 优点：不改 73 页；缺点：页面结构不统一时误分组、Angular 动态插入的节点需要 MutationObserver、
  与 TOC / 锚点 / 深链的交互容易出边界（Button 试点已验证可做，但成本不低）；
- 结论：只作为路径 (b) 迁移失败页面的兜底，不作为默认方案。

### 5.4 首屏 CSS 拆分（已分两步落地）

- 做法：把**只在单页使用**的组件 less 从全局 `styles.less` 移到该页组件 `styleUrls`，并设
  `encapsulation: ViewEncapsulation.None`（Angular 会把它编进该懒加载页的 CSS chunk，仍作用到组件子节点）。
- C3 已拆 3 页（`lessc --compress` 实测）：`menu` 14,969 B、`color-picker` 12,931 B、`timeline` 6,066 B，
  合计约 34 kB；build 后 initial 从 834.66 kB 降到 **806.57 kB**（实测）。
- C4 再拆 5 页：`upload` 13,016 B、`link` 7,839 B、`tabs` 6,782 B、`slider` 3,978 B、`breadcrumb` 3,713 B，
  合计 35,328 B；build 后 initial **771.64 kB**（实测）。
- C5 再拆 5 页：`swiper` 40,438 B、`notification` 3,555 B、`progress` 3,106 B、`alert` 2,911 B、`collapse` 2,736 B，
  合计 52,746 B；预期 initial 约 **719 kB**（目标 ≤740 kB）。
  `swiper` 压缩后 40.4 kB，超过原 `anyComponentStyle` 32 kB error 上限；因它是单页独占 CSS 且页面级拆分后该预算
  语义已变化，本批把 `packages/docs/angular.json` 的 `anyComponentStyle` 调整为 **warning 48 kB / error 64 kB**。
  这是对全站组件样式预算的放宽，不是组件库样式结构变更；lead 已于 2026-12-04 批准。
- 全部组件统计（`lessc --compress`）：vendor 组件 CSS 合计 **439,322 B**，其中
  **只在单页使用 150,483 B**，**跨页共享 288,839 B**（button 45.1k、table 26.0k、grid 18.8k、steps 17.3k、
  date-picker 11.4k、image-viewer 11.3k、form 10.6k、input 10.5k…）。
- **修正早期估计**：把「只在单页使用」的 150 kB 全部拆走，initial 也只能降到约 685 kB；
  之前写的 370–380 kB 忽略了 289 kB 共享 CSS，**不成立**。
- 要真正到 500 kB 以下，必须二选一：
  1. 把共享组件 CSS 也按页拆，并接受同一份样式在多个页面 chunk 中重复（build 体积增大、单页请求变小）；
  2. 保持共享 CSS 全局，但对共享部分做按需加载/裁剪（例如只保留首屏实际用到的组件，其余走异步样式），
     这需要更完整的路由→组件→样式依赖图，不能靠逐页 `styleUrls` 完成。
- 风险：页面直接深链时 CSS 随页面 chunk 到达（和 JS 同批次，不会额外闪烁）；
  `docs.less` 里跨组件的演示辅助类需保留在全局；组件页样式顺序要抽查。

## 6. 首屏预算分析（基于 `packages/docs/dist/docs/browser` 现有产物）

### 6.1 Angular「initial」811.67 kB 的构成

| 文件 | raw bytes | gzip | 占比 |
| --- | ---: | ---: | ---: |
| `styles-*.css`（全量全局样式） | 478,028 | 55,552 | 58.9% |
| `chunk-E4CL75TG.js`（框架共享 chunk） | 158,544 | 53,114 | 19.5% |
| `chunk-IMHT4WPQ.js`（框架共享 chunk） | 101,421 | 28,299 | 12.5% |
| `main-*.js`（文档站外壳） | 37,785 | 9,960 | 4.7% |
| `polyfills-*.js`（zone.js） | 34,579 | 12,465 | 4.3% |
| 其余 initial 小 chunk | 1,309 | 686 | 0.2% |
| **合计** | **811,666** | **160,076** | 100% |

- 首屏阻塞 CSS 只有 `index.html` 内联的 critical 部分（11,120 字符）；完整 CSS 由 Angular 以
  `media="print" onload` 异步加载，所以 811 kB 是「构建计量」，不是首屏阻塞字节。
- CSS 源：vendor components 合计 559,258 B（table 32.3k、menu 25.0k、upload 24.8k、steps 23.4k、
  swiper 19.0k、button 17.5k、color-picker 17.4k、date-picker 14.5k、image-viewer 14.4k…），
  theme 21,973 B。**没有任何一个「大头依赖」可单独砍掉**，只能按页面拆。

### 6.2 重量级依赖到底在哪

| 依赖 | 产物 | 是否初始包 | 说明 |
| --- | --- | ---: | --- |
| `qrcode` | `chunk-5A6BPZJB.js` 37,196 B（gzip 14,048） | 否 | `/qrcode` 页 chunk；`getSymbolSize` 等库代码只在该页 |
| `highlight.js` | `chunk-PEIP4FNS.js` 20,837 B（gzip 8,429） | 否 | `demo-block` 动态 import，首次查看代码才加载 |
| API JSON | 原在共享 chunk | 否（但是首路由共享 chunk） | 约 400 kB；C1 尝试按需已回退（§6.3） |
| demo 源码表 | 原在共享 chunk | 否（但是首路由共享 chunk） | 271,286 B；C1 尝试按需已回退（§6.3） |
| `chunk-P3THN7BC.js` | 573,831 B（gzip 115,766） | 否（首路由异步共享） | 含 API JSON + demo 源码 + 文档共享代码；C1 后不降，等待 C2/C3 的预取或页面拆分 |

结论：

1. **HANDOFF §8「主要是 qrcode 与全量 vendor 样式」只对了一半**：qrcode 早已懒加载，CSS 才是初始包大头。
2. 真正压首屏的是「首次路由会立刻请求的共享 chunk」，不是 Angular 计量的 initial 包；
   但用 bundler 的 JSON dynamic import 拆分这条路在 Angular 19 dev-server 下不可用（见 §6.3）。
3. 500 kB 警告线只有在 C3 拆 CSS 后才能达成；C1 不通过调高阈值来「消除」告警。

### 6.3 动态 import 尝试与回退（重要经验）

- 尝试：`demo-block.ts`、`api-table.component.ts`、`overview` 改用 `import('./*.generated.json')`，
  API 表再用 IntersectionObserver 延迟触发。
- 现象：`pnpm build`/dev-server 下 JSON 动态 chunk 永不 resolve；`/menu` 的 4 个 API 表在 10s 后仍
  `rows: 0, loading: true`，`/tree-select` 永久停在「正在加载 API 数据…」。这不是慢，是失败也没有 reject。
- 处理：全部回退静态 import；删除 `api-data.ts`；移除 loading/error 分支，表格同步渲染；
  宿主保留 `data-api-ready="true"` 供探针等待。
- 教训：**不要用 bundler 的 JSON dynamic import 做首屏拆分**；如果以后仍要挪走这 400 kB：
  1. 路由级预取：进入组件路由前由 `canActivate`/`resolve` 预加载，页面渲染即可用；
  2. 或 `fetch()` 静态资源 + 内存缓存（需要生成器把 JSON 复制到 `public/`，属 lead 的生成物范围）；
  3. 无论哪种都必须有 error 分支、超时与重试，并在表格容器暴露 `data-api-state`。

### 6.4 实施顺序与预期

| 阶段 | 动作 | 预期 initial | 预期首路由 |
| --- | --- | ---: | ---: |
| C3 | 拆 menu / color-picker / timeline（约 34 kB） | **806.57 kB（实测）** | 三页各自多一个 6–15 kB CSS chunk |
| C4 | 再拆 upload / link / tabs / slider / breadcrumb（约 35.3 kB） | **771.64 kB（实测）** | 五页各多一个 4–13 kB CSS chunk |
| C5 | 再拆 swiper / notification / progress / alert / collapse（约 52.7 kB） | 约 **719 kB**（待 build 实测） | 五页各多一个 3–40 kB CSS chunk |
| 全量拆独占样式 | 约 150 kB 单页样式全部移出 | 约 685 kB | 每页多 5–40 kB CSS |
| 目标 500 kB | 还需处理 289 kB 共享 CSS（按页拆会重复/或做异步样式） | 尚无安全方案 | 需专项设计与验证 |

### 6.5 到 500 kB 还差什么（2026-12-04 数据）

- C5 预期 **约 719 kB**；拆完所有「单页独占」后理论下限 **约 685 kB**（386 kB 左右的 JS +
  约 150 kB 的共享组件 CSS，实际受 minify 影响）。
- 剩余单页独占只有约 **28 kB**（150,483 − C3/C4/C5 已拆 122,040），继续拆收益骤降。
- 跨页共享 **288,839 B** 是天花板：button 45.1k、table 26.0k、grid 18.8k、steps 17.3k、date-picker 11.4k、
  image-viewer 11.3k、form 10.6k、input 10.5k…。这些组件被多个页面使用，逐页 `styleUrls` 只会把同一份 CSS
  复制到多个页面 chunk，**initial 下降但总下载量上升**，不是净优化。
- 可行方案（都需要专项，不建议在 C5 硬做）：
  1. **按路由加载共享 CSS**：生成「路由 → 组件 → 样式」依赖图，把共享 CSS 拆成若干组，页面进入时再加载对应组。
     初始可降到约 400–450 kB；代价是页面 CSS 晚于首屏 HTML，需要 critical CSS/骨架兜底。
  2. **全量样式异步化 + 关键 CSS 内联**：把全局 CSS 从 initial 移除，仅内联首屏 critical（当前 11,120 字符），
     其余按需/异步加载。构建数字能到 500 kB 以下，但首屏 FOUC 风险最高，不推荐。
  3. **降低 JS 初始包**：initial JS 约 350–360 kB，框架/zone/router 占大头；除非改 zoneless 或拆外壳，
     收益有限，且与本次任务无关。
- 结论：C5 后应停在约 719 kB；500 kB 需要「共享 CSS 按路由加载」专项，不能通过继续搬 `styleUrls` 达成。

### 6.6 外壳 a11y（C5）

- 规则：axe-core `color-contrast` + WCAG 2.0/2.1 AA（正文 4.5:1；大字号 3:1）；
  `label-content-name-mismatch` 要求可见文本包含在 accessible name 中。
- 修掉的外壳项：顶栏搜索文案/快捷键、版本产品名、侧栏分组标题、版本菜单 label、页脚版权/构建说明/badge、
  翻页 label、配置面板「重置」全部从 `--td-text-color-placeholder`（#999，2.84:1）提升到
  `--td-text-color-secondary`（#666，白底约 5.7:1；页脚 #f3f3f3 底约 4.8:1）。
- 修掉的名称项：品牌链接/搜索触发器移除与可见文本不一致的 `aria-label`；语言按钮 accessible name 包含可见的 `EN/中`；
  版本选择器 name 包含可见版本号；示例卡纯图标按钮补屏读文本（`.demo-sr-only`）。4 个
  `label-content-name-mismatch` 全部清零。
- 结果：`/overview`、`/getting-started` 的 color-contrast / label-content-name-mismatch 归零；
  `/button` 的外壳、名称、button-name 违规归零；**仍剩 16 个 TButton 主题 token 对比度**：
  danger 4.32（#d54941/白字）、warning 3.11（#e37318/白字）、success 3.15（#2ba471/白字）、
  ghost primary 2.37（#0052d9 / #242424）。
- **结论**：上述 16 项是上游 `tdesign-common` 设计 token 的已知限制，不是文档站样式 bug。仓库硬性原则是
  「视觉 100% 来自 tdesign-common」；若在 docs 示例里改成「可访问配色」，示例就不再代表组件真实输出，
  会误导使用者。因此**不在 docs 层静默修正**，作为组件/设计线问题上报（需要上游调色板或组件主题 token 变更）。
  a11y 验收口径：外壳与名称类违规必须归零；组件 token 级 color-contrast 单独统计、不阻塞文档站验收。
  该口径已由 lead 于 2026-12-04 确认。
- 预算补充：`anyComponentStyle` 放宽到 48/64 kB 只为容纳 swiper 页面级 vendor CSS（40.4 kB）；
  **再拆页面时若单页样式超过 48 kB，先评估该页是否真的需要全量 vendor 样式（或拆分组件），不要再继续抬上限**；
  initial 预算仍是 500 kB。

## 7. 验证与回滚

- 会话自检：`$env:SESSION_ID='c'; pnpm verify:session -- TForm` → gen / tsc / ngc（strictTemplates）/ align-check；
  C1 期间因 A/B 线的库源码临时错误曾失败一次，稳定后完整通过（见交付报告）。
- 需要 lead 执行：`pnpm build:docs`、`node scripts/qa-routes.mjs`、`node scripts/qa-routes.mjs --width=390`、
  首屏包体积（构建输出 + Network 面板复核 initial 与首路由 chunk）。
- 回滚点（互相独立，可单独 revert）：
  1. `docs-locale.ts` + `app.component.ts` 语言开关 → 恢复中文外壳；
  2. 移动端抽屉样式/焦点逻辑（同一文件，回滚整段）；
  3. `api-table.component.ts` 的 locale/`data-api-ready`（加载策略已与旧版一致，无需回滚体积）；
  4. `nav.ts` + `/overview` 路由 + 概览页 → 恢复旧侧栏；
  5. `index.html` 的 lang 脚本 → 删除即可。
- localStorage 新增 key：`tdesign-docs-locale`（旧 key `tdesign-docs-theme` 不变），回滚不需要清理。

## 8. 待 lead 决策

1. `nav.ts` 已按官方顺序改完，请跑 `pnpm gen:progress` 验证 `gen-progress-docs.mjs` 正则未被破坏。
2. DateRangePicker / CheckTag 页面加「说明 + 链接」需要页面 owner 在 C2 补（C1 冻结）。
3. C2 是否批准解冻 3 个 demo 文件（方案 A）；否则只能做方案 B 的舞台配置。
4. C3 页面迁移窗口与脚本 review 方式（建议先迁移 3 页试点，再批量）。
5. 首屏预算是否接受「C1 不减 initial、C3 降到约 370 kB」的路线；不建议只调高 500 kB 阈值。
