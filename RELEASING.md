# 发版流程

发的是三个包，顺序由依赖决定：

| 包 | 源目录 | 产物目录（publish 目标） |
| --- | --- | --- |
| `@tdesign-ng/styles` | `packages/styles` | 同源目录（less + 预编译 CSS） |
| `@tdesign-ng/icons` | `packages/icons` | `packages/dist/icons` |
| `@tdesign-ng/components` | `packages/ng-components` | `packages/dist/components` |

`@tdesign-ng/components` 的 `peerDependencies` 里有 `@tdesign-ng/styles`，所以必须先发 styles。

## 本地演练（推荐每次都跑）

改完版本号 / CHANGELOG 后，先跑**不发包、不构建**的前置校验（几秒）：

```bash
node scripts/publish-all.mjs --preflight   # 只跑前置校验，不构建、不打包、不发布
```

它会逐条校验（dry-run 与真发布也会在构建前跑同一组）：

1. 三个源 `package.json` 的 `version` 一致且是合法 semver，`name` 对得上、没有 `private: true`；
2. `CHANGELOG.md` 里有 `## [<version>]` 小节，正文非空；标题后缀必须是 `YYYY-MM-DD`
   （写成「待定稿」会直接失败，完全不写日期只告警）；可见正文里没有 `TODO / 待补 / 待填写 / 占位`
   （HTML 注释里的草稿说明不算）；
3. `@tdesign-ng/styles`：components 的**源清单与发布产物清单**都只能放在 `peerDependencies`，
   且范围要按 semver 真正覆盖待发版本（`^0.2.0` 不包含 `0.3.0`，这条会挡住漏改）；
4. 所有 `@angular/*` peer 写法统一为 `>=19.0.0 <24.0.0`，并验证覆盖 19/20/21；
5. `pnpm-lock.yaml` 的 importers 与三个 `package.json` 的依赖 / specifier 双向一致；
6. 探测 `v<version>` tag 是否已存在于 origin（离线或沙箱里会打印「跳过」，不算失败）。

然后跑完整演练（会构建 + 对三个包各跑一次 `npm pack --dry-run`，但不 publish）：

```bash
pnpm run release:check   # = node scripts/publish-all.mjs --dry-run
```

它在前置校验之后还会：构建三个包 → 校验产物清单（README/LICENSE、FESM、`bridge.*`、vendor）→
校验 dist 清单版本与源版本一致、dist 的 dependencies / peerDependencies 与源清单一致
（改了 `package.json` 忘记重建时，dist 会少一个新 peer）→ 每个包 `npm pack --dry-run` 检查文件列表。

发布批次还要跑单测（CI 的 `ci.yml` 也会在每次 push / PR 时跑，但发布前要在当前工作区再确认一次）：

```bash
pnpm test   # = vitest run，范围见 vitest.config.ts（纯逻辑单测，node 环境）
```

## 真发布

**首选 Actions**（只有 CI 这条路径有 npm provenance）：

```
Actions → Release → Run workflow → dry_run 取消勾选
```

前提：仓库已配置 `NPM_TOKEN`，且**发起前由发布人确认**它存在且未过期——本仓库的文档与脚本都不假设
CI 里一定已经配好（缺 token 现在会在发布前中止，不会等到最后一个 PUT）。

备选：本地发布（没有 provenance，仅用于 CI 不可用或需要 OTP 的场景）：

```bash
npm login                # 需要有 @tdesign-ng scope 的发布权限
pnpm run release         # = node scripts/publish-all.mjs
```

任一校验失败都会整体中止，不会出现「styles 发了、components 没发」的中间态。

> 注意：脚本把 `npm_config_cache` 指向仓库内 `.npm-cache/`。某些受限环境（沙箱）无法写用户目录缓存，这个重定向是必须的。

### 遇到 403（2FA）

```
npm error code E403
npm error 403 403 Forbidden - PUT https://registry.npmjs.org/@tdesign-ng%2fstyles
npm error 403 - Two-factor authentication or granular access token with bypass 2fa enabled is required to publish packages.
```

账号开了「写入需要 2FA」，但这次调用没带上验证码。两条路：

1. **带 OTP 重跑**（验证码 30 秒有效，三个包连发可能要用第二个码）：
   ```bash
   pnpm run release -- --otp=123456
   ```
2. **用 bypass 2FA 的 token**（CI 必须这样）：npmjs → Access Tokens → Generate New Token → 选 *Automation* 或 *Granular* 并勾选 `bypass 2FA`，写进 `~/.npmrc`：
   ```
   //registry.npmjs.org/:_authToken=npm_xxx
   ```

排查当前用的是哪种认证：`npm config get //registry.npmjs.org/:_authToken`（有输出 = token 认证，不会弹 OTP）、`npm profile get two-factor-auth`。

失败发生在第一个包（styles）的 PUT，所以**什么都没发出去**，版本号仍然可用；修好后从头重跑即可。

脚本会先用 `npm view <name>@<version>` 探测，**已存在的版本自动跳过**——所以三个包发到一半 OTP 过期时，直接带新验证码重跑就行，不会卡在已发布的包上。

## 版本与 tag

三个包版本必须完全一致。改版本用脚本，别手改：

```bash
node scripts/bump-version.mjs --version=0.3.0           # 默认演练：只打印将改的 4 处
node scripts/bump-version.mjs --version=0.3.0 --write   # 写入
pnpm install --lockfile-only                            # 同步 pnpm-lock.yaml（脚本不跑 install）
```

脚本负责 4 处联动：三个 `package.json` 的 `version`、components 的 `@tdesign-ng/styles` peer
→ `^<version>`。它会拒绝降级 / 同版本，要求 `CHANGELOG.md` 里已有目标版本小节（没有就打印待补模板），
并且**只写文件**：不跑 install、不构建、不发布。漏改任何一项（或绕过脚本手改漏了 peer），
`node scripts/publish-all.mjs --preflight` 都会失败并指出具体文件。

bump 版本时**同一个批次**还要注意：

- `@tdesign-ng/styles` peer 必须随版本变成 `^<新版本>`（脚本已代劳；0.x 的 caret 只覆盖同一个 minor：
  `^0.2.0` **不包含** `0.3.0`）；
- 依赖面有变时（例如 0.3.0 新增 `@angular/router` peer）同步 `pnpm-lock.yaml`；
- `packages/dist/*` 是构建产物，不要手改，构建后自动同步。

**发布动作和打 tag 是两件独立的事**，顺序是「先发 npm → 再打 tag → 最后 push 版本号提交」：

1. 发 npm：本地 `pnpm run release -- --otp=123456`，或在 Actions 页面手动触发 `Release`（`workflow_dispatch`，`dry_run` 默认 `true`，要真发布得取消勾选，且仓库里得配好 `NPM_TOKEN`）。
2. 打 tag：发布成功后
   ```bash
   git tag -a v0.3.0 -m "0.3.0" && git push origin v0.3.0
   ```
   tag 只做版本标记，**推 tag 不会触发发布**——发布只从 Actions 页面手动点名，或本地命令，避免「推个 tag 顺手把包发了」。
3. push main：文档站页头/页脚读组件包版本号，`pages.yml` 在 push main 时自动部署，
   所以要在 npm 发布**之后**再 push 版本号提交，否则线上会短暂显示一个 npm 上还不存在的版本。

tag 名必须是 `v<version>`，且该 version 必须等于 `packages/ng-components/package.json` 的 `version`；否则历史记录里就会出现「tag 说 0.4.0、npm 上却是 0.1.0」这种对不上的情况。

开发阶段的进度里程碑**不打 tag**，记在 [`docs/plans/milestones.md`](docs/plans/milestones.md)。历史上打过一个 `v0.4.0-alpha`（广度完成，2026-11-23），因为和 npm 版本号混用容易让人误以为 npm 上有 `0.4.0`，已在 0.1.0 首发准备时删除，内容保留在那里。

**版本只能往上走**：npm 会记住已发布的最高版本，发出去的版本不能撤回也不能被更低的版本覆盖。首发取低值安全，取高值是单向门。

### `.github/workflows/release.yml` 做什么

只在 `workflow_dispatch` 时运行（`dry_run` 默认 `true`）：

1. 装依赖（`pnpm install --frozen-lockfile` 本身就是 lockfile 同步的硬校验）；
2. 打印 node / npm / pnpm 版本（provenance 排障先看这里）；
3. 读取待发布版本，后续步骤统一用它；
4. `node scripts/publish-all.mjs --preflight`——版本 / CHANGELOG / styles peer / `@angular/*` peer / lockfile
   全部校验，dry-run 也跑，失败即中止；
5. 校验 `v<version>` tag 未被占用：**真发布时已存在直接失败**（说明该版本大概率发过，多半是忘了 bump），
   dry-run 只告警；
6. 真发布前校验 `NPM_TOKEN` 非空——缺 token 的报错出现在发布前，而不是最后一个 PUT；
7. 按 `dry_run` 跑 `release:check` 或 `release`，真发布带 `NPM_CONFIG_PROVENANCE=true`。

workflow 里**没有任何会自动发布的东西**：push tag 不触发，push main 只部署文档站。

## 消费端冒烟（consumer-smoke）

文档站走 tsconfig paths 直接消费源码，**发现不了「包发出去装不上」的问题**（0.1.1 的样式漏引就是这类）。
发布前用它在真的空工程里装一次：

```bash
# 演练：只打印会执行的命令与会写的文件，不装包、不构建（默认行为）
node scripts/consumer-smoke.mjs

# 真跑：19/20/21 各一次基础模板 + 一次带路由的模板
node scripts/consumer-smoke.mjs --version=all --run
node scripts/consumer-smoke.mjs --version=19 --router --run
```

流程：`npm pack` 打出三个真实 tarball → 把 `@angular/cli@<主版本>` 装进 `.local-cache/consumer-smoke/cli-ng<主版本>/`
（每个主版本只装一次，不用 npx）→ 用它 `ng new` 生成最小工程 →
装上 `@angular/cdk@<主版本>`（`--router` 时再加 `@angular/router@<主版本>`）与三个 tarball →
写一个用 `TButton` / `TInput` 的页面 → `ng build` →
断言产物里真的有 `t-button`、`.t-button--variant-`（0.1.1 的回归点）与 bridge 的 `t-button` 宿主规则。
`--router` 还会断言 `@angular/router` 出现在工程 `package.json`、`node_modules` 里已安装且主版本与所选
Angular 一致（components 的 router peer 真的被满足）。

| 参数 | 说明 |
| --- | --- |
| `--run` | 真正执行（不加则只演练） |
| `--version=19\|20\|21` | 主版本，可写 `19,20` 或 `all`；默认 19 |
| `--router` | `ng new --routing`，显式安装 `@angular/router@<major>` 并断言主版本一致、路由页编译通过 |
| `--style-mode=import\|css` | 默认 `import`（README 的 less 写法）；`css` 走 `angular.json` 的 `styles` 数组 |
| `--tarball-dir=<dir>` | 复用已有 tarball，跳过 `npm pack` |
| `--work-dir=<dir>` | 改临时目录基址（默认 `.local-cache/consumer-smoke`） |
| `--keep` | 成功后也保留工程（失败时一定保留） |

退出码：`0` = 通过；`1` = 冒烟失败（命令非零 / 产物缺失 / 断言不过）；`2` = 参数或前置条件错误。
临时目录都在 `.local-cache/`（已 gitignore）下，成功默认清理工程目录（tarball 保留可复用），失败保留并打印路径。

### Angular 21 模板差异（脚本已适配，不影响库）

Angular 21 的 `ng new` 模板与 19/20 有两处不同，consumer-smoke 里已经处理，不需要手动改：

- 根组件变成 `src/app/app.ts`（`export class App`，`main.ts` 从 `./app/app` 引入），不再是
  `app.component.ts` + `AppComponent`。脚本按 `app.ts` 是否存在判断，向模板写入 `t-button` / `t-input` 页面时同步改用 `App` 类名。
- 模板自带 `vitest` + `jsdom` 两个 devDependency。npm 10 的 arborist 解析 `vitest → jsdom → @napi-rs/canvas`
  的 peer 集合时会崩（`Cannot read properties of null (reading 'edgesOut')`）；这与本库无关，冒烟只验证 `ng build`，
  脚本在 `npm install` 前把这两个测试依赖摘掉。

这两处都是脚本对**模板**的适配，不影响发布出去的三个包；`ng build` 的产物断言在 21 上照常执行
（`t-button`、`.t-button--variant-`、bridge 宿主规则）。

### 0.3.0 验证记录

0.3.0 发布时已用 consumer-smoke 跑过 **Angular 19 / 19+router / 20 / 21 / 21+router**，全部通过（含 router peer 安装与主版本断言）。
记录见 [`docs/archive/plans/release-plan-0.3.0.md`](docs/archive/plans/release-plan-0.3.0.md) 顶部的「已发布」备注。

## 发布前置检查表

完整版见 [`docs/archive/plans/release-plan-0.3.0.md`](docs/archive/plans/release-plan-0.3.0.md) §4，简版：

1. `CHANGELOG.md` 定稿：标题改成 `## [<version>] - YYYY-MM-DD`，条目写实，删掉占位小节；
2. 版本批次：`node scripts/bump-version.mjs --version=<version> --write`（改三包 version + styles peer），
   再 `pnpm install --lockfile-only` 同步 `pnpm-lock.yaml`；
3. **单测全绿**：`pnpm test`（= `vitest run`），失败不进入 preflight；
4. `node scripts/publish-all.mjs --preflight`（或 `pnpm release:preflight`）绿；
5. `pnpm run release:check` 绿（构建 + 三包 `npm pack --dry-run`）；
6. `node scripts/consumer-smoke.mjs --version=all --run` 与 `--version=19 --router --run` 绿；
7. 凭据：**发布时由发布人确认** token / 2FA 状态（本仓库不假设 CI 已配 `NPM_TOKEN`）；
8. 发布（Actions 优先，有 provenance；本地 OTP 为备选）；
9. 发布后验证（见下）→ 打 tag → push main（文档站部署）。

## 发布后验证与回滚

发布后用一条命令核对（前提：根 `package.json` 已加 `"verify:published": "node scripts/verify-published.mjs"`）：

```bash
pnpm run verify:published                    # 版本取 packages/ng-components/package.json 当前 version
# 指定版本 / 机器可读输出（脚本直接读 registry，不需要先 npm login）：
node scripts/verify-published.mjs --version=0.3.0
node scripts/verify-published.mjs --version=0.3.0 --json
```

它会核对三包：目标版本已发布且 `dist-tags.latest` 不低于目标；发布的 `peerDependencies` 与仓库清单一致
（components 的 `@tdesign-ng/styles` 按目标版本期望 `^<version>`，且必须含 `@angular/router`）；
npm 的 `gitHead` 与本地 tag `v<version>` 指向的提交一致。**tag 不存在时跳过（先发 npm、后打 tag 是正常流程）；
gitHead 与 tag 不一致直接失败**；全部通过 exit 0，任一失败 exit 1，用法错误 exit 2。
peers 以当前仓库清单为准（components 的 styles peer 按目标版本推导），核对更早版本时其它 peer 若已演进会报差异。

手工备选（脚本或 registry 不可用时）：

```bash
npm view @tdesign-ng/styles version
npm view @tdesign-ng/icons version
npm view @tdesign-ng/components version
npm view @tdesign-ng/components peerDependencies --json   # styles 应为 ^<version>，@angular/* 齐全
npm view @tdesign-ng/components@<version> gitHead
git rev-parse v<version>^{commit}
```

再跑一次 consumer-smoke（或手工在空工程里 `npm i`）确认「装得上、`ng build` 过、样式里有 `.t-button`」。
CI 发布的还要确认 npm 页面出现 Provenance 徽章。

回滚（细节见计划 §6.2）：

- 只发了 styles 就失败：带新 OTP 重跑，已发布版本自动跳过，不会留下「三包不同版本」的中间态；
- 整版已发但坏得没法用：72 小时内且无人依赖可逐包 `npm unpublish`，否则
  `npm deprecate @tdesign-ng/<pkg>@<version> "替换版本与原因"` 并立即发 patch；
- 版本号发错只能往上发新版本：**npm 不允许重发同版本，也不能用低版本覆盖**；
- 已公开的 tag 不移动、不删除；tag 打错且 npm 还没发时可以删 tag 重打。

## CI 发布需要的东西

1. 仓库 Secrets 里加 `NPM_TOKEN`（npm 的 Automation token，有效期尽量短）。
   **是否存在 / 是否过期，由发布人每次发起前确认**——文档与脚本都不假设它已经配好。
2. `@tdesign-ng` scope 必须属于发布者（npm 组织 `tdesign-ng` 已创建且账号是成员）。
3. provenance 要求 `repository` 字段与 GitHub 仓库一致、仓库公开——已满足。
4. `pnpm-lock.yaml` 必须与三个 `package.json` 同步，否则 `pnpm install --frozen-lockfile` 会失败
   （本地 `scripts/publish-all.mjs --preflight` 也会查这一项）。
5. 真发布前 workflow 会校验 `NPM_TOKEN` 非空；缺 token 会在发布前中止，而不是发到一半。
6. `@angular/router` 是 components 的 peer（`>=19.0.0 <24.0.0`）：CI 冒烟模板要用 `--router` 覆盖一次。

## 兼容矩阵

产物是 Angular 19 编出的 partial-compiled FESM + `.d.ts`，由消费端 Angular 编译器链接；所有 `@angular/*`
peer 统一写 `>=19.0.0 <24.0.0`（`scripts/publish-all.mjs --preflight` 会校验写法与 19/20/21 覆盖）。

| Angular | `@angular/cdk` | `@angular/router` | Node | 状态 |
| --- | --- | --- | --- | --- |
| 19 | 19.x | 19.x | `^18.19`, `^20.11`, `>=22` | ✅ 支持（仓库构建与文档站的基线；`consumer-smoke --version=19`） |
| 20 | 20.x | 20.x | `^20.19`, `^22.12`, `>=24` | ✅ 支持（发布批次用 `consumer-smoke --version=20` 验证） |
| 21 | 21.x | 21.x | `^20.19`, `^22.12`, `>=24` | ✅ 支持（发布批次用 `consumer-smoke --version=21` 验证） |
| 22 / 23 | 22.x / 23.x | 22.x / 23.x | 随对应版本 | ⚠️ **best-effort，未验证**：peer 范围允许安装，但仓库不承诺兼容 |

- 「支持」= 空工程里装得上、`ng build` 过、样式与 bridge 生效；组件运行时行为以文档站与组件线实拍验收为准。
- 路由能力（Menu / BreadcrumbItem 的 `to` / `replace` / `routerLink`）额外用 `--router` 模板验证：
  `node scripts/consumer-smoke.mjs --version=19 --router --run`。
- `@angular/cdk` 必须与 Angular 同主版本安装：`npm i @angular/cdk@<major>`。
- 22/23 只保证不被 peer 范围挡住；升级到 22/23 的项目请自行锁版本并回归。
