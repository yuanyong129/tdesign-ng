# Transfer 穿梭框 · 开发进度

> 本文件由 `pnpm gen:progress` 生成，请勿手改；进度真相是 `align-check` 与源码。

- 目录：`packages/ng-components/src/components/transfer/`
- 文档页：`/transfer`（`packages/docs/src/app/docs/transfer/transfer.component.ts`）
- 状态：✅ 已对齐上游全部属性

## 概览

| 指标 | 数值 |
| --- | --- |
| 上游属性 | 26 |
| 已对齐 | 21 |
| 覆盖率 | 80.8% |
| 深度债 | 0（D1 0 / D2 0 / D3 0） |
| Angular 惯用映射 | 5（插槽 / 双向绑定 / 事件名，不计债） |
| 未登记缺失 | 0 |
| 文档示例 | 6 个 |

## 组件明细

### `TTransfer`（`<t-transfer>`）

上游接口 `TdTransferProps`；上游属性 26、已对齐 21（80.8%）；深度债 0 项；未登记缺失 0 项。

**已实现输入**

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `data` | TransferItem[] | [] | 数据源 |
| `targetValue` | TransferValue[] \| undefined | undefined | 目标列表的值，受控；配合 `targetValueChange` 支持双向绑定 |
| `defaultTargetValue` | TransferValue[] | [] | 目标列表的初始值，非受控 |
| `targetSort` | TransferTargetSort | 'original' | 移到右侧后新值的排序策略 |
| `direction` | TransferDirection | 'both' | 操作方向限制，`left` 只能左移、`right` 只能右移 |
| `disabled` | TransferSideOption<boolean> | false | 是否禁用，传数组时依次作用于左右列表 |
| `checked` | TransferValue[] \| undefined | undefined | 两侧合并的勾选值，受控 |
| `defaultChecked` | TransferValue[] | [] | 勾选值的初始值，非受控 |
| `sourceChecked` | TransferValue[] \| undefined | undefined | 左侧勾选值，受控；优先于 `checked` |
| `targetChecked` | TransferValue[] \| undefined | undefined | 右侧勾选值，受控；优先于 `checked` |
| `search` | TransferSideOption<boolean> | false | 是否开启两侧搜索框，传数组时按侧开启 |
| `filter` | TransferFilter \| undefined | undefined | 自定义搜索过滤函数 |
| `searchPlaceholder` | string \| string[] \| undefined | '' | 搜索框占位文字，传数组时按侧设置 |
| `title` | TransferListContent[] | [] | 左右列表标题，依次为左侧、右侧 |
| `footer` | TransferListContent[] | [] | 左右列表底部内容，依次为左侧、右侧 |
| `empty` | TransferListContent[] | [] | 左右列表空态内容，依次为左侧、右侧 |
| `operation` | string \| string[] | [] | 中间操作按钮文字，传数组时依次为左移、右移按钮 |
| `transferItem` | TemplateRef<TransferItemContext> \| undefined | undefined | 自定义列表项内容 |
| `showCheckAll` | TransferSideOption<boolean> | true | 是否展示列表头部的全选开关，传数组时按侧设置 |
| `height` | string \| number \| undefined | undefined | 列表高度，数字按 `px` 处理 |
| `oneWay` | boolean | false | 是否只允许从左向右单向移动 |
| `keys` | TransferKeys \| undefined | undefined | 自定义字段名，默认 label / value / children / disabled，写法与 Select / Tree 的 `keys` 一致。 `children` 只在 `tree` 模式下参与嵌套渲染。 |
| `checkboxProps` | TransferCheckboxProps \| undefined | undefined | 逐项复选框配置白名单：只支持 `readonly` / `name` / `title`； `checked` / `indeterminate` / `disabled` / `label` 由穿梭框管理。 |
| `pagination` | TransferPagination \| TransferPagination[] \| undefined | undefined | 列表内分页，对象或按侧数组；只有 `pageSize` / `defaultPageSize` 大于 0 时才真正分页。 页码、每页条数、总数与 `size="small"` / `theme="simple"` 由 Transfer 计算并回写。 |
| `targetDraggable` | boolean | false | 目标列表是否可拖拽排序（原生 HTML5 DnD，只在普通列表模式生效；树形模式忽略）。 拖拽只重排 `targetValue`，不会改变勾选值。 |
| `tree` | TransferTreeProps \| undefined | undefined | 树形穿梭配置。设置后列表改为树形渲染（嵌套数据 + 展开/折叠 + 父子勾选联动）， 勾选值取叶子节点值；分页按根节点切页。 |

**已实现事件**

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `change` | TransferChangeEvent | 移动事件，携带移动前后的状态 |
| `targetValueChange` | TransferValue[] | 目标值变化事件，用于双向绑定 |
| `checkedChange` | TransferCheckedChangeEvent | 勾选变化事件 |
| `sourceCheckedChange` | TransferValue[] | 左侧勾选变化事件 |
| `targetCheckedChange` | TransferValue[] | 右侧勾选变化事件 |
| `search` | TransferSearchEvent | 搜索事件 |
| `scroll` | TransferScrollEvent | 列表滚动事件 |
| `pageChange` | TransferPageChangeEvent | 分页变化事件，负载为 `{ current, previous, pageSize, type }` |

**未实现（深度债）**

| 上游属性 | 类别 | 原因 |
| --- | --- | --- |
| `onChange` | Angular 惯用映射 | Angular 用 (change) 输出 { value, movedKeys, source, target, data } |
| `onCheckedChange` | Angular 惯用映射 | Angular 用 (checkedChange) 输出 { checked, sourceChecked, targetChecked, type } |
| `onPageChange` | Angular 惯用映射 | Angular 用 (pageChange) 输出 { current, previous, pageSize, type } |
| `onScroll` | Angular 惯用映射 | Angular 用 (scroll) 输出 { e, bottomDistance, type } |
| `onSearch` | Angular 惯用映射 | Angular 用 (search) 输出 { query, type, trigger, e } |

## 文档示例

- `packages/docs/src/app/docs/transfer/demos/transfer-base.ts`
- `packages/docs/src/app/docs/transfer/demos/transfer-disabled.ts`
- `packages/docs/src/app/docs/transfer/demos/transfer-draggable.ts`
- `packages/docs/src/app/docs/transfer/demos/transfer-pagination-keys.ts`
- `packages/docs/src/app/docs/transfer/demos/transfer-search.ts`
- `packages/docs/src/app/docs/transfer/demos/transfer-tree.ts`
