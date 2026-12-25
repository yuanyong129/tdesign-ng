# 交接：当前状态与下一步

> 面向下一个接手这个仓库的会话 / 开发者。**工作指南、硬性原则、命令、QA 步骤、环境坑全部在
> [AGENTS.md](./AGENTS.md)**（先读它）；本文件只记「现在到哪了、下一步做什么」。
> 最后更新：2026-12-25（第十轮文档整理）。历史交接全文已归档到
> [docs/archive/handoff-history.md](./docs/archive/handoff-history.md)（过时，仅供回溯）。

## 现在到哪了

| 项 | 状态 |
| --- | --- |
| npm 最新发布 | **0.3.0**（三包 `@tdesign-ng/{styles,icons,components}`，2026-12-15，`latest=0.3.0`，tag `v0.3.0` → `834a97d`） |
| `dev` 分支 | **0.4.0 待发布**：版本已 bump（三包 0.4.0，components 的 styles peer `^0.4.0`），`CHANGELOG.md` 已定稿 `## [0.4.0] - 2026-12-25` |
| `main` 分支 | 停在 0.3.0 发布提交 `834a97d`（Pages 线上文档 v0.3.0），待 0.4.0 发布成功后合入 |
| `v0.4.0` tag | **未打**（发布成功后打） |
| 0.4.0 门禁 | `pnpm test` 167/167、`release:preflight` ✓、`release:check` ✓、`verify` ✓、`build:docs` ✓（首屏 721.43 kB）、consumer-smoke 19 / 19+router / 20 / 21 / 21+router ✓ |
| 卡点 | 本机 npm 凭据 `npm whoami` → **E401**。前几次发布都是用户手动发；或更新 `~/.npmrc` 的 token 后 `pnpm run release` |
| 进度（源码） | 已对齐 **1254 / 1631（76.9%）**，真实深度债 **0**（73/73 组件零债务，`TTable` 85/117 = 85 已对齐 + 32 事件映射），单测 **167**（13 文件），示例 **420**，文档站路由 **80**，首屏 **721.43 kB** |

## 下一步：完成 0.4.0 发布

1. **发布 npm 三包 0.4.0**（顺序 styles → icons → components）：
   - 用户手动 `npm publish`（之前做法），或
   - 用户更新有效 token（bypass 2FA）后，agent 跑 `pnpm run release`（如要 OTP：`pnpm run release -- --otp=<code>`）。
2. 发布成功后：
   ```bash
   git tag -a v0.4.0 -m "0.4.0" && git push origin v0.4.0
   pnpm run verify:published            # 只读核对 npm version/latest/peers/gitHead↔tag
   git switch main && git merge --ff-only dev && git push origin main   # 触发 Pages 部署
   ```
   然后在线上确认文档站徽标变成 v0.4.0（`PAGE_BASE=https://yuanyong129.github.io/tdesign-ng node scripts/cdp-page.mjs /button`，
   首次可能 404 一会儿，等 CDN 生效）。
3. 发完后把 `docs/plans/release-plan-0.4.0.md` 的状态改成「已发布」，`docs/plans/milestones.md` 记录一条，
   并核对 `pnpm run verify:published` 输出（三包 12 项 pass）。

> 备注：本轮文档整理（AGENTS.md、归档、README 状态行）只在 `dev`；`main` 的旧 README 仍写「已发布 0.2.0」，
> 会在 `dev → main` 合并时一并修正。若需要立刻修 main，可在 main 上单独改那一行再推（之后合并用 merge 而非 ff）。

## 0.4.0 里有什么（简述）

- **Table 增强表全部补齐**（十轮里的第 7–9 轮，债 24 → 0）：`filterRow`（筛选结果状态行）、`filterIcon`、`sortIcon`、
  `hideSortTips`、`showSortColumnBgColor`、`asyncLoading` + `(asyncLoadingClick)`；`columnController`（列控制器，含
  `(columnChange)` / `(displayColumnsChange)` / `(columnControllerVisibleChange)`）；`dragSort` 行拖拽/列拖拽排序
  （原生 HTML5，仅支持选项子集）；可编辑单元格 `editableRowKeys` / `editableCellState` / `(rowEdit)` / `(rowValidate)` / `(validate)`。
- **无障碍收口**：Checkbox / CheckboxGroup / RadioGroup 增加 `ariaLabel` / `ariaLabelledby`；Pagination / List 列表语义；
  Upload / Transfer 触发区与列表语义、可访问名（axe 只剩 token 级 color-contrast）。
- **i18n**：pagination / upload / transfer / cascader / treeSelect / rate / switch / loading / textarea 的 ARIA 与错误文案接入
  `TConfigService`，新增 zh_CN / en_US key（其余 6 语言回退 zhCN），`locale.spec.ts` 7 个用例。
- **文档站**：新增 `/theme` 自定义主题、`/dark-mode` 深色模式、`/best-practices` 最佳实践（共 80 路由）。
- **工具**：`scripts/verify-published.mjs`（`pnpm run verify:published`）、`consumer-smoke` 适配 Angular 21 模板。
- 详细的 Added / Upgrade notes 见 `CHANGELOG.md` 的 `[0.4.0]`。**行为变化要注意**：`showSortColumnBgColor` 默认 false
  （排序表头不再常显底色）、排序 tooltip 默认开、Transfer 列表语义从 listbox/option 改为 group + 带名复选框。

## 接下来的候选（0.4.0 之后）

0. **Scrollbar 官方基线（已在计划里定稿，待实现）**：官方 `tdesign-vue-next@1.21.1` 新增了 Scrollbar；基线、API、验收清单见 [`docs/plans/scrollbar-baseline.md`](./docs/plans/scrollbar-baseline.md)。之后按 1.21.1 补 Split、Table `validateTrigger: blur` 等。
1. SSR / 水合（整库未完成；TIcon 已做 `typeof document` 守卫）。
2. 组件级 TestBed / 更多单测（现有 167 个都是纯逻辑）。
3. i18n 剩余 6 个语言包；文档站正文英文；首屏 721 kB → 500 kB 预算。
4. 统一弹层栈 / ColorPicker 渐变与吸管 / Table 已知偏差（见 `AGENTS.md` §9）。

## 文档去哪看

- **Agent 工作指南**：[AGENTS.md](./AGENTS.md) ← 换电脑/换 harness 先读这个
- 用户向：[README.md](./README.md)、[CHANGELOG.md](./CHANGELOG.md)、[RELEASING.md](./RELEASING.md)
- 组件进度（生成物）：[docs/progress/README.md](./docs/progress/README.md)
- 当前发布计划：[docs/plans/release-plan-0.4.0.md](./docs/plans/release-plan-0.4.0.md)；里程碑：[docs/plans/milestones.md](./docs/plans/milestones.md)
- 归档（历史，不再维护）：[docs/archive/README.md](./docs/archive/README.md)、[handoff-history.md](./docs/archive/handoff-history.md)、`docs/archive/plans/`
