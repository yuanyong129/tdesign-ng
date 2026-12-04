# Tree 树 · 开发进度

> 本文件由 `pnpm gen:progress` 生成，请勿手改；进度真相是 `align-check` 与源码。

- 目录：`packages/ng-components/src/components/tree/`
- 文档页：`/tree`（`packages/docs/src/app/docs/tree/tree.component.ts`）
- 状态：✅ 已对齐上游全部属性

## 概览

| 指标 | 数值 |
| --- | --- |
| 上游属性 | 50 |
| 已对齐 | 37 |
| 覆盖率 | 74.0% |
| 深度债 | 0（D1 0 / D2 0 / D3 0） |
| Angular 惯用映射 | 13（插槽 / 双向绑定 / 事件名，不计债） |
| 未登记缺失 | 0 |
| 文档示例 | 8 个 |

## 组件明细

### `TTree`（`<t-tree>`）

上游接口 `TdTreeProps`；上游属性 50、已对齐 37（74.0%）；深度债 0 项；未登记缺失 0 项。

**已实现输入**

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `activable` | boolean | false | 是否显示激活态 |
| `activeMultiple` | boolean | false | 是否允许多个节点同时处于激活态 |
| `actived` | TreeValue[] \| undefined | undefined | 激活的节点值，受控用法 |
| `defaultActived` | TreeValue[] | [] | 默认激活的节点值 |
| `checkable` | boolean | false | 是否显示复选框 |
| `checkStrictly` | boolean | false | 是否禁用复选框的父子联动，为 true 时各节点互不影响 |
| `data` | TreeOption[] | [] | 树形数据 |
| `disableCheck` | boolean \| ((node: TreeNodeModel) => boolean) | false | 是否禁用某个节点的复选框，可传布尔值或 `(node) => boolean` |
| `disabled` | boolean | false | 是否禁用整棵树 |
| `empty` | string \| undefined | 暂无数据 | 空数据时的提示文案 |
| `expandAll` | boolean | false | 是否默认展开全部节点 |
| `expandLevel` | number | 0 | 默认展开的层级，节点 `level < expandLevel` 时展开 |
| `expandMutex` | boolean | false | 是否只允许同级的展开一个节点 |
| `expandOnClickNode` | boolean | false | 点击节点时是否展开 |
| `expandParent` | boolean | false | 展开节点时是否一并展开其祖先 |
| `expanded` | TreeValue[] \| undefined | undefined | 展开的节点值，受控用法 |
| `defaultExpanded` | TreeValue[] | [] | 默认展开的节点值 |
| `height` | string \| number \| undefined | undefined | 树的高度，超出后滚动 |
| `hover` | boolean | false | 节点悬停时是否高亮 |
| `icon` | boolean | true | 是否显示展开图标 |
| `keys` | TreeKeys | {} | 自定义字段名，默认 value / label / children / disabled |
| `label` | boolean | true | 是否显示节点文案 |
| `lazy` | boolean | true | 是否启用懒加载，`children: true` 的节点在展开时调用 `load` |
| `line` | boolean | false | 是否显示连接线 |
| `load` | ((node: TreeNodeModel) => TreeOption[] \| Promise<TreeOption[]>) \| undefined | undefined | 懒加载回调，返回子节点数组（可返回 Promise） |
| `loading` | boolean | false | 是否显示整棵树的加载态 |
| `maxHeight` | string \| number \| undefined | undefined | 树的最大高度，超出后滚动 |
| `size` | TreeSize | medium | 树尺寸；样式表里没有 tree 的尺寸规则，当前只保留接口 |
| `transition` | boolean | true | 是否开启展开收起的过渡动画 |
| `value` | TreeValue[] \| undefined | undefined | 勾选值，受控用法；配合 valueChange 支持 `[(value)]` |
| `defaultValue` | TreeValue[] | [] | 默认勾选值 |
| `valueMode` | TreeValueMode | onlyLeaf | 勾选值的回传模式：onlyLeaf 只回传叶子，parentFirst 父级全选时回传父级，all 父子都回传 |
| `filter` | ((node: TreeNodeModel) => boolean) \| undefined | undefined | 过滤函数，返回 true 的节点及其祖先保留并高亮 |
| `allowFoldNodeOnFilter` | boolean | false | 过滤时只保留祖先已展开的命中节点；false（默认）自动展开命中路径 |
| `draggable` | boolean | false | 是否可拖拽排序；节点数据里的 `draggable` 可按节点覆盖 |
| `allowDrop` | ((context: TreeAllowDropContext) => boolean) \| undefined | undefined | 拖拽落点校验，返回 false 时本次放下被拒绝且不触发 `(drop)` |
| `checkProps` | TreeCheckProps \| undefined | undefined | 复选框配置白名单，只支持 `readonly` |
| `checkAllAffectedBy` | TreeCheckAllAffectedBy | 'all' | 全选联动范围：all 统计全部子节点，onlyEnabled 只统计未禁用子节点 |
| `scroll` | TreeScroll \| undefined | undefined | 大数据量滚动：virtual 固定行高窗口化，lazy 按滚动逐段渲染 |

**已实现事件**

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `valueChange` | TreeValue[] | 勾选值变化时触发 |
| `expandedChange` | TreeValue[] | 展开值变化时触发 |
| `activedChange` | TreeValue[] | 激活值变化时触发 |
| `expand` | TreeExpandEvent | 节点展开或收起时触发 |
| `change` | TreeChangeEvent | 节点勾选状态变化时触发 |
| `active` | TreeActiveEvent | 节点激活状态变化时触发 |
| `click` | TreeClickEvent | 节点被点击时触发 |
| `scrollChange` | TreeScrollEvent | 树滚动时触发 |
| `dragStart` | TreeDragEvent | 拖拽开始 |
| `dragEnd` | TreeDragEvent | 拖拽结束 |
| `dragOver` | TreeDragEvent | 拖拽经过某个节点 |
| `dragLeave` | TreeDragEvent | 拖拽离开某个节点 |
| `drop` | TreeDropEvent | 放下，携带拖拽节点、落点节点与位置 |

**未实现（深度债）**

| 上游属性 | 类别 | 原因 |
| --- | --- | --- |
| `modelValue` | Angular 惯用映射 | Angular 用 value + [(value)] 双向绑定 |
| `onActive` | Angular 惯用映射 | Angular 用 (active) 输出 { value, node, e, trigger } |
| `onChange` | Angular 惯用映射 | Angular 用 (change) 输出 { value, node, e, trigger } |
| `onClick` | Angular 惯用映射 | Angular 用 (click) 输出 { node, e } |
| `onDragEnd` | Angular 惯用映射 | Angular 用 (dragEnd) 输出 { node, e } |
| `onDragLeave` | Angular 惯用映射 | Angular 用 (dragLeave) 输出 { node, e } |
| `onDragOver` | Angular 惯用映射 | Angular 用 (dragOver) 输出 { node, e } |
| `onDragStart` | Angular 惯用映射 | Angular 用 (dragStart) 输出 { node, e } |
| `onDrop` | Angular 惯用映射 | Angular 用 (drop) 输出 { dragNode, dropNode, dropPosition, e } |
| `onExpand` | Angular 惯用映射 | Angular 用 (expand) 输出 { value, node, e, trigger } |
| `onLoad` | Angular 惯用映射 | Angular 用 load 回调输入承担加载通知；同名输出与输入冲突，不提供 |
| `onScroll` | Angular 惯用映射 | Angular 用 (scrollChange) 输出 { e }；scroll 输入占用了同名成员 |
| `operations` | Angular 惯用映射 | Angular 用 <ng-template tTreeOperations> 插槽投影 |

## 文档示例

- `packages/docs/src/app/docs/tree/demos/tree-base.ts`
- `packages/docs/src/app/docs/tree/demos/tree-checkable.ts`
- `packages/docs/src/app/docs/tree/demos/tree-config.ts`
- `packages/docs/src/app/docs/tree/demos/tree-drag.ts`
- `packages/docs/src/app/docs/tree/demos/tree-filter.ts`
- `packages/docs/src/app/docs/tree/demos/tree-lazy.ts`
- `packages/docs/src/app/docs/tree/demos/tree-operations.ts`
- `packages/docs/src/app/docs/tree/demos/tree-virtual.ts`
