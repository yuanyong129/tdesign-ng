# 发布线计划：0.4.0

> **2026-12-25 发布准备完成**：CHANGELOG 已定稿为 `## [0.4.0] - 2026-12-25`、三包版本已 bump 到 0.4.0
> （styles peer `^0.4.0`）、lockfile 同步；`pnpm test` 167/167、`release:preflight` 通过、`release:check` 通过、
> consumer-smoke 全矩阵通过（19 / 19+router / 20 / 21 / 21+router）、`build:docs` 首屏 721.43 kB。
> **状态：已发布（2026-12-25）**：用户手动 `npm publish` 三包 0.4.0；npm 三包 `latest=0.4.0`、`gitHead=2525202` 与 tag `v0.4.0` 一致；`pnpm run verify:published` 12 项通过（0 警告/失败/跳过）。已归档到 `docs/archive/plans/`；下一版计划见 [`scrollbar-baseline.md`](./scrollbar-baseline.md)。
>
> 2026-12-17，D 线（发版线）D7 起草。以下 §1/§2 的历史基线（1239/1631、债 24）保留作对照；
> **最终基线**：已对齐 **1254/1631（76.9%）**、真实深度债 **0**（73/73 组件零债务）、单测 **167**（13 个 spec 文件）、
> 示例 420、首屏 **721.43 kB**（gzip 约 132.7 kB）、路由 80。TTable 85/117（85 已对齐 + 32 映射）。
>
> 本文件只定目标、基线与发布日清单；发布链的完整规则（前置校验、回滚、tag、兼容矩阵）沿用
> [`release-plan-0.3.0.md`](./release-plan-0.3.0.md)，不在这里重复。
>
> 注：§0–§2 是 2026-12-17 起草时的范围与基线（历史口径）；发布准备已完成（版本已 bump、CHANGELOG 已定稿），以顶部「发布准备完成」与 §3 为准。

## 0. 目标

- 版本：**0.4.0（minor）**——`0.x` 阶段 minor 允许破坏性变更；0.3.0 已发布（2026-12-15），0.4.0 是下一个 minor。
- 范围：**Table 增强表收尾 + a11y 语义收口**；SSR/i18n 只作为候选、不承诺。明细见 §2；`CHANGELOG.md` 的 `[0.4.0]` 已定稿（发布日期 2026-12-25）。
- 发布方式沿用 0.3.0：Actions 优先（唯一带 provenance），本地 OTP 为备选；npm 凭据由发布人在发布时确认。

## 1. 当前基线（2026-12-17 复核）

| 项 | 数值 | 来源 |
| --- | --- | --- |
| 上游属性 / 已对齐 | 1631 / **1239**（76.0%） | README、`docs/progress/README.md` |
| 真实深度债 | **24**，全部在 `TTable`（增强表能力） | README；`pnpm depth:report` |
| 零债务组件 | 72 / 73 | README |
| 单测 | **157** 用例（11 个 spec 文件） | `pnpm test`；CHANGELOG 0.3.0 |
| 文档站首屏 | **约 720.8 kB**（0.3.0 发布后实测 720.79 kB；gzip 约 132 kB） | 0.3.0 发布后 `build:docs` |
| 已发布 | 0.3.0（2026-12-15，npm 三包 `latest`；tag `v0.3.0` → `834a97d`；Pages 部署成功） | 0.3.0 plan 顶部「已发布」 |
| 消费端矩阵 | 0.3.0：Angular 19 / 19+router / 20 / 21 / 21+router 全过 | 同上 |
| CI | `ci.yml`：dev/main push + PR → install → verify → test → build:lib | `.github/workflows/ci.yml` |

### 1.1 24 项增强表债（全部 TTable）

| 类别 | 项数 |
| --- | ---: |
| 列控制器 | 4 |
| 行拖拽排序 | 6 |
| 可编辑单元格 | 5 |
| 异步加载 | 2 |
| 筛选行 / 排序图标 | 5 |
| 列宽与显示列事件 | 2 |
| **合计** | **24** |

来源：HANDOFF 2026-12-07 / `docs/progress/`；明细看 `pnpm depth:report` 与 `TTable` 页。

> 口径：本表是 2026-12-17 的债务基线（24 项）。本批已完成外观 / 异步加载 **7 项**（筛选行 / 排序图标 5 + 异步加载 2），
> 合并后余 **17 项**；§2 的 0.4.0 范围按剩余 17 项写。

## 2. 0.4.0 范围与候选条目（草稿，条目待并批填写）

> 已定范围：Table 增强表收尾 + a11y 语义收口。SSR/i18n 只列候选、不承诺进 0.4.0；
> 具体条目以并批后的真实改动写进 CHANGELOG。

1. **Table 增强表收尾（0.4.0 范围）**：本批已完成外观 / 异步加载 7 项（筛选行 / 排序图标 5 + 异步加载 2）；
   剩 **17 项** = 列控制器 4 + 对应事件 2、行拖拽排序 6、可编辑单元格 5。先做列控制器还是行拖拽由日期线按批次推进
   （规模与契约复杂度见 `depth:report`）。
2. **a11y 语义（0.4.0 范围）**（0.3.0 后 axe 巡检遗留，组件层）：
   - Table：复选框无可访问名（21）、分页 `ul` 直接子节点不是 `li`（3）、可滚动容器不可聚焦（6）；
   - List：`ul > t-list-item` 破坏 list/listitem 语义（7/20）、虚拟滚动容器不可聚焦（1）。
3. **SSR / i18n（候选，不承诺）**：SSR / 水合；i18n 收口（分页 / 上传 / 穿梭 / 级联 / 树选择的 aria 文案在上游 locale 没有对应 key，
   是否扩展语言包待拍板）。
4. **其他**：并批后合并进来的条目，按 Keep a Changelog 归入 `Added` / `Changed` / `Fixed` / `Upgrade notes`。

## 3. 发布日清单（沿用 0.3.0 §10.1，只改版本号与日期）

```bash
# 0) 起点：dev 干净、已 pull；npm 凭据状态已确认（Actions 需要 NPM_TOKEN）
git status --short && git pull

# 1) 同步 lockfile（bump 只改 version / peer，不碰 lockfile）
pnpm install --lockfile-only

# 2) 版本批次：三包 version + components 的 styles peer → ^0.4.0
node scripts/bump-version.mjs --version=0.4.0 --write

# 3) CHANGELOG 定稿：只改标题这一行
#    ## [0.4.0] - 待定稿   →   ## [0.4.0] - 2026-XX-XX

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
git tag -a v0.4.0 -m "0.4.0" && git push origin v0.4.0

# 10) 线上验证
npm view @tdesign-ng/styles version
npm view @tdesign-ng/icons version
npm view @tdesign-ng/components version
npm view @tdesign-ng/components peerDependencies --json
```

判定：第 4 / 5 / 6 / 7 步全部 exit 0；第 8 步三包发布成功；第 9 步 tag 指向发布提交；
第 10 步三包均为 0.4.0、styles peer 是 `^0.4.0`、`@angular/router` 在 peer 列表，npm 页面有 Provenance 徽章。

补充：

- 0.3.0 的完整冒烟矩阵是 **19 / 19+router / 20 / 21 / 21+router**；若 0.4.0 改了 Menu / BreadcrumbItem 路由实现，
  建议把 `--router` 在 20 / 21 上也跑一遍（`--version=all --router --run`）。
- Angular 21 模板差异（根组件 `src/app/app.ts`、模板自带 `vitest` / `jsdom`）脚本已适配，见 `RELEASING.md`「消费端冒烟」。
- 发布链完整检查表（版本策略、回滚、tag 规则、兼容矩阵）见 `../archive/plans/release-plan-0.3.0.md` §4–§7，0.4.0 继续沿用。

## 4. 0.4.0 定稿前要补的

- [ ] 确认 0.4.0 范围（Table 剩余 17 项 + a11y 已在范围内；SSR/i18n 仅候选）与发布日期
- [ ] 合并后重跑 `align-check` / `depth:report` / `pnpm test`，更新 §1 基线
- [ ] `CHANGELOG.md` 的 `[Unreleased]` 写实并改成 `## [0.4.0] - YYYY-MM-DD`
- [ ] 兼容矩阵 / 升级说明（若 peer 或 API 有变）
- [ ] 发布日按 §3 执行
