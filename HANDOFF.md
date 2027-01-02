# 交接：当前状态与下一步

> 面向下一个接手这个仓库的会话 / 开发者。**工作指南、硬性原则、命令、QA 步骤、环境坑全部在
> [AGENTS.md](./AGENTS.md)**（先读它）；本文件只记「现在到哪了、下一步做什么」。
> 最后更新：2027-01-02（0.6.0 发布准备完成，待发布）。历史交接全文已归档到
> [docs/archive/handoff-history.md](./docs/archive/handoff-history.md)（过时，仅供回溯）。

## 现在到哪了

| 项 | 状态 |
| --- | --- |
| npm 最新发布 | **0.5.0**（三包 `@tdesign-ng/{styles,icons,components}`，2026-12-26 定稿、2026-12-27 记录发布；`latest=0.5.0`） |
| 发布 tag | **`v0.5.0` → `bd609f7`**（annotated）；npm `gitHead` 与之一致；`pnpm run verify:published`：3 包 12 项全过（0 warn / 0 fail / 0 skip） |
| 分支 | `main` = `6f7f6ae`（0.5.0 发布记录，Pages 线上 v0.5.0）；`dev` = 0.6.0 发布准备提交（bump 0.6.0 + CHANGELOG 定稿） |
| 下一版本 | **0.6.0 已准备、待发布（2027-01-02）**：三包 version 0.6.0（styles peer ^0.6.0）、`CHANGELOG.md` 定稿 `## [0.6.0] - 2027-01-02`；`pnpm test` 218/218、`release:preflight` / `release:check` / consumer-smoke 全矩阵 / `build:docs` 通过；npm 仍 0.5.0、`v0.6.0` tag 未打 |
| 进度（源码） | 已对齐 **1275 / 1656（77.0%）**，真实深度债 **0**（75/75 组件零债务，`TTable` 85/117），单测 **218**（16 文件），示例 **436**，文档站路由 **82**，首屏 **728.05 kB** |
| npm 凭据 | 本机 `~/.npmrc` token 仍 `E401`；0.4.0 / 0.5.0 都由用户手动 `npm publish`（顺序 styles → icons → components） |

## 待发布：0.6.0（2027-01-02 定稿）

第十二～十四轮（2026-12-27）内容：

- **Table**：可编辑 `validateTrigger: 'blur'`（失焦 / 焦点移入弹层时校验并发出 `(rowValidate)` / `(validate)`；焦点离开单元格时校验一次，通过保存退出、失败留编辑态；去重为一次校验）。
- **Checkbox**：选中 / 半选图标对齐 1.21 的 SVG（`check-1` / `remove-1`）。
- **Menu / Dropdown**：安全三角 + 300ms 同级停留的 hover 意图（`hover-intent.ts`、`dropdown-hover.ts`，10 个单测）。
- **1.21.0 bugfix**：InputNumber 大数失焦夹取（`resolveBlurClamp` + 3 单测）、Select 分组下拉重开几何定位、Transfer 翻页后搜索 / disabled、Typography `ellipsis + copyable`、Drawer/Dialog 滚动锁（`OverlayContainer` 触发 CDK overlay 样式）与 `drawerClassName` 改到 `.t-drawer__content-wrapper`、Text 复制按钮 `aria-label` 修复。
- **文档**：`/menu` 新增 `menu-collapsed-dark`「折叠菜单（深色侧边栏）」（`theme="dark"` + `collapsed` + `operations` 折叠按钮）；原折叠示例图标改用 `<t-icon>`。

## 已发布：0.5.0（官方 1.21.1 基线 + Scrollbar + Split）

2026-12-25 第十一轮完成、2026-12-26 发布准备、2026-12-27 记录发布；计划与完整研究见
[docs/archive/plans/scrollbar-baseline.md](./docs/archive/plans/scrollbar-baseline.md)。

1. **vendor 同步**：`packages/styles/vendor/tdesign-common` 同步 tdesign-common develop（74 个组件，`syncedAt` 2026-12-25）：新增 `components/scrollbar/`、`components/split/` 及入口；同时带进 button / checkbox / form / input / table / textarea / tree 的上游样式更新（Table 固定列阴影改为 shadow 实现等）。`scripts/vendor-tdesign-common.mjs` 的 `extract` 在 Windows 上改为只解压 `*/style/web/*` 与 `*/LICENSE`（上游 tar 包 docs 中文文件名会让 bsdtar 报 0/1）。
2. **基线抬升**：`scripts/align-check.mjs` 与文档站 `app.component.ts` 的 `UPSTREAM_VERSION` → `1.21.1`（文档站概述文案同步）。
3. **TScrollbar**：10 输入 + `(scroll)` + public `getValues()` / `scrollTo()` / `scrollToEdge()`；`TScrollbar.mjs` 配置；`bridge.less` 加 `t-scrollbar { display: block; }`；a11y：可滚动且未显式传 `tabindex` 时回退 `tabindex="0"`；`scrollbar-utils.ts` + 13 个 spec。
4. **TSplit / TSplitPanel**：TSplit 7 输入 + 3 事件（`(resize)` / `(resizeStart)` / `(resizeEnd)`）+ `getSizes()` / `reset()` / `setSizes()`；TSplitPanel 4 输入；`TSplit.mjs` / `TSplitPanel.mjs` 配置；`split-utils.ts` + 25 个 spec。
5. **文档站**：`/scrollbar`（8 demo）、`/split`（7 demo），nav 布局组、routes、`styles.less` 与 `index.ts` 导出均已接入。
6. 验证：`pnpm test` **205/205**；`pnpm verify` 绿；`align-check` missing 0 / extra 0（TScrollbar 10/11、TSplit 7/10、TSplitPanel 4/4 已对齐，其余是事件映射）；`build:docs` 通过（首屏 728.05 kB）；82 路由桌面 + 390 移动 0 bad；`/scrollbar`、`/split` axe 通过；CDP 实测 scrollbar 滚动 / 拖 thumb / scrollToEdge / getValues / (scroll)、split 拖拽 / 键盘 / setSizes 正常。

**下一步**：0.6.0 已准备、待发布 —— 用户手动 `npm publish` 三包 0.6.0（先 styles → icons → components；或更新 npm token 后 `pnpm run release`）；成功后 `git tag -a v0.6.0 -m "0.6.0" && git push origin v0.6.0` → `pnpm run verify:published` → `git switch main && git merge --ff-only dev && git push origin main`（部署 docs v0.6.0）；之后候选：SSR / 组件级 TestBed / i18n 剩余语言 / 文档英文 / 首屏预算 728 → 500 kB，或 1.21.x 极小剩余项（韩语翻译等）。

## 0.4.0 已包含什么（2026-12-25 已发布）

- **Table 增强表补齐**（第 7–9 轮，债 24 → 0）：`filterRow`、`filterIcon`、`sortIcon`、`hideSortTips`、`showSortColumnBgColor`、`asyncLoading` + `(asyncLoadingClick)`；`columnController`（列控制器，含 `(columnChange)` / `(displayColumnsChange)` / `(columnControllerVisibleChange)`）；`dragSort` 行/列拖拽排序（原生 HTML5，选项子集）；可编辑单元格 `editableCellState` / `editableRowKeys` / `(rowEdit)` / `(rowValidate)` / `(validate)`。
- **无障碍收口**：Checkbox/Group/RadioGroup `ariaLabel` / `ariaLabelledby`；Pagination / List 列表语义；Upload/Transfer 触发区与列表语义（axe 只剩 token 级 color-contrast）。
- **i18n**：9 个组件的 ARIA / 错误文案接入 `TConfigService`，新增 zh_CN / en_US key（其它 6 语言回退 zhCN）。
- **文档站**：`/theme`、`/dark-mode`、`/best-practices` 三页。
- **工具**：`scripts/verify-published.mjs`（`pnpm run verify:published`）；consumer-smoke 适配 Angular 21 模板。

## 之后候选（0.6.0 及以后）

1. 1.21.1 backlog：Table `validateTrigger: 'blur'`、Checkbox 图标 SVG 核对、Dropdown / Menu 悬停优化（见 archived scrollbar-baseline §6）。
2. SSR / 水合（整库未完成；TIcon 已做 `typeof document` 守卫）。
3. 组件级 TestBed / 更多单测（现有 218 个都是纯逻辑）。
4. i18n 剩余 6 个语言包；文档站正文英文；首屏 728 kB → 500 kB 预算。
5. 统一弹层栈 / ColorPicker 渐变与吸管 / Table 已知偏差（见 `AGENTS.md` §9）。

## 文档去哪看

- **Agent 工作指南**：[AGENTS.md](./AGENTS.md) ← 换电脑/换 harness 先读这个
- 用户向：[README.md](./README.md)、[CHANGELOG.md](./CHANGELOG.md)、[RELEASING.md](./RELEASING.md)
- 组件进度（生成物）：[docs/progress/README.md](./docs/progress/README.md)
- 归档（历史，不再维护）：[docs/archive/README.md](./docs/archive/README.md)、[scrollbar-baseline.md](./docs/archive/plans/scrollbar-baseline.md)、[release-plan-0.4.0.md](./docs/archive/plans/release-plan-0.4.0.md)、[release-plan-0.3.0.md](./docs/archive/plans/release-plan-0.3.0.md)
