# Breadcrumb 面包屑 · 开发进度

> 本文件由 `pnpm gen:progress` 生成，请勿手改；进度真相是 `align-check` 与源码。

- 目录：`packages/ng-components/src/components/breadcrumb/`
- 文档页：`/breadcrumb`（`packages/docs/src/app/docs/breadcrumb/breadcrumb.component.ts`）
- 状态：✅ 已对齐上游全部属性

## 概览

| 指标 | 数值 |
| --- | --- |
| 上游属性 | 19 |
| 已对齐 | 16 |
| 覆盖率 | 84.2% |
| 深度债 | 0（D1 0 / D2 0 / D3 0） |
| Angular 惯用映射 | 3（插槽 / 双向绑定 / 事件名，不计债） |
| 未登记缺失 | 0 |
| 文档示例 | 5 个 |

## 组件明细

### `TBreadcrumb`（`<t-breadcrumb>`）

上游接口 `TdBreadcrumbProps`；上游属性 8、已对齐 8（100.0%）；深度债 0 项；未登记缺失 0 项。

**已实现输入**

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `ellipsis` | BreadcrumbContent | undefined | 折叠处的内容，模板上下文包含 items 和 separator |
| `itemsBeforeCollapse` | number \| undefined | undefined | 折叠前保留的项目数，必须与后置数量同时为正数 |
| `itemsAfterCollapse` | number \| undefined | undefined | 折叠后保留的项目数 |
| `maxItems` | number \| undefined | undefined | 超过该数量时折叠，未设置或非正数不折叠 |
| `maxItemWidth` | string \| undefined | undefined | 最大宽度 |
| `options` | BreadcrumbOption[] \| undefined | undefined | 选项列表 |
| `separator` | BreadcrumbContent | undefined | 分隔符 |
| `theme` | BreadcrumbTheme | light | 主题 |

### `TBreadcrumbItem`（`<t-breadcrumb-item>`）

上游接口 `TdBreadcrumbItemProps`；上游属性 11、已对齐 8（72.7%）；深度债 0 项；未登记缺失 0 项。

**已实现输入**

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `content` | BreadcrumbContent | undefined | 面包屑内容 |
| `disabled` | boolean | false | 是否禁用 |
| `href` | string \| undefined | undefined | 跳转链接 |
| `icon` | BreadcrumbContent | undefined | 前缀图标 |
| `maxWidth` | string \| undefined | undefined | 最大宽度 |
| `target` | BreadcrumbTarget \| undefined | undefined | 链接打开位置 |
| `to` | string \| BreadcrumbRoute \| undefined | undefined | 路由目标，字符串按路径跳转，对象支持 path/params/query/hash；需要应用提供 `Router`（`provideRouter`），未提供时不跳转 |
| `replace` | boolean | false | 路由跳转时是否替换当前历史记录（`replaceUrl`） |

**未实现（深度债）**

| 上游属性 | 类别 | 原因 |
| --- | --- | --- |
| `default` | Angular 惯用映射 | Angular 用 <ng-content> 承载面包屑文字 |
| `onClick` | Angular 惯用映射 | Angular 用原生 (click)；options 支持 onClick(MouseEvent) 回调 |
| `router` | Angular 惯用映射 | Angular 用 DI 注入 Router（可选），不接受 Vue Router 实例输入 |

## 文档示例

- `packages/docs/src/app/docs/breadcrumb/demos/breadcrumb-base.ts`
- `packages/docs/src/app/docs/breadcrumb/demos/breadcrumb-collapse.ts`
- `packages/docs/src/app/docs/breadcrumb/demos/breadcrumb-options.ts`
- `packages/docs/src/app/docs/breadcrumb/demos/breadcrumb-router.ts`
- `packages/docs/src/app/docs/breadcrumb/demos/breadcrumb-separator.ts`
