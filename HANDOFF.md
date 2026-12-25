# 交接：当前状态与下一步

> 面向下一个接手这个仓库的会话 / 开发者。**工作指南、硬性原则、命令、QA 步骤、环境坑全部在
> [AGENTS.md](./AGENTS.md)**（先读它）；本文件只记「现在到哪了、下一步做什么」。
> 最后更新：2026-12-25（0.4.0 已发布）。历史交接全文已归档到
> [docs/archive/handoff-history.md](./docs/archive/handoff-history.md)（过时，仅供回溯）。

## 现在到哪了

| 项 | 状态 |
| --- | --- |
| npm 最新发布 | **0.4.0**（三包 `@tdesign-ng/{styles,icons,components}`，2026-12-25 用户手动发布；`latest=0.4.0`） |
| 发布 tag | **`v0.4.0` → `2525202`**（annotated）；npm `gitHead` 与之一致；`pnpm run verify:published`：3 包 12 项全过（0 warn / 0 fail / 0 skip） |
| 分支 | `dev` = `main` = `origin/dev` = `origin/main` = `2525202`（+ 本次发布记录提交）；Pages 已部署线上 v0.4.0 |
| 下一版本 | **0.5.0 尚未开始**；`CHANGELOG.md` 顶部已重新开 `## [Unreleased]` 骨架 |
| 进度（源码） | 已对齐 **1254 / 1631（76.9%）**，真实深度债 **0**（73/73 组件零债务，`TTable` 85/117 = 85 已对齐 + 32 事件映射），单测 **167**（13 文件），示例 **420**，文档站路由 **80**，首屏 **721.43 kB** |
| npm 凭据 | 本机 `~/.npmrc` token 仍 `E401`；0.4.0 由用户手动 `npm publish` 发布（顺序 styles → icons → components） |

## 下一步：Scrollbar 官方基线（目标版本 0.5.0）

按 [docs/plans/scrollbar-baseline.md](./docs/plans/scrollbar-baseline.md) 实现（本文写于 2026-12-25，尚未动工）：

1. **vendor 同步**：`pnpm vendor:styles`（tdesign-common develop）→ `packages/styles/vendor/tdesign-common/style/web/components/scrollbar/` 出现
   （`_index.less` / `_var.less`；`mixins/_scrollbar.less` 已有）；记录 `VERSION.json`，核对同步带来的其它样式差异（见计划 §7）。
2. **对齐基线抬升**：`scripts/align-check.mjs` 的 `UPSTREAM_VERSION` `1.20.11 → 1.21.1`；1.21.1 `type.d.ts` 只多 `scrollbar`、`split`
   与 `table.validateTrigger: 'blur'` 的联合值，已配置的 71 个组件属性名 0 增删。
3. **TScrollbar**（`packages/ng-components/src/components/scrollbar/`）：10 个输入（autoExpand / autoresize / container / disabled / step /
   tabindex / thumbMinSize / viewClassName / visibility / wrapClassName）+ `(scroll)` 输出 `{ scrollTop, scrollLeft }` +
   public 方法 `getValues()` / `scrollTo()` / `scrollToEdge()` + 导出类型；`scripts/align-check.config/TScrollbar.mjs`
   从 `upstream: null` 改成真实配置。完成后目标：TScrollbar 10/10 输入，全库上游属性 1631 → **1641**、已对齐 1254 → **1264**、
   组件 73 → **74**、零债务 74/74。
4. **文档站 + 实拍 + 单测**：`/scrollbar` 页 + demo（基础滚动、visibility、autoExpand、step + tabindex 键盘、disabled、container/autoresize、实例方法）、
   API 表；`scrollbar-utils.ts` 纯逻辑 + spec；CDP 实拍拖 thumb / 点轨道 / wheel / 键盘 / scrollToEdge；全路由 + axe 不回归。
5. 收尾：`CHANGELOG.md` `[Unreleased]` 写 Scrollbar 条目 → 0.5.0 bump → 按 `RELEASING.md` 走发布流程（当前 npm 凭据失效，发布需用户手动或更新 token）。

基线完成后按 1.21.1 继续补：**Split**（1.21.0 新组件，TdSplitProps 10 项 + TdSplitPanelProps 4 项 + 实例方法）、Table `validateTrigger: 'blur'`、
Table 固定列阴影、Checkbox 图标 SVG 核对、Dropdown/Menu 悬停优化等（详见计划 §6）。

## 0.4.0 已包含什么（2026-12-25 已发布）

- **Table 增强表补齐**（第 7–9 轮，债 24 → 0）：`filterRow`、`filterIcon`、`sortIcon`、`hideSortTips`、`showSortColumnBgColor`、`asyncLoading` +
  `(asyncLoadingClick)`；`columnController`（列控制器，含 `(columnChange)` / `(displayColumnsChange)` / `(columnControllerVisibleChange)`）；
  `dragSort` 行/列拖拽排序（原生 HTML5，选项子集）；可编辑单元格 `editableCellState` / `editableRowKeys` / `(rowEdit)` / `(rowValidate)` / `(validate)`。
- **无障碍收口**：Checkbox/Group/RadioGroup `ariaLabel` / `ariaLabelledby`；Pagination / List 列表语义；Upload/Transfer 触发区与列表语义（axe 只剩 token 级 color-contrast）。
- **i18n**：9 个组件的 ARIA / 错误文案接入 `TConfigService`，新增 zh_CN / en_US key（其它 6 语言回退 zhCN）。
- **文档站**：`/theme`、`/dark-mode`、`/best-practices` 三页（共 80 路由）。
- **工具**：`scripts/verify-published.mjs`（`pnpm run verify:published`）；consumer-smoke 适配 Angular 21 模板；`verify:published` 在发布后核对 12 项通过。
- 详细 Added / Upgrade notes 见 `CHANGELOG.md` 的 `[0.4.0]`。**行为变化**：`showSortColumnBgColor` 默认 false、排序 tooltip 默认开、
  Transfer 列表语义改为 group + 带名复选框、Table 可编辑 Enter/失焦保存 Esc 退出、三包 0.4.0 需同版本升级。

## 之后候选（0.5.0 之后）

1. Split 官方组件（1.21.0）/ Table `validateTrigger: 'blur'` 等 1.21.1 backlog（见 scrollbar-baseline.md §6）。
2. SSR / 水合（整库未完成；TIcon 已做 `typeof document` 守卫）。
3. 组件级 TestBed / 更多单测（现有 167 个都是纯逻辑）。
4. i18n 剩余 6 个语言包；文档站正文英文；首屏 721 kB → 500 kB 预算。
5. 统一弹层栈 / ColorPicker 渐变与吸管 / Table 已知偏差（见 `AGENTS.md` §9）。

## 文档去哪看

- **Agent 工作指南**：[AGENTS.md](./AGENTS.md) ← 换电脑/换 harness 先读这个
- 用户向：[README.md](./README.md)、[CHANGELOG.md](./CHANGELOG.md)、[RELEASING.md](./RELEASING.md)
- 组件进度（生成物）：[docs/progress/README.md](./docs/progress/README.md)
- 当前计划：[docs/plans/scrollbar-baseline.md](./docs/plans/scrollbar-baseline.md)、[docs/plans/milestones.md](./docs/plans/milestones.md)
- 归档（历史，不再维护）：[docs/archive/README.md](./docs/archive/README.md)、[release-plan-0.4.0.md](./docs/archive/plans/release-plan-0.4.0.md)、[release-plan-0.3.0.md](./docs/archive/plans/release-plan-0.3.0.md)
