# AGENTS.md — TDesign Angular 仓库工作指南

> 面向任何接手本仓库的编码代理 / 会话（换电脑、换 harness、换人）。先读本文件，再按需读
> [HANDOFF.md](./HANDOFF.md)（当前状态与下一步）、[README.md](./README.md)（用户向）、
> [docs/progress/](./docs/progress/README.md)（组件进度，生成物）。
> 最后更新：2027-01-02（0.6.0 发布准备）。

## 0. 30 秒了解现状

- 仓库：`yuanyong129/tdesign-ng`，TDesign 的 Angular 实现。**75 个组件**目录（上游 73 个组件目录 100% 覆盖）。
- **API 唯一真源**：`tdesign-vue-next@1.21.1`（`es/<component>/type.d.ts`，`scripts/align-check.mjs` 的 `UPSTREAM_VERSION`）；**视觉唯一真源**：仓库内 `packages/styles/vendor/tdesign-common`（上游 less 快照）。
- npm 已发布 **0.5.0**（三包 `@tdesign-ng/{styles,icons,components}`，2026-12-26 定稿、2026-12-27 记录发布，`latest=0.5.0`；tag `v0.5.0` → `bd609f7`，npm `gitHead` 与之一致；`pnpm run verify:published` 3 包 12 项全过）。
- **0.6.0 已准备完成、待发布（2027-01-02）**：三包已 bump `0.6.0`（components 的 styles peer `^0.6.0`）、`CHANGELOG.md` 已定稿 `## [0.6.0] - 2027-01-02`；`pnpm test` 218/218、`release:preflight` / `release:check` / consumer-smoke 全矩阵 / `build:docs` 通过，dev 已推送；**npm 仍 0.5.0（凭据 E401，发布需用户手动或换 token）**，发布后 tag `v0.6.0` → main 同步 → `verify:published`。内容：第十二～十四轮 —— Table `validateTrigger: 'blur'`、Checkbox 图标对齐 1.21 SVG、Menu/Dropdown 安全三角 hover 意图；1.21.0 bugfix（InputNumber 大数夹取、Select 分组定位、Transfer 翻页搜索/禁用、Typography ellipsis+copyable、Drawer/Dialog 滚动锁与 drawerClassName）；文档站「折叠菜单（深色侧边栏）」示例。0.5.0（2026-12-27）为官方 1.21.1 基线 + TScrollbar/TSplit/TSplitPanel。
- 再之前：0.4.0（2026-12-25，tag `v0.4.0` → `2525202`）；0.3.0（2026-12-15，tag `v0.3.0` → `834a97d`）。
- 进度（2026-12-25 第十一轮后，dev）：上游属性已对齐 **1275 / 1656（77.0%）**，真实深度债 **0**（75/75 组件零债务；
  `TTable` 85/117 = 85 已对齐 + 32 事件映射），单测 **218**（16 个 spec 文件），文档示例 **436**，文档站路由 **82**，
  首屏 **728.05 kB**（gzip ≈ 133.6 kB，预算 500 kB 仍只是警告）。
- 分支：`dev` = 日常开发（推上去只跑 CI，不部署）；`main` = 最近发布（含 0.5.0；push 触发 GitHub Pages）。
  线上文档：https://yuanyong129.github.io/tdesign-ng/

## 1. 硬性原则（不可违背）

1. **API 以官方为准**：属性名、取值、默认值对齐 `tdesign-vue-next@1.21.1`；不发明 Angular 特有替代品。
   确需补充（`ariaLabel` 之类）放 `angularOnly` 并写清理由。
2. **样式零自研**：组件 CSS 100% 来自 `packages/styles/vendor/tdesign-common`（快照）。只有
   `packages/ng-components/src/bridge.less` 可以写规则，且只限两类：宿主元素桥接、上游选择器在 Angular 下失效时的等价规则
   （每条写清原因）。**不要在 docs 或组件里改设计 token 来"修"对比度**——token 级 `color-contrast` 是已知并接受的
   （danger 4.32 / warning 3.11 / success 3.15 / ghost 2.37）。
3. **对齐口径**：`scripts/align-check.config/<TXxx>.mjs` 里，上游未实现的属性必须进 `ignoreUpstream` 并写一句原因
   （`[D#]` 前缀），总量保持 `missing 0 / extra 0`。目前已无 `[D1]` 深度债；新增缺口请先想清楚，别静默漏。
4. **输入属性必须有 TSDoc**：`@zh` / `@en`（`check:api` 会拦）、枚举写 `@values`、默认值写 `@defaultValue`。
   这就是 API 文档的来源（`scripts/gen-api-docs.mjs`），别手改生成的 API 表格。
5. **小心与原生事件同名的输出**（`click` / `change`）：在组件宿主上绑同名输出可能触发两次（Angular 原生监听 + Output）。
   不要给组件加 `click` 输出；禁用态在内部 `preventDefault + stopPropagation`。新增输出前看 `HANDOFF` 历史踩坑记录。
6. **不要手改生成物**：`packages/docs/src/app/api/api.generated.json`、`.../demo-sources.generated.json`、
   `docs/progress/*.md`、`packages/icons/src/icons.generated.ts`、`packages/icons/full/src/icons.full.generated.ts`。
   用 `pnpm gen:api` / `gen:demos` / `gen:progress` / `gen:icons` 重新生成并一起提交。
7. **用户偏好**：「提交不需要问，直接 commit」；一轮工作 = 改代码 → 自检 → 生成物 → CHANGELOG `[Unreleased]` →
   README/HANDOFF 数字 → commit（中文 conventional commit）→ push `dev` → 看 CI 绿。不要动不动问要不要提交。
   如果用户说「发版/文档不需要就先不派这两条线」，就只派需要的线。
8. **不要强推/重写历史**；不要动 `main`（除非是发布或用户明确要求）。

## 2. 仓库结构

| 路径 | 说明 |
| --- | --- |
| `packages/ng-components` | 组件库 `@tdesign-ng/components`（`src/components/<name>/`，standalone + 逐组件 NgModule）；`src/bridge.less` 是唯一的桥接样式 |
| `packages/styles` | 样式包 `@tdesign-ng/styles`：把上游 less 拆成单组件入口并预编译 CSS；**vendor 快照在 `packages/styles/vendor/tdesign-common`**（不在仓库根） |
| `packages/icons` | 图标包 `@tdesign-ng/icons`：`TIcon` + 71 个精选图标（`src/icons.generated.ts`）；`packages/icons/full/` 是次级入口 `@tdesign-ng/icons/full`（2358 个，`registerAllTDesignIcons()`，FESM ≈ 1.42 MB，不进主包） |
| `packages/docs` | 文档站 `@tdesign-ng/docs`（Angular 应用，路由 `/button`…，82 个路由；图标画廊 `/icon`，主题 `/theme`，深色 `/dark-mode`，最佳实践 `/best-practices`） |
| `packages/docs/src/app/docs/<name>/` | 每个组件的页面 `*.component.ts` + `demos/<name>-<id>.ts` + `*-source.ts` |
| `scripts/` | 生成/校验/发布/QA 脚本（见 §3） |
| `scripts/align-check.config/*.mjs` | 每个组件的对齐配置（`ignoreUpstream` / `angularOnly` 债务登记） |
| `docs/progress/` | 组件进度总表 + 75 页（生成物，勿手改） |
| `docs/plans/` | **活跃**计划：`milestones.md`（里程碑记录）；已发布的 `release-plan-0.4.0.md`、`scrollbar-baseline.md` 都在 `docs/archive/plans/` |
| `docs/archive/` | 已完成的计划与历史交接（只读归档，见 `docs/archive/README.md`） |
| `.local-cache/` | gitignore：临时脚本、截图、headless Edge profile、consumer-smoke 工程、构建日志。随时可删 |

**文档地图**：用户首页 `README.md`；Agent 指南 = 本文件；当前交接 `HANDOFF.md`（短）；发布说明 `CHANGELOG.md`；
发布流程 `RELEASING.md`；里程碑 `docs/plans/milestones.md`；历史与已归档计划在 `docs/archive/`。

## 3. 环境与命令

需要 **Node 22**（实测 v22.23.4）与 **pnpm 12**（`packageManager: pnpm@12.11.2`）；Windows + PowerShell
（也可以用 bash，但踩坑记录在 §8）。新电脑：

```bash
git clone https://github.com/yuanyong129/tdesign-ng.git && cd tdesign-ng
git switch dev && pnpm install && pnpm test
```

| 命令 | 作用 |
| --- | --- |
| `pnpm start` | 文档站 dev server（默认 4280）。并行/QA 常用 `pnpm --filter @tdesign-ng/docs run start --port 4301 --prebundle=false` |
| `pnpm test` | Vitest（16 个 spec / 218 用例，纯逻辑：日期、树模型、颜色、数字精度、列表窗口化、Table 树/拖拽、locale、Scrollbar/Split、hover 意图、InputNumber 夹取等）。`vitest.config.ts` 的 include 是 `packages/ng-components/src/**/*.spec.ts` 与 `packages/icons/src/**/*.spec.ts` |
| `pnpm verify:session -- TTable` | 单组件快速验证（`.local-cache/api.session.json`，不覆盖入库生成物）：gen → tsc → ngc(strictTemplates) → align-check。可传多个组件名 |
| `pnpm verify` | integrator：`gen:api` → `gen:progress` → `check:demos` → `check:align` → `build:lib` |
| `pnpm gen:api` / `pnpm gen:demos` / `pnpm gen:progress` | 重新生成入库生成物（改完组件/demo 必跑） |
| `pnpm gen:icons` / `pnpm check:icons` | 生成/校验图标表（`scripts/gen-icons.mjs`，源在 `.local-cache/icons-extract`） |
| `pnpm build:docs` | 构建文档站（会打印 Initial total 体积；预算 500 kB 警告是已知的） |
| `pnpm build:packages` | `build:styles` + `build:icons`（主包+full）+ `build:lib` + `build:components-assets` |
| `pnpm release:preflight` | `publish-all.mjs --preflight`：版本一致 / CHANGELOG 日期 / styles peer / Angular peers / lockfile / tag 未占用 |
| `pnpm release:check` | 构建 + dist 版本/清单 parity + 三包 `npm pack --dry-run`（不发） |
| `node scripts/consumer-smoke.mjs --version=all --run` | 真实装 tarball + `ng build` 冒烟（19/20/21；`--router` 时 19/21 也跑过）。较慢（数分钟），写 `node_modules/.angular` 属"提权命令"，由 lead 跑 |
| `pnpm run verify:published` | `scripts/verify-published.mjs`：只读核对 npm 上三包 version / dist-tags / peerDependencies / `gitHead` 是否对齐本地 `v<version>` tag（exit 0 通过 / 1 失败 / 2 用法错）。可用 `--version=0.3.0 --json` |
| `pnpm release` | `publish-all.mjs` 真发布（需有效 npm token / OTP；当前环境未配置，见 §0） |
| `pnpm depth:report` | 债务工作单 |
| `pnpm clean:cache` | 清理 24h 前的 Edge profile / 临时工程（`.local-cache` 容易涨到几 GB） |

组件约定的细节（demo 写法、新增组件要同步哪里）见 §4.3 与旧版 [handoff 历史](./docs/archive/handoff-history.md)（已过时，仅回溯）。

## 4. 开发约定

### 4.1 组件 / API

- 组件源码在 `packages/ng-components/src/components/<name>/`：`*.component.ts`（standalone、signal inputs、OnPush、
  `ViewEncapsulation.None`、类名直接使用上游 `.t-*`）。模板里用 `t-*` 内部组件时记得 import `TButton` 等。
- API 对齐上游：改 input/output 后跑 `pnpm verify:session -- TXxx`；`missing 0 / extra 0` 才算过。
- 修改 `bridge.less` 需重启 dev server（热更新会报 `absoluteFrom(../ng-components/src/bridge.less): path is not absolute`）。
- 已知坑：vendor `.t-icon { fill: currentcolor }` 会覆盖内联描边 svg 的 `fill="none"` 属性 → 图形被填实。
  bridge 已有 `.t-icon-time, .t-icon-calendar`、`.t-table__tree-op-icon .t-icon`、`.t-table__column-controller-trigger .t-icon { fill: none }`；
  新增内联描边 svg 记得验证 fill。
- 图标：`<t-icon name="add">` 只认主入口 71 个精选 + 运行时注册表；如需其它名字，用
  `import { registerAllTDesignIcons } from '@tdesign-ng/icons/full'; registerAllTDesignIcons();` 或
  `registerTDesignIcons({...})`。`TIcon` 用 `DOMParser` 且已做 `typeof document` 守卫；整库 SSR 未完成。
- 语言包：`packages/ng-components/src/locale/`（`zh_CN` / `en_US` 为完整包，其余 6 个语言缺新 key 时回退 zhCN）。
  组件文案走 `TConfigService`（`injectGlobalConfig()` / `inject(TConfigService)`），缺省保留中文兜底。
- 输出与输入同名（如 Table `[dragSort]` + `(dragSort)`）是允许的：输出用 `output({ alias: 'dragSort' })` 的类成员
  （`dragSortOutput`）避免冲突。

### 4.2 样式

- 样式入口：`@tdesign-ng/styles/index.less` + `@tdesign-ng/components/bridge.less`（两行都要）；纯 CSS 用 `dist/index.css` + `bridge.css`。
- `pnpm build:styles` 把 vendor less 编译成 `packages/styles/dist/*.css`（脚本断言内容）。
- `build:components-assets` 产出 `packages/dist/components/bridge.css` 等。改 bridge.less 后也可用它核对。

### 4.3 文档站

- 路由 / 导航：`packages/docs/src/app/app.routes.ts`（懒加载每页）、`packages/docs/src/app/docs/nav.ts`（`DOCS_NAV`：path/label/group/labelEn）。
  新增路由或改 nav 后 **dev server 需要重启**。
- 页面：`<h1>` + lead + 若干 demo（`<docs-demo id="..." title description>`）+ `<api-table component="TXxx" />` + `<docs-page-nav current="/xxx" />`；
  页面文件 `packages/docs/src/app/docs/<name>/<name>.component.ts`，demo 在 `demos/<name>-<id>.ts`，selector `demo-<name>-<id>`。
- 文档站外壳：顶栏 / 侧栏 / 搜索 / 主题切换在 `app.component.ts` + `docs/` 下的 shell 组件；i18n 目前只覆盖外壳与导航/API 表英文
  （页面正文是中文，全站约定如此）。doc tabs 规则：无 API 表时不显示 API tab。
- 新增 demo 后：`pnpm gen:demos`（生成 demo-sources.generated.json），`pnpm gen:api` 若改了 TSDoc，再 `pnpm build:docs`。

### 4.4 生成物与「一轮」的收尾动作（lead）

1. 跑 `pnpm verify`（或 `verify:session`）→ `pnpm test` → `pnpm gen:demos` / `gen:api` / `gen:progress`（若改了相关东西）→ `pnpm build:docs`。
2. 全路由巡检（见 §5）；axe 巡检（见 §5）。
3. 更新 `CHANGELOG.md` 顶部的 `[Unreleased]`（0.4.0 已发布，新改动写这里；发布前改名为下一版小节）、
   `README.md` 里的一行进度数字、`HANDOFF.md` 顶部当前状态。
4. 提交（生成物单独一个 `chore:` 提交或随批次）、`git push origin dev`，轮询 CI（GitHub 网络不稳，重试见 §8）。

## 5. 浏览器实拍 / QA（lead 或任何有完整权限的会话）

工具都在 `scripts/`，依赖本机 Edge（headless）。约定：**服务器 4301（文档站 dev），lead 的 CDP 9412，agent 的 CDP 9411**。
`.local-cache/` 里的旧脚本（如 `cdp-page.mjs` 探针、截图）可参考，别提交。

```powershell
# 1) dev server（后台 job；新增路由或改 bridge.less 后必须重启）
pnpm --filter @tdesign-ng/docs run start --port 4301 --prebundle=false
# 2) headless Edge（每会话独立 CDP_PORT / profile）
$env:CDP_PORT='9412'; $env:PRUNE_HOURS='0'; $env:PROFILE_DIR='.local-cache/edge-lead2'; node scripts/headless-edge.mjs start
# 3) 单页探针：title / demos / apiRows / issues / badResources；SHOT=1 截图（SHOT_DIR 可选）
$env:PORT='4301'; $env:CDP_PORT='9412'; $env:PAGE_BASE='http://localhost:4301'; $env:SHOT='1'; $env:SHOT_DIR='.local-cache/probe'
node scripts/cdp-page.mjs /table
# 4) 全路由巡检（桌面 + 390）
$env:PAGE_BASE='http://localhost:4301'; $env:CDP_ENDPOINT='http://127.0.0.1:9412'
node scripts/qa-routes.mjs                       # 桌面，默认 1400 宽
node scripts/qa-routes.mjs --width=390           # 移动
node scripts/qa-routes.mjs --routes=/table,/upload
# 5) axe 无障碍（默认全部路由；只看 serious/critical；color-contrast 是已知 token 项）
node scripts/qa-a11y.mjs --routes=/table,/upload --width=1400
# 6) 结束：只杀自己的 Edge profile
$env:CDP_PORT='9412'; node scripts/headless-edge.mjs kill
```

- 判定：`qa-routes` 的 `badCount` 应为 0（title 存在、无横向溢出、无 console 异常、有示例就有 TOC）；
  `qa-a11y` 只允许 `color-contrast`（token 级）残留。要截某个 demo：`.local-cache/cdp-clip.mjs` 类似的 `Page.captureScreenshot` + `clip`（见旧脚本）。
- 线上验证：`PAGE_BASE=https://yuanyong129.github.io/tdesign-ng` + `cdp-page.mjs /button`（Pages 部署后 1～2 分钟生效；
  深链接会先看到一条 `404 /xxx` 是已知 SPA 行为，等一会儿重试会长出来）。
- headless-edge 启动参数已带禁用后台节流；交互测试注意 `Page.bringToFront` 之类（见旧版 handoff §6）。
- 不要用 `Get-Process msedge | Stop-Process`（会杀用户的 Edge）；只用 `headless-edge.mjs kill`。

## 6. 多会话 / 子代理协作（2026-12 的成熟做法）

历史分工（见 `docs/archive/plans/team-plan-2026-12.md`）：**lead（集成者）** + 四条线，按需启用：

| 线 | 负责范围 | 备注 |
| --- | --- | --- |
| `date-line` | 日期 / 表单类组件（DatePicker、Table 等）；第七～九轮主要负责 Table 增强表 | Table 同时只允许一个线改（同一文件） |
| `tree-data-line` | 树 / 数据 / 列表类（Tree、TreeSelect、List、Upload、Transfer…）与 a11y 修复 | 第九轮修了 Upload/Transfer a11y |
| `docs-line` | 文档站页面 / 外壳 / 导航文案（新增主题、深色、最佳实践页等） | 改 nav/routes 后 lead 重启 dev server |
| `release-line` | 发版链脚本、RELEASING、CHANGELOG 骨架 / 发布计划（verify-published 等） | 只读核对、不改版本 |
| **lead（我）** | 集成、实拍、生成物、决策、提交推送；`index.ts` / `bridge.less` / nav/routes / 根 package.json / README、HANDOFF、AGENTS 由 lead 维护 | 子代理只交报告，不 commit |

- **子代理的沙箱（workspace-write）不能跑 esbuild/Vite/ng build/test**（会 `spawn EPERM`）→ `pnpm test` / `build:*` / `verify:session` 由 lead 跑；
  子代理只能读源码 + 自己写纯函数/用 node 直接验证。给子代理的 brief 要写清范围、验收命令、别碰的文件。
- **冲突面**：同一文件不要两个线同时改（尤其 `table.component.*`、`nav.ts`、`app.routes.ts`、`bridge.less`、生成物）。同一组件只能一个 owner。
- 子代理交付格式：文件与行数、新 input/output 表、剩余 `[D1]`、demo、verify 输出、待实拍检查点、风险/偏差。
- 一轮 = 派单（`send_message` 给四条线）→ 等回报 → lead 跑 gen/verify/test/build/probe → 更新文档 → 提交 push → 看 CI。
- 用户 2026-12 的偏好：**不需要发版/文档时不要给 docs/release 两条线派活**。

## 7. 发布流程（摘要，完整见 [RELEASING.md](./RELEASING.md)）

已发布记录：0.3.0（2026-12-15，tag `v0.3.0` → `834a97d`）；0.4.0（2026-12-25，tag `v0.4.0` → `2525202`）；0.5.0（2026-12-26 定稿 / 2026-12-27 记录，三包 `latest=0.5.0`，tag `v0.5.0` → `bd609f7`，`verify:published` 12 项通过）；Pages 已部署到 0.5.0。
下一版（0.6.0）发布步骤（以 0.5.0 为例）：

1. 改 `CHANGELOG.md` 的 `[Unreleased]` 为 `## [X.Y.Z] - YYYY-MM-DD`（日期必须是真实日期，preflight 会查；正文不能有占位）。
2. `node scripts/bump-version.mjs --version=X.Y.Z --write`（改三包 version + components 的 styles peer → `^X.Y.Z`），
   再 `pnpm install --lockfile-only`。锁文件里没有版本字符串，但要求同步。
3. `pnpm test` → `pnpm release:preflight` → `pnpm release:check` → `node scripts/consumer-smoke.mjs --version=all --run`（+ router 至少一个）→ `pnpm build:docs`。
4. 发布：首选 GitHub Actions → Release（带 provenance；需仓库 secret `NPM_TOKEN`），或本地 `pnpm run release -- --otp=<code>`（`publish-all.mjs`），
   或用户手动 `npm publish` 三包。**顺序：先 styles、icons，再 components**。
5. 成功后才：打 annotated tag `v<version>` 并 push（tag 必须与 components version 一致；不要提前打）；`git switch main && git merge --ff-only dev && git push origin main`（Pages 部署）。
6. `pnpm run verify:published`（只读核对 npm 与实际版本、peers、`gitHead` vs tag）；线上验证文档站徽标。

## 8. 环境坑（Windows / PowerShell / 网络）

- **PowerShell**：`pnpm ... 2>&1 | Select-Object -Last N` 经常因 stderr 被当作错误而让 `$LASTEXITCODE` / 退出码显示 1，
  要看输出内容判断成功；重定向 `>` 可能写 UTF-16（Node 读取时注意）；改 UTF-8 文件用 Node 脚本或 `[IO.File]::WriteAllText(..., UTF8Encoding($false))`，别用 `Get-Content | Out-File`（中文乱码）。
- **GitHub 网络间歇失败**：`git push` / `git ls-remote` / Actions API 常 `Connection was reset` 或超时 → 写重试循环（5～15 次，每次 sleep 6～20s）；
  Actions 轮询用 https://api.github.com/repos/yuanyong129/tdesign-ng/actions/runs?per_page=1（无认证也可，限速则等）。
- **npm 凭据**：`~/.npmrc` 里已有 `//registry.npmjs.org/:_authToken` 但已失效（2026-12-25 时 `npm whoami` 仍 E401；0.4.0 / 0.5.0 都是用户手动发布的）。读 npm 元数据不用登录。
- **dev server**：Angular 19 的 `ng serve` 在新增懒加载路由后不认新路由；临时编译错误后 HMR 可能卡死旧 bundle → **重启 dev server**（kill job，重开，等 `http://localhost:4301/` 返回 200）。
  注意用 `localhost` 而不是 `127.0.0.1` 作 PAGE_BASE。PAGE_BASE 末尾不要带 `/`。
- **bridge.less 改动**要重启 dev server（热更新报 absoluteFrom 错误）。
- **构建预算**：`build:docs` 的 Initial total ≈ 728 kB，仍触发 >500 kB 警告（已知、不阻塞）；`/icon` 页懒加载 chunk ≈ 1.44 MB（gzip 272 kB）。
- **pnpm 安装**：`pnpm install --prefer-offline` 通常很快；若 pnpm 报 store lock / EPERM 是因为子代理沙箱（见 §6）。
- **consumer-smoke / ng build** 会写 `.angular/cache` 与临时工程 `.local-cache/consumer-smoke/*`（可 `pnpm clean:cache` 清）。
- 本地 Python/图片处理：`read_image` 读 PNG 会转 JPEG 预览；截图用 `scripts/cdp-page.mjs` 或 CDP `Page.captureScreenshot`（`.local-cache` 的 `cdp-clip.mjs` 是例子，不在 git 里）。

## 9. 待办 / 候选（下一批）

0. **0.6.0 已准备、待发布（2027-01-02）**：第十二～十四轮（Table `validateTrigger: 'blur'`、Checkbox 图标、Menu/Dropdown hover 意图、1.21.0 bugfix 批次、Menu 深色折叠菜单示例）已合入 `dev`；`CHANGELOG.md` `## [0.6.0] - 2027-01-02` 定稿、三包已 bump `0.6.0`、门禁（test 218、preflight、release:check、consumer-smoke、build:docs）通过；等用户发布 npm → tag `v0.6.0` → `verify:published` → 合 `main`。之后候选：SSR / 组件级 TestBed / i18n 剩余语言 / 文档英文 / 首屏预算 728 → 500 kB。
1. ~~发布 0.4.0~~（已完成 2026-12-25：npm 0.4.0、tag `v0.4.0` → `2525202`、`verify:published` 12 项通过、Pages 已部署）。
2. **SSR / 水合**：TIcon 已有 `typeof document` 守卫（SSR 下返回空），但整库 SSR 未做完；弹层 / 测量 / 服务式 API 直接访问 document/window。
3. **组件级 TestBed / 更多单测**：当前 218 个 case 都是纯逻辑；组件级 DOM 测试未起步（Vitest include 已就绪，可能需要 `@analogjs/vitest-angular` 或 jsdom 方案，先在沙箱外调研）。
4. **i18n**：目前只有 zh_CN / en_US 完整；新增 key 在其余 6 个语言包回退 zhCN（arKW/itIT/jaJP/koKR/ruRU/zhTW）。可补译文或接入翻译流程。
5. **文档站**：正文英文（目前只有外壳/导航/API 表）；首屏预算 500 kB（当前 728 kB）；页内浏览器 DOM 体积 / icon chunk 等。
6. **Table 已知偏差**：原生拖拽无 SortableJS 动画/ghost/onMove；树形行拖拽未实现；`edit.on` / `abortEditOnEvent` 未实现；`(validate)` 在每次单元格校验后发（上游只在实例方法）；`dragSortOptions` 只支持子集。
7. 其它：统一弹层栈（Dialog/Drawer/Message/Notification 的 z-index 与滚动锁做过，但跨组件栈仍未完全验收）；ColorPicker 渐变/吸管；等等。完整“候选、不做”清单见 `docs/archive/handoff-history.md` 里对应轮次。

## 10. 快速上手清单（新电脑 / 新 harness）

1. `git clone` → `git switch dev` → `pnpm install` → `pnpm test`（应为 218 passed）。
2. 读本文件 §0–§1、`HANDOFF.md`、`README.md`。别先读 `docs/archive/`（过时）。
3. 想跑起来看：`pnpm start`（4280）或 `--port 4301`；要跑 QA：见 §5（需要 Edge；Windows 上 `scripts/headless-edge.mjs` 会用系统 Edge）。
4. 改任何组件前先 `pnpm verify:session -- TXxx` 确认基线绿；改完再跑一次 + `pnpm test`。
5. 提交前 `git status` 确认没有 `.local-cache` / 临时文件入库（.gitignore 已覆盖）。push 后用 GitHub Actions API 看 CI（§8）。
6. 要发版：§7；npm 凭据不在时先问用户（前两次由用户手动发布）。
