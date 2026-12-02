# 团队分工与开工协议（2026-12-02）

> 本文是 2026-12-02 拉团队时的现状复核与分工约定。历史计划见 `depth-parallel-plan.md`（2026-11-24，数字已过期），
> 执行顺序以本文与 `docs/progress/README.md` 为准。

## 0. 一页结论

- **代码债只剩 128 项，且高度集中**：日期三件套 54 项（42%）、树两件套 35 项（27%）、上传/穿梭 20 项、零散 19 项。
- **工程骨架已经够并行**：`align-check` 配置按组件拆分、`verify:session` 隔离生成物（本次补了 `SESSION_ID`）、
  端口按线分配、CDP 探针与 `clean-cache` 都已入库。
- **唯一硬约束是权限**：`ng serve` / `ng build` / `gen:progress` / `release:check` / CDP 在 workspace-write 下都会
  `spawn EPERM`。因此 **所有提权命令由 lead 统一执行**，各线只写代码 + 跑 `verify:session`。
- 编制：**2 条组件线 + 1 条文档站线 + 1 条发版线，lead 统筹并做集成与实拍**。

## 1. 现状快照（2026-12-02 实测）

| 指标 | 数值 | 来源 |
| --- | --- | --- |
| 组件目录 / 导出 | 73 个目录、73 条 barrel 导出 | `packages/ng-components/src/index.ts` |
| 组件库源码 | 约 44.4k 行（ts/html/less） | `Get-Content` 统计 |
| 上游契约 | 1576 个属性，已对齐 **1141（72.4%）** | `node scripts/align-check.mjs` |
| 未登记缺口 | `missing 0 / extra 0` | 同上 |
| 真实深度债 | **128** 项（D1 86 / D2 24 / D3 18） | `node scripts/depth-report.mjs` |
| 零债务组件 | 56 / 73 | `docs/progress/README.md` |
| 文档示例 | 372 个 | `gen-demo-sources` |
| 单测 | 0（全靠 `verify:session` + CDP 探针） | 仓库内无 `*.spec.ts` |
| 发布状态 | 0.2.0 pre-alpha，main 与 origin 同步，工作区干净 | `git status` / `CHANGELOG.md` |

债务分布（`depth-report` 前 7 名）：

| 组件 | 上游 | 已对齐 | 债 | 主要缺口 |
| --- | ---: | ---: | ---: | --- |
| `TDatePicker` | 44 | 22 | 19 | status/borderless/readonly/tips/label/suffixIcon、`*Props` 透传、年月事件 |
| `TTree` | 50 | 30 | 19 | 拖拽（7 项）、filter/allowFoldNodeOnFilter、虚拟滚动、checkProps/operations |
| `TDateRangePicker` | 44 | 23 | 18 | cell/disableTime/timePickerProps/mode/panelActiveDate、`*Props` 透传、事件 |
| `TTimePicker` | 33 | 12 | 17 | 外观四件套、`*Props` 透传、open/close/pick 事件 |
| `TTreeSelect` | 44 | 20 | 16 | 受控 popupVisible、valueDisplay/collapsedItems/tagProps、外观四件套、事件 |
| `TTransfer` | 26 | 16 | 10 | 分页、keys、tree、targetDraggable、checkboxProps |
| `TUpload` | 63 | 36 | 10 | image 主题（缩略图/预览/取消）、triggerButtonProps、inputAttributes |

零散 19 项：`TMenuItem` 4（router 相关）、`TBreadcrumbItem` 3（router 相关）、`TRangeInput` 2、`TTable` 2
（lazyLoad / attach）、`TAutoComplete` 1、`TCheckbox` + `TCheckboxGroup` 2、`TCheckTag` 1、`TCol`/`TRow` 2、`TList` 1、`TTagInput` 1。

## 2. 编制与所有权

| 角色 | 范围 | 债 | 允许改 | 禁止改 |
| --- | --- | ---: | --- | --- |
| **A 日期线** | date-picker / date-range-picker / time-picker | 54 | 三个组件目录、对应 docs 页面与 demos、`align-check.config/TDatePicker.mjs` 等 3 个配置 | 其余组件、`_utils`、生成物 |
| **B 树与数据线** | tree / tree-select / upload / transfer | 55 | 四个组件目录、对应 docs 页面与 demos、4 个 align 配置 | 其余组件、`_utils`、生成物 |
| **C 文档站线** | 文档站外壳与信息架构 | — | `packages/docs/src/app/**`（外壳、`nav.ts`、`app.routes.ts`、`docs/*.ts`、`docs.less`）、`scripts/preview-pages.mjs` 等文档脚本 | 各组件页面文件与 demos（冻结期）、组件库源码、生成物 |
| **D 发版线** | 发布链、版本、CI、变更日志 | — | `scripts/publish-all.mjs`、`RELEASING.md`、`CHANGELOG.md`、`.github/workflows/**`、新增发布校验脚本 | 组件库源码、`package.json` 版本号（发布批次由 lead 定稿） |
| **Lead（我）** | 集成、实拍、生成物、决策 | 19（零散） | 其余全部：`index.ts`、`bridge.less`、`scripts/gen-*.mjs`、`scripts/verify-session.mjs`、根 `package.json`、`README.md`、`HANDOFF.md`、`docs/plans/**` | — |

**共享但只读**：`vendor/tdesign-common/**` 一律不改，样式只允许走 `bridge.less`（lead 独占）。

**零散 19 项**由 lead 在第 2 批后按进度分配。其中 **7 项 router 相关已拍板并落地**（2026-12-02）：
上游 `tdesign-vue-next@1.20.11` 的 `TdMenuItemProps` 明确声明 `href` / `target` / `to` / `replace` / `router` / `routerLink`，
`TdBreadcrumbItemProps` 也声明 `to` / `replace` / `router`，**上游支持路由集成，所以本库实现**。

- `packages/ng-components/package.json` 新增 peer `@angular/router: >=19.0.0 <24.0.0`；
- MenuItem 实现 `to`（字符串 / `{ path, params, query, hash }`）、`replace`、`routerLink`，`href` / `target` 保持原生；
- BreadcrumbItem 实现 `to` / `replace`，有 `to` 时解析成真实 `href` 并交给 `Router`；
- `router`（Vue Router 实例位）没有 Angular 等价物，用 DI 注入 `Router`（可选），在 align 配置里记为映射而不是债；
- 共享工具 `_utils/router-link.ts` 统一 path 占位替换、query/fragment 映射、导航拒绝吞掉。

导航组件之外，`Router` 全部可选注入：应用没有 `provideRouter` 时 `to` 退化为普通文本/无跳转，不抛 DI 异常。

## 3. 协作协议

1. **每批只做一件事，做完就停**：交付报告 → lead 验证 → lead 派下一批。不要一口气清完整条线。
2. **各线自检只跑一条命令**（不写库内生成物）：

   ```bash
   SESSION_ID=<a|b|c|d> pnpm verify:session -- TDatePicker
   ```

   内部依次 gen → `.local-cache/api.<id>.json`、`tsc`、`ngc`（strictTemplates）、`align-check`。必须 `missing 0 / extra 0`。
3. **不要跑**：`pnpm build` / `build:lib` / `build:docs` / `pnpm start` / `ng serve` / `pnpm verify` / `pnpm gen:progress` /
   `pnpm release:check` / `node scripts/cdp-page.mjs`。这些在沙箱里会 `EPERM`，由 lead 提权执行。
4. **不要 git commit / push / 切分支**：改动留在工作区，lead 统一 review + commit。
5. **不要手改生成物**：`api.generated.json`、`demo-sources.generated.json`、`docs/progress/**`。
6. **源码必须用编辑工具写**（不要 PowerShell 管道），否则中文会变乱码；TSDoc 的 `@zh` / `@en` / `@values` /
   `@defaultValue` 缺一条 `check:api` 就会挂。
7. **交付报告固定格式**：
   - 改了哪些文件 + 行数增量；
   - 新增/修改的 input / output 表（上游名 → Angular 名 → 类型 → 默认值）；
   - 仍未实现的项与 `[D1]/[D2]/[D3]` 理由（写进 `align-check.config`）；
   - 新增/修改的 demo 与页面文案；
   - `verify:session` 的实际输出摘要；
   - 需要 lead 做的事（生成物、bridge 规则、实拍路由、README 行）。

## 4. 批次排期

### A 日期线（54 项）

| 批次 | 内容 | 目标 |
| --- | --- | --- |
| A1 | DatePicker 外观与透传：`status` / `tips` / `label` / `borderless` / `readonly` / `suffixIcon`、`inputProps` / `selectInputProps` / `popupProps`、`(focus)` / `(blur)`、年月变化事件 | 19 → 约 7 |
| A2 | DateRangePicker：`cell` / `disableTime` / `timePickerProps` / `mode` / `panelActiveDate` / `cancelRangeSelectLimit` / `panelPreselection`、`rangeInputProps` / `popupProps`、事件映射 | 18 → 0 |
| A3 | TimePicker：外观四件套、`inputProps` / `selectInputProps` / `popupProps`、open/close/pick/clear/confirm 事件 | 17 → 0 |

### B 树与数据线（55 项）

| 批次 | 内容 | 目标 |
| --- | --- | --- |
| B1 | TreeSelect：受控 `popupVisible`、`valueDisplay` / `collapsedItems` / `tagProps`、外观四件套、`suffix*`、`autoWidth`、`*Props` 透传、焦点事件 | 16 → 0 |
| B2 | Tree：`filter` + `allowFoldNodeOnFilter`、`checkProps` / `checkAllAffectedBy`、`operations`、拖拽（`draggable` + 4 个事件 + `allowDrop`）、`scroll` 虚拟滚动 | 19 → 0 |
| B3 | Upload image 主题（`showThumbnail` / `showImageFileName` / `imageViewerProps` / `cancelUploadButton` / `abridgeName` / `isBatchUpload` / `dragContent`）、`triggerButtonProps` / `inputAttributes`；Transfer 分页、`keys`、`tree`、`targetDraggable` | 20 → 0 |

### C 文档站线

| 批次 | 内容 | 约束 |
| --- | --- | --- |
| C1 | 现状审计 + 首屏预算（790 kB → 500 kB）、移动端侧栏、中英外壳（导航 + 外壳文案 + API 表英文）、搜索增强；产出 `docs/plans/docs-site-plan.md` | 不改 73 个组件页面文件 |
| C2 | 示例「配置」面板（至少 3 个组件打通）、示例与 API 的锚点/目录联动、深浅色对比度 | 仍不改页面文件 |
| C3 | 示例 / API / 指南 分段 tab、页面结构统一（脚本批量迁移 + 抽查） | 需 lead 冻结页面文件窗口 |

### D 发版线

| 批次 | 内容 | 约束 |
| --- | --- | --- |
| D1 | 发布链审计、`docs/plans/release-plan-0.3.0.md`（版本策略、发布清单、回滚与 tag 规则、Angular 19/20/21 兼容矩阵） | 不改版本号 |
| D2 | `publish-all.mjs` 增强（三包版本一致、CHANGELOG 节存在、peer 范围校验）、`scripts/consumer-smoke.mjs`（空工程安装三包并编译） | 脚本只写不跑 |
| D3 | CI 加固（release workflow 的 dry_run / tag 校验 / provenance 前置检查）、发布演练报告 | 演练由 lead 执行 |

## 5. 文件所有权速查

| 路径 | Owner |
| --- | --- |
| `packages/ng-components/src/components/<dir>/**` | 对应组件线 |
| `packages/docs/src/app/docs/<dir>/**`（页面 + demos） | 对应组件线（C3 窗口期冻结） |
| `packages/docs/src/app/{app.component.ts,docs/**,api/**}` | C 线 |
| `scripts/align-check.config/T<X>.mjs` | 对应组件线（只改自己那 1~2 个） |
| `scripts/publish-all.mjs`、`.github/workflows/**`、`RELEASING.md`、`CHANGELOG.md` | D 线 |
| `packages/ng-components/src/{index.ts,bridge.less}`、`scripts/gen-*.mjs`、`scripts/verify-session.mjs`、根 `package.json`、`README.md`、`HANDOFF.md`、`docs/plans/**` | Lead |

## 6. 环境与坑（2026-12-02 实测）

- **EPERM 边界**：workspace-write 下，任何「父进程捕获子进程 stdout」的调用都会失败（`esbuild` service、`ng serve`、
  `gen-progress` 里的 `execFileSync`、`npm pack`）。表现是 `spawn EPERM` 或 `EPERM: operation not permitted`。
  解决方式只有提权（lead 一次性 `danger-full-access`），不是代码 bug。
- **文档站只监听 localhost**：CDP 探针必须 `PAGE_BASE=http://localhost:<port>`，用 `127.0.0.1` 会 `ERR_CONNECTION_REFUSED`。
- **headless Edge 剪枝会失败**：旧 profile 被占用时 `unlink` 报 `EPERM`，`start` 直接退出。
  统一用 `PRUNE_HOURS=0 PROFILE_DIR=.local-cache/edge-<name> CDP_PORT=94xx`。
- **探针截图目录**：`SHOT_DIR` 按线分开，避免互相覆盖 `page-*.png`。
- **`.local-cache` 已 1.5 GB**（多为历史 Edge profile），收工前 `node scripts/clean-cache.mjs --dry-run` 看一眼再清。

## 7. 验收清单（每条线每批）

- [ ] 上游每个属性：实现，或在 config 里写 `[D1]/[D2]/[D3]` 理由；`missing 0 / extra 0`
- [ ] 受控/非受控成对（`value` + `defaultValue` + `(valueChange)`），`[(value)]` 可用
- [ ] 内容类属性统一 `Content`；事件统一上下文对象
- [ ] 弹层类支持 `popupProps`（`PopupOptions` + `mergePopupOptions`，显式 input 优先）
- [ ] a11y：`role` + 必要 `aria-*` + 键盘可操作
- [ ] 页面 ≥ 2 个 demo（基础 + 高级），demo 文案不重复 description
- [ ] `SESSION_ID=<line> pnpm verify:session -- T<X>` 全绿
- [ ] lead 实拍：0 console error、0 4xx、截图无错位

## 8. 第一轮执行记录（2026-12-02）

| 批次 | 内容 | 结果 | commit |
| --- | --- | --- | --- |
| A1 | DatePicker 外观/透传/事件 | 19 → 7（后随 prefixIcon 补实现回到 6） | `50306a1` |
| A2 | DateRangePicker 面板/时间/透传/事件 + DatePicker prefixIcon | 18 → 0，33/44 | `9c6ded6` |
| B1 | TreeSelect 组合 SelectInput + 16 项 | 16 → 0，32/44 | `8e07627` |
| B2 | Tree 过滤 / 拖拽 / 操作区 / 虚拟滚动 | 19 → 0，37/50 | `c4edea2` |
| C1 | 文档站外壳对齐官方站（导航/中英/移动端/搜索/概览页） | 76 路由桌面+390 移动端 0 bad | `f2a99ab` |
| D1+D2 | 发布链审计、preflight、bump-version、consumer-smoke、0.3.0 计划 | 发现并修掉 5 个会发错包的问题 | `96390a8` |
| R | Menu / BreadcrumbItem 路由能力（`to`/`replace`/`routerLink`） | 5 项清零，新增 `@angular/router` peer | `bace90b` |

**拍板记录**

1. 文档站对齐基准：`https://tdesign.tencent.com/vue-next/`（Vue Next for Web 1.20.11）。侧栏分组顺序、命名（最后一组是「消息提醒」不是「反馈」）、版本选择器、示例卡工具栏都按它；DateRangePicker / CheckTag 没有独立侧栏项，移入 `DOCS_GUIDES` 保留路由。
2. 路由：上游有就实现（见 §2 末尾），`router` 实例位用 DI 映射。
3. 版本：下一个 minor 是 `0.3.0`；`@angular/router` 是新增 peer，需在 Upgrade notes 写明。
4. 权限：本会话已切 `danger-full-access`，构建/实拍仍由 lead 串行执行，避免 `packages/dist` 与 4301/9411 端口互相踩。
5. 生成物仍由 lead 统一生成；并行会话只写 `.local-cache/api.<SESSION_ID>.json`。

