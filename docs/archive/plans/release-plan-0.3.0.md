# 发布线计划：0.3.0（D1 审计 + 准备）

> 2026-12-02，D 线（发版线）D1 交付。范围：发布链审计、`publish-all.mjs` 前置校验增强、
> `scripts/consumer-smoke.mjs`、Release workflow 加固，以及 0.3.0 的版本策略 / 检查表 / 回滚 / 兼容矩阵。
>
> 本文件只做记录与提案：**不改任何版本号，不动组件源码，不执行构建与发布**。
> 版本号、CHANGELOG 日期、tag 由 lead 在发布批次统一处理。

> **已发布（2026-12-15）**：用户手动发布 npm `0.3.0`（`@tdesign-ng/styles` / `icons` / `components` 三包均为 0.3.0，
> `latest` 均为 0.3.0，peers 已核对）；tag `v0.3.0` → `834a97d`（annotated tag；`main` / `dev` 同一提交），
> GitHub Pages 部署成功；consumer-smoke **19 / 19+router / 20 / 21 / 21+router** 全部通过。
> 本文件自此作为 0.3.0 的历史记录保留；下一版本见 [`release-plan-0.4.0.md`](../../plans/release-plan-0.4.0.md)。

## 0. 结论（先看这五条）

1. **0.3.0 取 minor**：`0.x` 阶段 `minor` 允许破坏性变更，本次既有 API 新增（Menu/BreadcrumbItem 路由能力、
   日期/表格/树系列补全）也可能有签名调整，`patch` 装不下。细则见 §5。
2. **旧 peer 校验在 0.x 上是坏的**：`stylesPeer.includes('^' + major)` 只比 major，`^0.2.0` 会把 `0.3.0`
   判成匹配。这条已在本批修成真正的 semver 判定（含 31 个 case 自测），否则 0.3.0 会带着不匹配的
   peer 发出去，消费端 ERESOLVE。详见 §2.2、§6.1。
3. **新增 `@angular/router` peer 必须进 Upgrade notes**：`>=19.0.0 <24.0.0`，与其它 `@angular/*` 写法统一；
   只有用到 Menu / BreadcrumbItem 路由能力的项目才必须安装，但说明里要写清楚，见 §5.3、§7。
4. **发布链现在会自己挡住四类事故**：版本不一致、CHANGELOG 缺小节、styles peer 不覆盖待发版本、
   lockfile 不同步；workflow 真发布前还会硬失败于「tag 已存在」。清单见 §2.2、§3。
5. **发完必须跑 consumer-smoke**：文档站走 tsconfig paths 消费源码，**不会**发现「装上去不对」的问题
   （0.1.1 的样式漏引就是这么漏的）。矩阵至少覆盖 19/20/21 各一次 + 一次 `--router`，见 §8。

---

## 1. 现状快照（2026-12-03 复核）

| 项 | 值 | 来源 |
| --- | --- | --- |
| 三包版本 | 全部 `0.2.0`（styles / icons / ng-components 源清单与 dist 清单的**版本号**一致） | 三个 `package.json` |
| dist 清单新鲜度 | 已同步：`packages/dist/components/package.json` 也带 `@angular/router` peer（与源清单一致）。之后若再改清单而不重建，parity 校验会挡住 | `scripts/publish-all.mjs` 的 parity 校验 |
| node / npm / pnpm | `22.23.4` / `10.9.9` / `12.11.2` | `node -v` 等 |
| 锁文件 | `pnpm-lock.yaml` lockfileVersion 9.0；Angular 19.2.19，CDK 19.2.0 | `pnpm-lock.yaml` |
| git tag | `v0.1.1`、`v0.2.0`（**没有 `v0.1.0`**） | `git tag --list` |
| CHANGELOG 小节 | `0.2.0`（2026-11-28）、`0.1.1`（2026-11-24）、`0.1.0`（2026-11-24）；D3 已把 `0.3.0` 正文定稿（标题仍 `- 待定稿`，等发布日期） | `CHANGELOG.md` |
| 构建链 | `build:packages` = styles → icons(ng-packagr) → components(ng-packagr) → bridge 资产 | 根 `package.json` |
| 发布链 | `publish-all.mjs` 顺序 styles → icons → components | `scripts/publish-all.mjs` |
| 单测 | `vitest run`，范围 `packages/ng-components/src/**/*.spec.ts`（node 环境纯逻辑单测） | 根 `package.json` / `vitest.config.ts` |
| CI | `.github/workflows/ci.yml`（D4 新增）：push `dev`/`main` + PR → install → `pnpm verify` → `pnpm test` → `pnpm build:lib` | `.github/workflows/ci.yml` |

### 1.1 依赖 / peer 自洽性

| 包 | dependencies | peerDependencies | 备注 |
| --- | --- | --- | --- |
| `@tdesign-ng/styles` | 无 | **无**（纯 less/css 资源包） | 消费端自己装；components 侧用 peer 约束它 |
| `@tdesign-ng/icons` | `tslib ^2.3.0` | `@angular/core >=19.0.0 <24.0.0` | 与其它包写法一致 |
| `@tdesign-ng/components` | `qrcode ^1.5.4`、`tslib ^2.3.0` | `@angular/cdk`、`@angular/common`、`@angular/core`、`@angular/forms`、**`@angular/router`** 全部 `>=19.0.0 <24.0.0`；`@tdesign-ng/styles ^0.2.0` | `qrcode` 在 `ng-package.json` 的 `allowedNonPeerDependencies` 里，非 peer 是刻意的 |

自洽性结论：

- **`@angular/*` 五条 peer 写法统一**，都覆盖 19/20/21，且都到 `<24.0.0`。`publish-all.mjs` 现在会逐条校验
  「写法完全等于 `>=19.0.0 <24.0.0`」+「真的覆盖 19/20/21」，防手滑写成 `^19.0.0`。
- **`@tdesign-ng/styles` 必须随版本 bump 同步**：现在是 `^0.2.0`，0.x 的 caret 只覆盖同一 minor，
  0.3.0 发布前必须改成 `^0.3.0`，否则新校验会直接挡下（这是本次最重要的一条人工动作）。
- `@angular/cdk` 是**运行时真依赖**（Popup/Dialog/Drawer/Tooltip/ImageViewer 用 Overlay，Breadcrumb/Avatar/Loading
  用 Portal，Dialog/Drawer/ImageViewer 用 A11y，Typography 用 Clipboard），放 peer 正确。
- components 的 devDependencies 里同时钉了 `@angular/cdk 19.2.0` 与 `@angular/router ^19.2.0`：
  编译基于 Angular 19 API，这是兼容矩阵的「基线」而不是承诺。

### 1.2 `@angular/cdk` 的 peer 范围 vs README 承诺

| 说法 | 出处 | 现状 |
| --- | --- | --- |
| 「`@angular/cdk` peer 放宽为 `>=19.0.0 <24.0.0`，在 Angular 19/20/21 项目里都能装」 | `CHANGELOG.md` 0.1.0 小节 | 与 `package.json` 一致 |
| 「见根 `README.md` 的『安装』一节：`@angular/cdk` 的 peer 范围是 `>=19.0.0 <24.0.0`，Angular 19/20/21 都不该报 ERESOLVE」 | `RELEASING.md`（D1 前的第 93 行，本批已删掉这个指向） | **README 里已经没有这句话了**（现在只有安装命令与两行样式引入） |

**结论（会误导使用者）**：兼容承诺目前只存在于**历史 CHANGELOG** 与 `RELEASING.md` 的指向里，README 的
「安装」一节没有写 peer 范围、没有写 19/20/21、也没有写 `@angular/router`。

**lead 已拍板：选 A（D2 落地）**——兼容矩阵写进 `RELEASING.md`（19/20/21 支持、22/23 best-effort），
README 保持精简、不加长表格，同时删掉 `RELEASING.md` 里「见 README 安装一节」的指向。

另外，`>=19.0.0 <24.0.0` **实际允许 Angular 22/23**，而仓库只在 19 上构建、CI 不跑 20/21。
按 lead 决定：文档明确写「19/20/21 支持（发布批次用 consumer-smoke 验证）、22/23 best-effort 未验证」，
不排期 22/23 冒烟；否则 npm 放行 + 用户以为支持 = 误导。

---

## 2. 发布链审计

### 2.1 流程与产物

```
pnpm run release            → node scripts/publish-all.mjs
  ├─ [D1 新增] 发布前置校验（版本 / CHANGELOG / styles peer / Angular peer / lockfile / tag 探测）
  ├─ pnpm run build:packages（styles → icons → components → bridge 资产）
  ├─ [D1 新增] 产物清单校验（dist 版本 == 源版本、name / private、styles peer）
  ├─ npm whoami（dry-run 跳过）
  ├─ 每包 npm pack --dry-run --json → 必备文件 + README + LICENSE
  └─ 每包 npm publish --access public [--dry-run] [--otp]（已发布版本自动跳过）
```

三包产物目录：styles 与源码同目录（`packages/styles`）；icons / components 在 `packages/dist/*`（ng-packagr 产出，
`.gitignore` 忽略，CI 每次重建）。components 的 `bridge.less` / `bridge.css` / `bridge.min.css` 由
`scripts/build-components-assets.mjs` 额外写进 dist，并给 dist 清单补 3 个 subpath export。

### 2.2 `publish-all.mjs` 校验项：原有 vs D1 后

| # | 校验 | D1 前 | D1 后 | 失败时的报错是否指出「改哪里」 |
| --- | --- | --- | --- | --- |
| 1 | 三包版本一致 | ✅ 读 styles 源 + icons/components dist | ✅ 读**三个源清单**，合法 semver + `name` + `private` 校验，报错列出三个文件路径 | 是 |
| 2 | 源版本 vs 构建产物版本 | ❌ 只有 styles 是源=产物，icons/components 旧产物会被「一致地旧」蒙混 | ✅ 构建后逐个比对 dist 版本 == 源版本 | 是（提示重跑 build） |
| 2b | 产物清单的依赖/peer 与源清单一致 | ❌ 不查：给源 `package.json` 加了 peer（例如 `@angular/router`）但没重建时，版本号没变、只比版本查不出来 | ✅ 比对 `dependencies` / `peerDependencies` / `publishConfig`（忽略 key 顺序），dist 少一个 peer 直接失败 | 是（提示重跑 build） |
| 3 | components 的 styles peer 覆盖待发版本 | ⚠️ 只比 `^<major>`，0.x 上 `^0.2.0` 会放行 `0.3.0` | ✅ 真 semver 判定（`^ ~ = >= <= <`、x 范围、`||`），不认识的写法直接失败 | 是（给出应改成 `^<version>`） |
| 4 | `@angular/*` peer 写法统一 | ❌ 不查 | ✅ 逐条等于 `>=19.0.0 <24.0.0`，并验证覆盖 19/20/21（源清单 + 产物清单都查） | 是 |
| 5 | CHANGELOG 有对应版本小节 | ❌ 不查（版本 bump 后可以发无说明版本） | ✅ 小节存在、正文非空、可见正文无 TODO/待补/占位（HTML 注释除外）；标题写了非日期后缀（如「待定稿」）直接失败，完全没写日期只告警；重复小节也报错 | 是（给出小节与链接模板） |
| 6 | `pnpm-lock.yaml` 与包清单同步 | ❌ 只靠 CI `--frozen-lockfile` 兜底 | ✅ 文本解析三个 importer 的 name→specifier，双向比对（多声明 / 少声明 / 范围不一致） | 是（提示 `pnpm install --lockfile-only`） |
| 7 | tag 是否已存在 | ❌ 不查 | ⚠️ 本地只探测并告警（离线/沙箱常见，失败即跳过）；CI 真发布硬失败 | 是 |
| 8 | 产物是否落盘 | ⚠️ 只 `existsSync(pkg.dir)` | ✅ 逐个必备文件在 npm pack 前先查，错误信息指向 `build:packages` | 是 |
| 9 | npm 认证 | ✅ dry-run 跳过；否则 `npm whoami` | 不变（CI 的真发布 token 校验在 workflow 里） | 是 |
| 10 | 产物文件清单 | ✅ `npm pack --dry-run --json` → 必备文件 + README + LICENSE；沙箱 EPERM 时 dry-run 跳过并提示 | 不变 | 是 |
| 11 | 已发布版本自动跳过 | ✅ `npm view <pkg>@<version>` | 不变 | — |

仍然**没做**（有意留到 D2/D3 或人工）：

- 不校验「不该出现的文件」（例如误带 `*.map`/测试夹具/体积暴涨），只校验必备文件在不在；
- 不校验 CHANGELOG 正文是否写全（只挡空小节与占位符）；
- 不跑 `check:api` / `check:align` / `check:demos`（发布链只保证「产物能装」，不保证「内容对」）；
- 不做 provenance 的本地校验（本地发布没有 OIDC，provenance 只在 CI 生成）。

### 2.3 `release.yml` / `pages.yml` 审计

| 维度 | `release.yml` | `pages.yml` |
| --- | --- | --- |
| 触发 | 仅 `workflow_dispatch`（`dry_run` 默认 `true`） | `push: branches: [main]` + `workflow_dispatch` |
| 并发 | `group: release`，`cancel-in-progress: false`（排队不取消） | `group: pages`，`cancel-in-progress: true`（只留最新） |
| 权限 | `contents: read`、`id-token: write`（provenance） | `contents: read`、`pages: write`、`id-token: write` |
| secrets | `NPM_TOKEN`（Automation / bypass 2FA token） | 无 |
| 前置 | pnpm 版本读根 `packageManager` 字段（12.11.2） | **硬编码 `version: 12.11.2`**，与 release 的取值方式不一致 |
| 关键步骤 | D1 前：checkout → pnpm → node22(cache) → install --frozen-lockfile → 打印版本 → release:check 或 release（带 `NPM_CONFIG_PROVENANCE=true`）。D1 新增：前置校验、tag 校验、token 校验（见下） | checkout → pnpm → node22(cache) → install → `build:docs:pages` → SPA fallback → configure-pages → upload → deploy |
| 部署环境 | 无 | `environment: github-pages`（Pages 官方模板） |

provenance 的前置条件（逐条核对）：

1. `permissions.id-token: write` ✅；
2. 仓库 public ✅（README 的线上文档站是 `*.github.io`，仓库按公开维护）；
3. `repository` 字段与 GitHub 仓库一致 ✅（三个包都是 `git+https://github.com/yuanyong129/tdesign-ng.git`）；
4. `NPM_CONFIG_PROVENANCE=true` ✅；
5. npm ≥ 9.5（Node 22 自带 npm 10.9.9 ✅）；
6. **真发布必须有 `NPM_TOKEN`**：D1 前 workflow 不检查，token 缺失时会在最后一个 PUT 才 401/403；
   D1 后新增「真发布前置条件」步骤，缺 token 直接中止并说明去哪配。
7. `--access public` 由 `publish-all.mjs` 固定传入 ✅；`publishConfig.access: public` 三包都有。

D1 对 `release.yml` 的改动（**没有新增任何自动发布触发条件**）：

- 新增「打印环境」（node/npm/pnpm 版本，provenance 排障需要）；
- 新增「读取待发布版本」→ 统一用 step output 传给后续步骤；
- 新增「发布前置校验」：`node scripts/publish-all.mjs --preflight`（dry-run 也跑，失败即中止）；
- 「校验 tag 未被占用」从 **warning 改为真发布硬失败**（dry-run 仍只告警）；用 `git ls-remote --exit-code`；
- 新增「真发布前置条件」：`dry_run == false` 时校验 `NPM_TOKEN` 非空；
- 新增 `timeout-minutes: 30`。

`pages.yml` 的问题（D1 不改，属文档站线 / lead）：

- pnpm 版本写死 12.11.2，与 release.yml 的「读 packageManager」两套来源，升级时会漂移；
- 文档站**直接消费源码**（tsconfig paths），所以它永远发现不了「发布后的包装不上」——这是 consumer-smoke 存在的理由；
- 版本号进文档页头/页脚，`push main` 就会重建：如果先 bump 版本再 push、而 npm 还没发，线上会短暂显示「0.3.0」
  而 npm 还是 0.2.0。**建议顺序：先发 npm → 再打 tag → 最后 push main（含版本号提交）**。

### 2.4 CHANGELOG 与版本号对应关系

| 版本 | CHANGELOG 小节 | 日期 | tag | 结论 |
| --- | --- | --- | --- | --- |
| 0.1.0 | ✅ `## [0.1.0]`（首个公开预发布） | 2026-11-24 | ❌ **无 `v0.1.0`** | 小节存在，但底部链接 `releases/tag/v0.1.0` **404** |
| 0.1.1 | ✅ `## [0.1.1]`（styles 漏引修复） | 2026-11-24 | ✅ `v0.1.1` | 完整；同日两次发版，合理（首发后当天修样式） |
| 0.2.0 | ✅ `## [0.2.0]`（功能补齐汇总） | 2026-11-28 | ✅ `v0.2.0` | 完整；含 Upgrade notes（styles peer `^0.2.0`） |
| 0.3.0 | ✅ 正文已定稿：`## [0.3.0] - 待定稿`（D3 写入全部已合并批次，正文无占位；顶部有面向使用者的概述） | — | — | 等 lead 确认发布日，把标题改成 `YYYY-MM-DD` 即可发布 |

要点：

- 小节顺序、日期、链接总体符合 Keep a Changelog；0.2.0 的 Upgrade notes 写法可以照抄；
- 唯一硬伤是 **0.1.0 的 release 链接没有对应 tag**（`git tag --list` 只有 v0.1.1 / v0.2.0）。两条路：
  a) 给 0.1.0 的发布提交补一个**回溯 tag**（`git tag v0.1.0 <0.1.0 的 commit>`），历史完整；
  b) 把链接改成 `compare/v0.1.0...` 之类的非 tag 链接，或直接删掉这行链接。
  **lead 已拍板（D2 落地）**：选「改链接、不补回溯 tag」（补 tag 等于伪造历史），
  链接改成 npm 版本页 `https://www.npmjs.com/package/@tdesign-ng/components/v/0.1.0`
  —— 真实可访问，也不依赖 git 历史。
- 版本号对应关系在 0.1.x / 0.2.0 上是「CHANGELOG 小节 = 三包 version = tag」一一对应的，没有发现串号。

---

## 3. D1–D3 实施：新增校验与脚本

### 3.1 `scripts/publish-all.mjs`

新增 `--preflight`：只跑前置校验（不构建、不打包、不发布），供 CI 与本地快速自检。
正常流程（dry-run 或真发布）也会在构建前先跑同一组校验。

```
node scripts/publish-all.mjs --preflight      # 只校验，退出码 0/1
pnpm run release:check                         # = node scripts/publish-all.mjs --dry-run
pnpm run release                               # 真发布
```

> 建议 lead 在根 `package.json` 加一条别名（根清单归 lead，D 线不改）：
> `"release:preflight": "node scripts/publish-all.mjs --preflight"`，这样 CI 与本地都可以写 `pnpm release:preflight`。

退出码：`0` = 校验 / 构建 / 打包 / 发布全部通过；`1` = 任一环节失败（`fail()` 统一 `process.exit(1)`）。

新增校验（默认在 dry-run 下同样执行）：

1. 三个源 `package.json`：`version` 一致、合法 semver、`name` 匹配、非 `private`；
2. `CHANGELOG.md`：存在 `## [<version>]` 小节、正文非空、可见正文无 `TODO/待补/待填写/占位`（HTML 注释不算）；
   标题后缀不是日期（如「待定稿」）直接失败，完全没写日期只告警；重复小节报错；
3. `@tdesign-ng/styles`：components 的**源清单与产物清单**都必须放在 `peerDependencies`（放 dependencies 直接失败），
   且范围必须按 semver 真正覆盖待发版本（不再只看 major）；
4. `@angular/*` peer：统一 `>=19.0.0 <24.0.0`，且覆盖 Angular 19/20/21；
5. `pnpm-lock.yaml`：解析三个 importer 的 `name → specifier`，与清单双向比对；
6. tag 探测：`git ls-remote --tags origin refs/tags/v<version>`，有输出则告警（本地不阻断）；
7. 构建后：dist 清单 `version` 必须等于源版本、`name` 匹配、非 private；
8. 构建后：dist 清单的 `dependencies` / `peerDependencies` / `publishConfig` 必须与源清单一致
   （改了 `package.json` 忘记重建时，dist 会少一个新 peer —— 本批新增 `@angular/router` 就属于这种，
   版本号没变，只比版本号是查不出来的）；
9. `npm pack` 之前：必备产物文件逐个落盘检查（找不到就提示先跑 `pnpm run build:packages`）。

### 3.2 `scripts/consumer-smoke.mjs`（新增）

在临时目录里真的装一次包并 `ng build`，把「装上去对不对」变成一条可复跑的命令。

```
# 演练（默认）：只打印命令与要写的文件，不装包、不构建
node scripts/consumer-smoke.mjs
node scripts/consumer-smoke.mjs --version=all --router --style-mode=css

# 真跑（由 lead 在普通终端执行）
node scripts/consumer-smoke.mjs --version=all --run
node scripts/consumer-smoke.mjs --version=19 --router --run
```

| 参数 | 说明 |
| --- | --- |
| `--run` | 真正执行；不加则只演练 |
| `--version=19\|20\|21` | 主版本，可 `19,20` 或 `all`；默认 19 |
| `--router` | `ng new --routing`，生成带 `app.routes.ts` + `provideRouter` + `<router-outlet>` 的工程（验证 `@angular/router` peer） |
| `--style-mode=import` | 默认，`src/styles.less` 里 `@import '@tdesign-ng/styles/index.less'` + `bridge.less`（README 写法） |
| `--style-mode=css` | 往 `angular.json` 的 `styles` 数组插两条预编译 CSS（不用 less 的项目） |
| `--tarball-dir=<dir>` | 复用已有 tarball，跳过 `npm pack` |
| `--work-dir=<dir>` | 改临时目录基址（默认 `.local-cache/consumer-smoke`） |
| `--keep` | 成功后也保留工程（失败时一定保留） |

流程：`npm pack` ×3（真实产物，不走 registry）→ 把 `@angular/cli@<major>` 装进 `.local-cache/consumer-smoke/cli-ng<major>/`
（每个主版本只装一次；不用 npx：受限环境下 npx 解析不到自己的 `ng` bin）→ 用它 `ng new`（standalone + less + `--skip-install`）
→ 写页面（TButton + TInput；路由模式把页面放进路由组件并保留 `<router-outlet>`）→
`npm install @angular/cdk@<major>` +（路由模式）`@angular/router@<major>` + 三个 tarball → `npm run build` →
断言：产物 JS 含 `t-button`、产物 CSS 含 `.t-button--variant-`（0.1.1 的回归点）与 `t-button` 宿主选择器（bridge）。

`--router` 的额外断言（D3 复核后补齐）：`@angular/router` 必须出现在工程 `package.json`、`node_modules/@angular/router`
存在且主版本等于所选 Angular 主版本（components 的 router peer 真的被满足）；产物 JS 里能找到 `router-outlet`
就再确认「路由页进了 bundle」，找不到只提示不失败（压缩配置差异）。

退出码：`0` = 演练计划打印成功 / 真实冒烟全部通过；`1` = 冒烟失败（命令非零、产物缺失、断言不过）；
`2` = 参数或前置条件错误（未知 `--version`、tarball 缺失、发布产物没构建）。

临时目录全部在 `.local-cache/consumer-smoke/`（已 gitignore）；tarball 在 `<base>/tarballs/`，工程在
`<base>/ng<major>/`。成功默认清理工程目录（tarball 保留，可 `--tarball-dir` 复用），失败保留工程并打印路径。

> 运行环境提醒：**受限沙箱（workspace-write）**里 `npm install` 的生命周期脚本与 `ng build` 内部的 esbuild
> 都会 `spawn EPERM`（子进程管道被禁）；这种会话只能用 `--ignore-scripts` + 直接编译 `styles.less` 做替代验证。
> **full-access 会话或 CI 可以完整运行**（D4 的 ci.yml 就是这类环境）。

### 3.3 `scripts/bump-version.mjs`（新增）

一条命令做完版本批次，避免手改漏 peer：

```bash
node scripts/bump-version.mjs --version=0.3.0            # 默认演练：只打印 4 处变更
node scripts/bump-version.mjs --version=0.3.0 --write    # 真正写入
```

- 改 4 处：三个 `package.json` 的 `version` + components 的 `@tdesign-ng/styles` peer → `^<version>`；
- 校验：`--version` 合法、三包当前版本一致、目标必须**大于**当前（拒绝同版本 / 降级）、
  `CHANGELOG.md` 已有目标版本小节且正文非空（没有就打印待补模板；「待定稿」标题只告警，preflight 会拦）；
- 只写文件：不跑 `pnpm install`、不构建、不发布；写完提示下一步（lockfile → preflight → build → smoke）；
- 退出码：`0` 成功 / 演练，`1` 仓库状态或写入失败，`2` 参数错误。

---

## 4. 0.3.0 发布前 checklist（可勾选）

顺序：版本 → CHANGELOG → 单测 → preflight → 构建 → consumer-smoke → 发布 → tag → 线上验证。
🔒 = lead 执行（D 线不构建、不发布、不打 tag）；其余任何有仓库权限的人都能跑。

### 4.1 版本

- [ ] 确认 0.3.0（minor）；本轮无破坏性变更，只有 TreeSelect `change.trigger` 的枚举扩展（向后兼容）。
- [ ] 先有 CHANGELOG 小节（`bump-version.mjs` 会校验它存在），再跑：
      `node scripts/bump-version.mjs --version=0.3.0`（演练看 4 处变更）→ 加 `--write` 落盘。
      脚本会改三个 `version` + components 的 `@tdesign-ng/styles` peer → `^0.3.0`，并拒绝降级 / 同版本。
- [ ] 🔒 `pnpm install --lockfile-only` 并提交 `pnpm-lock.yaml`（bump 脚本不跑 install）。
- [ ] 🔒 `pnpm run build:packages`（或随 `release:check` 一起），让 `packages/dist/*` 同步新 peer。

### 4.2 CHANGELOG

- [ ] 标题 `## [0.3.0] - 待定稿` 改成真实日期 `YYYY-MM-DD`（preflight 会拒绝非日期标题）。
- [ ] 正文已定稿（D3）：确认没有「占位 / TODO」残留（preflight 也会查），概述与 Upgrade notes 齐全。
      核对项：Menu/BreadcrumbItem 路由、DatePicker、DateRangePicker、TimePicker、TreeSelect、Tree、Upload 七个组件条目，
      外加文档站与发布链两节。
- [ ] Upgrade notes 三条齐全：`@angular/router` 新 peer、TreeSelect `trigger` 枚举扩展、styles peer `^0.3.0`。
- [ ] 文件底部有 `[0.3.0]: .../releases/tag/v0.3.0`（打 tag 后链接才生效）。

### 4.3 单测（preflight 之前）

- [ ] 🔒 `pnpm test`（= `vitest run`）全绿。范围见 `vitest.config.ts`：
      `packages/ng-components/src/**/*.spec.ts`，node 环境纯逻辑单测；组件行为仍靠文档站实拍与 `verify:session`。
- [ ] 单测失败不进入 preflight：先在本地修复，不要在发布批次里跳过用例（CI 的 `pnpm test` 同样会拦）。
- [ ] 同一条命令也是 `.github/workflows/ci.yml` 的固定步骤：dev / main 的 push 与 PR 都会先跑它。

### 4.4 前置校验

- [ ] `node scripts/publish-all.mjs --preflight`（根 `package.json` 有 `release:preflight` 别名，也可以
      `pnpm release:preflight`）全绿。预期：三包版本一致、CHANGELOG 日期有效且无占位、styles peer 覆盖 0.3.0、
      `@angular/*` 五条 peer 统一、lockfile 同步。tag 探测显示「跳过」是环境问题（离线/凭据），不是失败。

### 4.5 构建

- [ ] 🔒 `pnpm run release:check` 全绿：构建三个包 + dist 版本 / 清单 parity + 三包 `npm pack --dry-run`。

### 4.6 consumer-smoke

- [ ] 🔒 `node scripts/consumer-smoke.mjs --version=all --run`
- [ ] 🔒 `node scripts/consumer-smoke.mjs --version=19 --router --run`
- [ ] 🔒 （可选）`node scripts/consumer-smoke.mjs --version=19 --style-mode=css --run`

### 4.7 发布

- [ ] 发布时由发布人**确认凭据**：Actions 需要 `NPM_TOKEN`；本地需要 OTP 或 bypass-2FA token。
      文档与脚本都不假设 CI 已经配好 token。
- [ ] 🔒 Actions 优先（唯一有 provenance 的路径）：Release → Run workflow → `dry_run` 取消勾选。
- [ ] 🔒 备选：本地 `pnpm run release -- --otp=<code>`。

### 4.8 tag

- [ ] 🔒 发布成功后：`git tag -a v0.3.0 -m "0.3.0" && git push origin v0.3.0`。
- [ ] tag 名必须等于 components 的 `version`；CI 真发布前会拒绝已存在的 tag。

### 4.9 线上验证

- [ ] `npm view` 三个包版本都是 0.3.0。
- [ ] `npm view @tdesign-ng/components peerDependencies --json`：styles 是 `^0.3.0`，`@angular/router` 在。
- [ ] npm 页面 Provenance 徽章（Actions 发布）、README 渲染正常。
- [ ] 文档站（push main 后）页头/页脚版本号是 0.3.0，深链接可打开。
- [ ] 需要时用**线上包**再复核一次：`node scripts/consumer-smoke.mjs --version=19 --run`
      （用 npm 上的包而不是本地 tarball 的话，把三条 tarball 依赖换成 `@tdesign-ng/*@0.3.0`）。

---

## 5. 0.3.0 版本策略

### 5.1 minor 还是 patch（已拍板：0.3.0 minor）

**结论：`0.3.0`（minor）**，lead 已确认。理由：

1. `CHANGELOG.md` 已声明 `0.x` 阶段 `minor` 可能带破坏性变更、`patch` 只修 bug；
2. 自 0.2.0 以来的改动是「能力补齐」为主（日期/树/上传/穿梭的深度债、Menu 与 BreadcrumbItem 的路由能力、
   表格与选择线），新增了 input/output，按 0.x 语义就是 minor；
3. **本轮确认没有删除 / 重命名 input/output**；唯一兼容性注意点是 TreeSelect 的枚举扩展
   （`change.trigger` 新增 `tag-remove` / `backspace`、`change` 载荷新增 `e`），后面向兼容但必须写进 Upgrade notes；
4. patch（`0.2.1`）只留给「0.3.0 发布后发现的单点 bug」的快速修复。

降级条件：如果发布批次最终只剩 bugfix（没有任何新 input/output、没有默认值变化），再考虑 `0.2.1`；
但按当前团队排期，0.3.0 更符合实际内容。

### 5.2 升级说明（Upgrade notes）必须写到的点

1. **`@angular/router` 成为 peer**（`>=19.0.0 <24.0.0`）：
   - 使用 `TMenuitem` 的 `to` / `replace` / `routerLink`、`TBreadcrumbItem` 的 `to` / `replace` 的项目，
     必须安装 `@angular/router`（Angular 应用多数已有，但要写清楚）；
   - 不使用的项目不必为它做额外配置，但 npm 7+ 会自动尝试装 peer，写清「这是 peer，不是运行时硬依赖」。
2. **TreeSelect 的 `change.trigger` 枚举扩展（向后兼容）**：新增 `tag-remove` / `backspace`，
   `change` 载荷新增 `e`。按 `trigger` 穷举分支的代码要补两个枚举值，否则可能落到默认分支。
3. **`@tdesign-ng/styles` peer 变成 `^0.3.0`**：消费端三个包必须同版本升级，否则 ERESOLVE；
   `^0.2.0` 不再覆盖新版本（0.x 的 caret 只到下一个 minor）。
4. 逐个列出 **破坏性变更**：input/output 重命名或删除、默认值变化、事件上下文结构变化
   （`align-check` 的 diff 与公开 d.ts 的 diff 都可以拿来核）。本轮为空，但要写明「本轮无破坏性变更」。
5. 若收紧了任何 peer 范围（例如将来把 `<24.0.0` 改成 `<22.0.0`），单独一条说明。
6. 明确 **仍未实现** 的上游能力（沿用 0.2.0 的写法：ConfigProvider 的 `prefix/attach/animation` 等），
   避免新增配置被误读成「已支持全部上游行为」。
7. 文档站 / 示例中的 API 变化（如果 demo 有改），给出一句「示例已同步」。

### 5.3 版本号与 peer 的联动（最容易漏）

| 文件 | 0.2.0 | 0.3.0 应为 |
| --- | --- | --- |
| `packages/styles/package.json` `version` | 0.2.0 | 0.3.0 |
| `packages/icons/package.json` `version` | 0.2.0 | 0.3.0 |
| `packages/ng-components/package.json` `version` | 0.2.0 | 0.3.0 |
| `packages/ng-components/package.json` `peerDependencies["@tdesign-ng/styles"]` | `^0.2.0` | **`^0.3.0`** |
| `packages/ng-components/package.json` `peerDependencies["@angular/router"]` | 已加 | 保持 `>=19.0.0 <24.0.0` |

以上 5 项任一漏改，`node scripts/publish-all.mjs --preflight` 都会失败并指出具体文件。

---

## 6. 发布后验证与回滚

### 6.1 发布后验证（必做）

```bash
# 1) 三个包版本一致
npm view @tdesign-ng/styles version
npm view @tdesign-ng/icons version
npm view @tdesign-ng/components version

# 2) peer 与依赖面正确（重点看 styles 是否 ^0.3.0、router 是否在）
npm view @tdesign-ng/components peerDependencies --json

# 3) provenance（CI 发布才有）
npm view @tdesign-ng/components --json | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>console.log(JSON.parse(s).dist))"

# 4) 空工程安装（consumer-smoke 已覆盖，手工也可）
mkdir -p .local-cache/td-check && cd .local-cache/td-check
npm init -y && npm i @tdesign-ng/components@0.3.0 @tdesign-ng/styles@0.3.0 @tdesign-ng/icons@0.3.0 @angular/cdk@19
```

另外确认：npm 页面 README 渲染正常、Provenance 徽章出现、`docs` 站点版本号显示 0.3.0。

### 6.2 回滚策略（按事故类型）

| 事故 | 处置 | 注意 |
| --- | --- | --- |
| 只发了 styles 就失败（OTP 过期等） | 带新 OTP 重跑；已发布版本自动跳过 | 不会产生「三包不同版本」的中间态（顺序 + 幂等） |
| 三包都发了，但 consumer 一眼就坏（如 0.1.1 的样式漏引） | 72 小时内且无人依赖：逐包 `npm unpublish <pkg>@0.3.0`；否则立即发 `0.3.1` 修复 | unpublish 会破坏别人 lockfile，能不用就不用；npm 不允许重发同版本 |
| 版本号发错（比如误发 0.4.0） | 无法撤回成低版本；只能发 `0.5.0` 修正，并在 CHANGELOG 说明 | **版本只能往上走**，发之前必须过 §4 检查表 |
| tag 已存在才发现版本没 bump | CI 硬失败；本地脚本会全部「跳过」 | 这正是 D1 把 warning 改成硬失败的原因 |
| tag 打错（指向错误 commit） | 若 npm 未发：删 tag 重打；若 npm 已发：保留 tag，CHANGELOG 记录实际 commit | 已公开的 tag 不移动 |
| 发布后发现某个包产物缺失 | 立即 `npm deprecate <pkg>@0.3.0 "缺文件，用 0.3.1"` + 发 0.3.1 | deprecate 不影响已装用户，但能让新用户避开 |

### 6.3 tag 规则（沿用并收紧）

1. 格式 `v<version>`，且 version 必须等于 `packages/ng-components/package.json` 的 `version`；
2. **发布成功后才打 tag**（顺序：npm → tag → push main）；
3. 建议用 annotated tag：`git tag -a v0.3.0 -m "0.3.0"`；推 tag **不会**触发发布；
4. CI（`release.yml`）真发布前会 `git ls-remote --exit-code` 校验 tag 不存在，已存在直接中止；
5. 开发里程碑不打 tag（记 `docs/plans/milestones.md`）；历史 `v0.4.0-alpha` 已删除，别再引入混用；
6. 0.1.0 缺 tag 的历史问题见 §2.4，处置方案待 lead 拍板。

---

## 7. Angular 19/20/21 兼容矩阵

基线：本仓库用 Angular **19.2.x** 编译（ng-packagr 19、compiler-cli 19.2.0、TypeScript 5.7），
产物是 partial-compiled FESM + `.d.ts`，由消费端 Angular 编译器链接。

| Angular | core / common / forms / router | @angular/cdk | Node 最低 | 验证方式 | 当前状态 |
| --- | --- | --- | --- | --- | --- |
| 19 | 19.x（锁定 19.2.19） | 19.x（devDep 钉 19.2.0） | `^18.19 \|\| ^20.11 \|\| >=22` | `consumer-smoke --version=19`；仓库本地 `build:packages` 即为 19 | ✅ 主要支持路径，构建/文档站都跑在 19 |
| 20 | 20.x | 20.x | `^20.19 \|\| ^22.12 \|\| >=24` | `consumer-smoke --version=20` | ⚠️ 未在 CI 验证，靠冒烟脚本补 |
| 21 | 21.x | 21.x | `^20.19 \|\| ^22.12 \|\| >=24` | `consumer-smoke --version=21` | ⚠️ 未在 CI 验证，靠冒烟脚本补 |
| 22 / 23 | 22.x / 23.x | 22.x / 23.x | 随对应版本 | peer 范围允许但**没有验证** | ⚠️ best-effort，需在文档标注 |

`@angular/router` 兼容行（0.3.0 新增 peer）：

| Angular | `@angular/router` | 验证内容 | 状态 |
| --- | --- | --- | --- |
| 19 | 19.x（devDep `^19.2.0`，lock 19.2.19） | `consumer-smoke --version=19 --router`：`ng new --routing` + `provideRouter` + `<router-outlet>` + `RouterLink` | 待 lead 跑 |
| 20 | 20.x | 同上，`--version=20 --router` | 待 lead 跑 |
| 21 | 21.x | 同上，`--version=21 --router` | 待 lead 跑 |

说明与风险：

- **peer 写法统一**：`@angular/router` 与 cdk/common/core/forms 一样写 `>=19.0.0 <24.0.0`，
  `publish-all.mjs` 会逐条校验写法与覆盖范围；写成 `^19.0.0` 会直接失败。
- **CDK 跨主版本的真实风险点**：Overlay / Portal / A11y / Clipboard 的 API 在 19→20→21 间是稳定的，
  但 `FlexibleConnectedPositionStrategy` 等内部类型出现在公开 `.d.ts` 里（`popup-position.ts`），
  若上游改了类型签名，20/21 的严格模板/类型检查可能报错——这正是 20/21 必须冒烟的原因。
- **router 的兼容风险**：`Router` / `RouterLink` / `ActivatedRoute` 在 19→21 间有 deprecation
  （如 `routerLink` 的写法），MenuItem / BreadcrumbItem 的实现要按最小公共 API 写；冒烟只证明「装得上、编得过」，
  路由跳转行为仍要文档站实拍。
- **Node 版本**：Angular 20/21 要求 Node `^20.19 || ^22.12 || >=24`；本机 22.23.4 ✅。
- **TypeScript**：19 用 5.7、20 用 5.8、21 用 5.9；我们的 `.d.ts` 不发 TS 专属语法，风险低，
  但 20/21 冒烟同时会验证这一点（CLI 自带对应 TS）。

---

## 8. 建议的冒烟矩阵（lead 执行）

```bash
# 覆盖三个主版本的基础模板（每个 ~2-4 分钟，取决于网络）
node scripts/consumer-smoke.mjs --version=all --run

# 路由模板：至少一个主版本（Menu / BreadcrumbItem 的 to/replace/routerLink 依赖它）
node scripts/consumer-smoke.mjs --version=19 --router --run

# 可选：不用 less 的项目（angular.json styles 数组）
node scripts/consumer-smoke.mjs --version=19 --style-mode=css --run
```

判定标准：三条命令都退出码 0，且日志里出现
`✓ Angular <n> 产物自检通过`；失败时工程保留在 `.local-cache/consumer-smoke/ng<n>/`，可直接进去复现。

---

## 9. 决策记录与执行清单

### 9.1 决策记录（lead 已拍板，2026-12-02）

1. **版本号**：`0.3.0`（minor）。本轮无删除 / 重命名 input，唯一提示项是 TreeSelect `change.trigger` 枚举扩展（向后兼容）。
2. **`@angular/router`**：新增 peer；Upgrade notes 明说「用到 Menu / BreadcrumbItem 路由能力需安装」。
3. **README 兼容承诺**：选 A —— 矩阵写进 `RELEASING.md`，README 保持精简（D2 已落地）。
4. **0.1.0 缺 tag**：改链接、不补回溯 tag（已改成 npm 版本页，见 §2.4）。
5. **22/23**：只标注 best-effort，不排期冒烟。
6. **token / 2FA**：文档与脚本不假设 CI 已配 `NPM_TOKEN`；发布时由发布人确认凭据状态。
7. **发布方式**：Actions 优先（唯一带 provenance），本地 OTP 作为备选路径（两条都写进 RELEASING）。
8. **`release:preflight` 别名**：lead 在根 `package.json` 加，D 线不动根清单。

每次发布仍需现场确认（不是长期决策）：谁发起、走哪条路径、token 是否有效、OTP 是否在手。

### 9.2 需要 lead 跑的命令

发布日按 **§10.1 的一页清单**执行（含 `pnpm test`），每步的判定与失败处理见 §10.2。
这里不再重复维护命令列表，避免两处漂移。

### 9.3 D 线本批交付物

| 文件 | 变更 |
| --- | --- |
| `scripts/publish-all.mjs` | 新增 semver 判定、CHANGELOG（日期/占位规则）/ lockfile / Angular peer / 产物版本 / 清单 parity 校验、`--preflight` |
| `scripts/consumer-smoke.mjs` | 新增；默认演练，`--run` 才执行；19/20/21 × router × style-mode；router 模式显式安装并断言 `@angular/router` |
| `scripts/bump-version.mjs` | 新增；默认演练，`--write` 落盘；改三包 version + styles peer，拒降级/同版本，校验 CHANGELOG 小节，不跑 install |
| `.github/workflows/ci.yml` | 新增（D4）：push `dev`/`main` + PR → install → `pnpm verify` → `pnpm test` → `pnpm build:lib`；缓存 align-check 的上游类型快照 |
| `.github/workflows/release.yml` | 前置校验步骤、tag 硬失败、真发布 token 校验、环境打印、timeout |
| `RELEASING.md` | 新校验项、consumer-smoke 用法、bump-version 用法、兼容矩阵（19/20/21 支持、22/23 best-effort）、检查表与回滚 / tag 规则；删掉「见 README 安装」的陈旧指向 |
| `CHANGELOG.md` | 0.3.0 正文定稿（标题仍「待定稿」，等发布日期）：全部已合并批次按组件写实 + 面向使用者的概述 + Upgrade notes，无占位；修正 `[0.1.0]` 链接为 npm 版本页 |
| `docs/plans/release-plan-0.3.0.md` | 本文件（含 §4 可勾选 checklist、§10.1 发布日一页清单、§10.2 分步说明） |

本批**没有**改：`packages/**/package.json`（版本号与 `@angular/router` peer 由 lead 改）、`pnpm-lock.yaml`、
根 `package.json`（测试脚本 `pnpm test` / vitest 与 `release:preflight` 别名由 lead 加）、`README.md`、`HANDOFF.md`、
`docs/plans/` 下别人的文件、`scripts/gen-*.mjs`、`scripts/align-check*`、组件库与文档站源码。

---

## 10. 网络恢复后执行顺序（lead 执行）

> 2026-12-04：GitHub 网络已恢复、Pages 已随 `d1fee2f` 部署；本轮只补发布基础设施，不发布。
> §10.1 是发布日当天照着拷的一页清单，§10.2 是每步的通过标准与失败处理。每步都由 lead 执行。

### 10.1 发布日当天一页清单

```bash
# 0) 起点：dev 干净、已 pull；npm 凭据状态已确认（Actions 需要 NPM_TOKEN）
git status --short && git pull

# 1) 同步 lockfile（bump 只改 version / peer，不碰 lockfile）
pnpm install --lockfile-only

# 2) 版本批次：三包 version + components 的 styles peer → ^0.3.0
node scripts/bump-version.mjs --version=0.3.0 --write

# 3) CHANGELOG 定稿：只改标题这一行
#    ## [0.3.0] - 待定稿   →   ## [0.3.0] - 2026-XX-XX

# 4) 单测（preflight 之前）
pnpm test

# 5) 前置校验
pnpm release:preflight          # = node scripts/publish-all.mjs --preflight

# 6) 构建演练（构建 + dist 版本/清单 parity + 三包 npm pack --dry-run）
pnpm run release:check

# 7) 消费端冒烟（真实装包 + ng build）
node scripts/consumer-smoke.mjs --version=all --run
node scripts/consumer-smoke.mjs --version=19 --router --run

# 8) 真发布：Actions → Release → dry_run 取消勾选（优先，唯一带 provenance）
#    备选（本地，无 provenance）：
#    pnpm run release -- --otp=<code>

# 9) tag（发布成功后）
git tag -a v0.3.0 -m "0.3.0" && git push origin v0.3.0

# 10) 线上验证
npm view @tdesign-ng/styles version
npm view @tdesign-ng/icons version
npm view @tdesign-ng/components version
npm view @tdesign-ng/components peerDependencies --json
```

判定：第 4 / 5 / 6 / 7 步全部 exit 0；第 8 步三包发布成功；第 9 步 tag 指向发布提交；
第 10 步三包均为 0.3.0、styles peer 是 `^0.3.0`、`@angular/router` 在 peer 列表，npm 页面有 Provenance 徽章。

### 10.2 分步说明与失败处理

| # | 步骤 | 命令 | 通过标准 / 失败时怎么办 |
| --- | --- | --- | --- |
| 0 | 提交本轮改动 | `git add` + `git commit`（lead 本地） | 工作区干净后再开始发布流程 |
| 1 | 同步 lockfile | `pnpm install --lockfile-only` | 退出 0；若第 5 步报 lockfile 不同步，在 bump 之后补跑一次 |
| 2 | 版本批次 | `node scripts/bump-version.mjs --version=0.3.0 --write` | 打印并落盘 4 处；拒绝降级 / 同版本 / CHANGELOG 缺小节 |
| 3 | CHANGELOG 日期定稿 | 把 `## [0.3.0] - 待定稿` 改成 `## [0.3.0] - YYYY-MM-DD` | 只改这一行标题；改完 0.3.0 才能过 preflight |
| 4 | 单测 | `pnpm test`（= `vitest run`） | 全绿；失败先在本地修，不要跳过用例（CI 同样会拦） |
| 5 | 前置校验 | `pnpm release:preflight`（或 `node scripts/publish-all.mjs --preflight`） | 全绿：版本一致、CHANGELOG 日期有效、styles peer `^0.3.0`、`@angular/*` 五条 peer、lockfile 同步 |
| 6 | 构建演练 | `pnpm run release:check` | 三包构建 + dist 版本 / 清单 parity + 三包 `npm pack --dry-run` 全过 |
| 7 | 消费端冒烟 | `node scripts/consumer-smoke.mjs --version=all --run` | 19/20/21 全部 exit 0；失败工程保留在 `.local-cache/consumer-smoke/ng<n>/` |
| 8 | 真发布 | Actions → Release（`dry_run` 取消勾选，优先，带 provenance）；备选 `pnpm run release -- --otp=<code>` | 三包 0.3.0 发布成功；OTP 过期可带新码重跑（已发布版本自动跳过） |
| 9 | 打 tag | `git tag -a v0.3.0 -m "0.3.0" && git push origin v0.3.0` | 发布成功后执行；tag 名必须等于 components 的 `version` |
| 10 | 线上验证 | `npm view` 三包版本 / `peerDependencies` + Provenance 徽章 + 文档站版本号 | 三包均 0.3.0；styles peer `^0.3.0`；`@angular/router` 在 peer 列表 |

补充说明：

- 第 1 步按 lead 指定顺序放在 bump 之前（`bump-version` 只改 version 与 peer，不碰 lockfile）。如果 bump 改了
  `@tdesign-ng/styles` 的 peer specifier 导致 lockfile 需要更新，第 5 步的 lockfile 校验会直接报出来，
  这时在 bump 之后补跑一次 `pnpm install --lockfile-only` 再继续。
- 第 3 步只动 0.3.0 标题；不要去改 0.2.0 / 0.1.x 小节（会让当前应当通过的 preflight 变红）。
- 第 4 步单测也在 `.github/workflows/ci.yml` 里固定跑：dev / main 的 push 与 PR 都会先过 `pnpm verify` + `pnpm test`；
  发布前再跑一次是双保险，不是重复劳动（CI 只证明 push 时的状态）。
- 第 8 步优先 Actions：只有 CI 发布带 provenance；本地发布是 CI 不可用时的备选路径。
- 第 9、10 步都依赖 GitHub 网络与 npm registry；网络异常时先重试，不要删 tag 或重发同版本。
- 面向使用者的发布说明（概述）已写在 `CHANGELOG.md` 的 0.3.0 小节顶部，不需要再单独维护一份。
