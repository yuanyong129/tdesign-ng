# 文档归档

这里存放**已完成 / 已被取代**的计划与历史交接记录，只作回溯，不再维护，也不代表当前状态。
当前状态看仓库根的 [AGENTS.md](../../AGENTS.md)、[HANDOFF.md](../../HANDOFF.md)、[CHANGELOG.md](../../CHANGELOG.md) 与 [docs/progress](../progress/README.md)。

归档于 2026-12-25（第十轮文档整理）。

## 计划存档（`plans/`）

| 文件 | 内容 | 状态 / 归档原因 |
| --- | --- | --- |
| [tdesign-angular-plan.md](./plans/tdesign-angular-plan.md) | 最初的改造计划：把 Arco 移植版改造成 TDesign 的 Angular 实现（分期、组件清单、实现记录） | 历史分期已被后续计划取代 |
| [breadth-first-roadmap.md](./plans/breadth-first-roadmap.md) | 广度优先路线图：B0～B4 波次、L1/L2 验收标准、工作流 | ✅ 2026-11-23 完成（上游 71 个组件目录 100% 覆盖） |
| [component-completion-plan.md](./plans/component-completion-plan.md) | 早期「由易到难」组件完善计划（P0～P5） | ✅ 已完成 |
| [docs-site-plan.md](./plans/docs-site-plan.md) | 文档站改造计划（C1 审计 + C2/C3 方案） | ✅ 已完成（导航重排、中英外壳、tab、配置面板、预算等） |
| [depth-parallel-plan.md](./plans/depth-parallel-plan.md) | 深度阶段并行开发计划（多会话分工与冲突面） | 历史；现行协作约定见 `AGENTS.md` |
| [team-plan-2026-12.md](./plans/team-plan-2026-12.md) | 2026-12 四线团队分工与开工协议 | 历史；现行协作约定见 `AGENTS.md` |
| [release-plan-0.3.0.md](./plans/release-plan-0.3.0.md) | 0.3.0 发布线计划（含发布前审计、检查表与「已发布」记录） | ✅ 0.3.0 已发布（2026-12-15，tag `v0.3.0` → `834a97d`） |
| [release-plan-0.4.0.md](./plans/release-plan-0.4.0.md) | 0.4.0 发布计划（范围、基线、检查表、发布记录） | ✅ 0.4.0 已发布（2026-12-25，tag `v0.4.0` → `2525202`） |
| [scrollbar-baseline.md](./plans/scrollbar-baseline.md) | Scrollbar / Split 官方基线（tdesign-vue-next 1.21.1）调研、实现与验收计划 | ✅ 已实现并随 0.5.0 发布（2026-12-27，tag `v0.5.0` → `bd609f7`） |

## 交接历史

| 文件 | 内容 |
| --- | --- |
| [handoff-history.md](./handoff-history.md) | 文档整理前的 `HANDOFF.md` 全文：2026-11-23 ～ 2026-12-25 的交接记录（第 1～9 轮 + 早期环境、约定与缺口说明）。早期结论与数字已过时，勿作当前依据。 |

## 仍在用（未归档）

| 文件 | 内容 |
| --- | --- |
| [docs/plans/milestones.md](../plans/milestones.md) | 开发里程碑记录（里程碑不打 tag，与 npm 版本是两套编号） |
| `docs/progress/` | 组件进度总表 + 75 个组件页（`pnpm gen:progress` 生成，勿手改） |

## 相关

- 发布流程与规则：[RELEASING.md](../../RELEASING.md)
- 当前交接：[HANDOFF.md](../../HANDOFF.md)
- Agent 工作指南：[AGENTS.md](../../AGENTS.md)
- 变更记录：[CHANGELOG.md](../../CHANGELOG.md)
