# TDesign Angular

[TDesign](https://tdesign.tencent.com/) 的 Angular 实现。

> **当前 npm 最新发布 `0.5.0`（pre-alpha，2026-12-27 记录）；`0.6.0` 已准备完成、待发布（2027-01-02）。** 更新内容见 [CHANGELOG](./CHANGELOG.md)。API 仍可能在小版本内调整，生产使用请锁版本。发布流程见 [RELEASING.md](./RELEASING.md)。

## 安装

```bash
npm i @tdesign-ng/components @tdesign-ng/styles
npm i @tdesign-ng/icons        # 需要图标时
```

```ts
import { TButton } from '@tdesign-ng/components';
```

```less
// styles.less —— 两行都要，缺一行就是裸 DOM
@import '@tdesign-ng/styles/index.less';
@import '@tdesign-ng/components/bridge.less'; // 纯 CSS 项目用 bridge.css
```

- [`@tdesign-ng/components`](./packages/ng-components)：75 个 Angular 组件（standalone + 逐组件 NgModule）
- [`@tdesign-ng/styles`](./packages/styles)：TDesign 样式，less 按组件入口 + 预编译 CSS
- [`@tdesign-ng/icons`](./packages/icons)：`TIcon` 与图标数据（主入口 71 个精选；`@tdesign-ng/icons/full` 提供全量 2358 个）

在线文档：https://yuanyong129.github.io/tdesign-ng/

本项目的两条硬性原则：

1. **API 以官方为准。** 组件的属性名、取值、默认值一律对齐 [tdesign-vue-next](https://github.com/Tencent/tdesign-vue-next)，不发明 Angular 特有的替代品。`pnpm check:align` 会拿上游 `type.d.ts` 与本仓库的 API 清单做机器比对，差异会被直接列出来。
2. **样式零自研。** 组件 CSS 100% 来自 [tdesign-common](https://github.com/Tencent/tdesign-common) 的 less 源码（以 `packages/styles/vendor/tdesign-common` 快照形式引入），本仓库只写必要的宿主元素桥接层。这样视觉与官方逐像素一致，也让上游样式更新可以直接同步。

## 组件进度

75 个组件全部实现（上游 73 个组件目录 100% 覆盖，基线 `tdesign-vue-next@1.21.1`）。**2026-12-25 第十一轮后：上游属性已对齐 1275 / 1656（77.0%），真实深度债 0 项（75 / 75 组件零债务）**；单测 218，文档示例 436。逐组件的已实现输入/事件、债务与示例清单见 [`docs/progress/`](./docs/progress/README.md)（由 `pnpm gen:progress` 生成，`pnpm check:progress` 校验）；汇总数据看 `pnpm depth:report`。

| 阶段 | 状态 |
| --- | --- |
| 广度 B0–B4 | ✅ 2026-11-23 完成，上游 71 个组件目录 100% 覆盖（历史计划见 [docs/archive/plans/breadth-first-roadmap.md](./docs/archive/plans/breadth-first-roadmap.md)） |
| 深度 D1–D3 | ✅ 2026-12-24 清零：Table 增强表（树形、列控制器、行拖拽排序、可编辑单元格、筛选结果行、排序/筛选图标、异步加载）等全部落地 |
| 官方 1.21.1 基线 | ✅ 2026-12-25（0.5.0 已发布）新增 Scrollbar 滚动条、Split 分割面板，`align-check` 上游基线 1.20.11 → 1.21.1；2027-01-02 补齐 1.21.1 剩余 delta 与 1.21.0 bugfix（0.6.0，待发布） |
| 横切 | 单测 218（Vitest，纯逻辑层）；axe 无障碍巡检脚本；i18n 8 个语言包（新增 key 先补 zh_CN / en_US，其它回退 zhCN）；图标 71 精选 + 2358 全量可选入口 |

`ButtonGroup`、`Scrollbar` 在 TDesign 中没有对应组件，已从本仓库移除。
接手开发请先读 [`AGENTS.md`](./AGENTS.md)（工作指南：原则、命令、QA、环境坑）与 [`HANDOFF.md`](./HANDOFF.md)（当前状态与下一步）。

### 文档

| 文件 | 内容 |
| --- | --- |
| [`AGENTS.md`](./AGENTS.md) | 面向接手会话 / 开发者的工作指南（换电脑 / 换 harness 先读） |
| [`HANDOFF.md`](./HANDOFF.md) | 当前状态与下一步（当前：0.6.0 已准备、待发布） |
| [`CHANGELOG.md`](./CHANGELOG.md) | 发布说明（Keep a Changelog）；`[0.6.0]` 为最新（待发布）小节 |
| [`RELEASING.md`](./RELEASING.md) | 发布流程、版本与 tag 规则、回滚 |
| [`docs/progress/`](./docs/progress/README.md) | 组件进度总表 + 每组件一页（生成物） |
| [`docs/plans/`](./docs/plans) | 里程碑记录（当前 `milestones.md`）；已归档计划在 `docs/archive/plans/` |
| [`docs/archive/`](./docs/archive/README.md) | 已完成的计划与历史交接（归档，仅供回溯） |

## 仓库结构

| 路径 | 说明 |
| --- | --- |
| `packages/ng-components` | 组件库 `@tdesign-ng/components` |
| `packages/icons` | 图标包 `@tdesign-ng/icons`，图标数据由脚本从 `tdesign-icons-svg` 生成 |
| `packages/styles` | 样式包 `@tdesign-ng/styles`，把上游 less 拆成单组件入口；vendor 快照在 `packages/styles/vendor/tdesign-common` |
| `packages/docs` | 文档站 `@tdesign-ng/docs`（Angular 应用） |
| `scripts` | 代码生成与校验脚本（API 文档、图标、样式构建、上游对齐） |
| `docs/plans` | 里程碑记录（`milestones.md`） |
| `docs/archive` | 已完成的计划与历史交接（归档，只读回溯） |
| `docs/progress` | 组件进度文档（生成物，`pnpm gen:progress`） |

## 分支模型

- **`dev`**：日常开发分支。推送到 `dev` 只跑校验，**不会触发 GitHub Pages 部署**。
- **`main`**：发布分支。`pages.yml` 只监听 `push: branches: [main]`，推送到 `main` 才会构建并部署文档站。
- 发布路径：`dev` 验证通过 → 合入 `main` → 自动部署 → 打 `v<version>` tag（见 [RELEASING.md](./RELEASING.md)）。

## 本地开发

需要 Node 22 与 pnpm 12（仓库 `packageManager` 字段已声明版本）。

```bash
pnpm install
pnpm start          # 文档站开发服务器 → http://localhost:4280/
```

### 常用脚本

| 命令 | 作用 |
| --- | --- |
| `pnpm start` | 启动文档站（端口 4280，热重载） |
| `pnpm build` | 完整流水线：API 文档 → 图标 → 组件库 → 样式 → 文档站 |
| `pnpm build:lib` | 只构建组件库（ng-packagr） |
| `pnpm build:icons` | 只构建图标包 |
| `pnpm build:styles` | 把上游 less 编译成 CSS 产物并做内容断言 |
| `pnpm gen:api` | 从组件源码的 TSDoc 生成 API 表格数据 |
| `pnpm gen:icons` | 生成精选（71）与全量（2358）两份图标表；`--check` 校验是否最新 |
| `pnpm check:api` | 校验每个输入属性都有中英文描述 |
| `pnpm check:align` | 比对组件 API 与 tdesign-vue-next 的差异 |
| `pnpm test` | Vitest 单测（218 个用例，纯逻辑层：日期/树模型/颜色/数字精度/配置合并/列表窗口化/Table 树与拖拽/locale/Scrollbar/Split/hover 意图/InputNumber 夹取等） |
| `node scripts/qa-a11y.mjs` | axe-core 无障碍巡检（`--routes=` / `--width=`，serious/critical 非零退出） |
| `pnpm vendor:styles` | 重新同步上游样式快照到 `packages/styles/vendor/tdesign-common` |
| `pnpm release:preflight` / `pnpm release:check` | 发布前置校验 / 构建 + `npm pack --dry-run` 演练（见 RELEASING.md） |
| `pnpm run verify:published` | 发布后只读核对 npm 三包版本、peer 与 `gitHead` ↔ tag |
| `pnpm build:docs:pages` | 构建文档站并把 `base-href` 设为 `/tdesign-ng/`（Pages 部署用） |
| `pnpm preview:pages` | 本地预览 GitHub Pages 产物（需先执行上一条） |

## 文档站

- 开发：`http://localhost:4280/`
- 线上：`https://yuanyong129.github.io/tdesign-ng/`

文档站的 API 表格不是手写的：`scripts/gen-api-docs.mjs` 用 TypeScript 编译器 API 扫描组件源码，读取 `@Input` / `@Output` 上的 `@zh`、`@en`、`@defaultValue`、`@values` 注释生成。所以**给属性写注释就是在写文档**，漏写会被 `pnpm check:api` 拦下。

## 参与贡献

目前处于打样阶段，API 仍会变动，暂不接受新增组件类 PR。组件实现请参考 `packages/ng-components/src/components/button/` 的写法（standalone、信号输入、OnPush、`ViewEncapsulation.None`、类名直接使用上游的 `.t-*` 约定）。

## 许可

[MIT](./LICENSE)

样式与设计规范来自 TDesign（Copyright 2021-present TDesign, MIT License），图标来自 [tdesign-icons](https://github.com/Tencent/tdesign-icons)。


