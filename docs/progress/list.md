# List 列表 · 开发进度

> 本文件由 `pnpm gen:progress` 生成，请勿手改；进度真相是 `align-check` 与源码。

- 目录：`packages/ng-components/src/components/list/`
- 文档页：`/list`（`packages/docs/src/app/docs/list/list.component.ts`）
- 状态：✅ 已对齐上游全部属性

## 概览

| 指标 | 数值 |
| --- | --- |
| 上游属性 | 10 |
| 已对齐 | 8 |
| 覆盖率 | 80.0% |
| 深度债 | 0（D1 0 / D2 0 / D3 0） |
| Angular 惯用映射 | 2（插槽 / 双向绑定 / 事件名，不计债） |
| 未登记缺失 | 0 |
| 文档示例 | 5 个 |

## 组件明细

### `TList`（`<t-list>`）

上游接口 `TdListProps`；上游属性 10、已对齐 8（80.0%）；深度债 0 项；未登记缺失 0 项。

**已实现输入**

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `header` | string \| undefined | undefined | 列表头部内容 |
| `footer` | string \| undefined | undefined | 列表底部内容 |
| `layout` | ListLayout | 'horizontal' | 操作区排列方式，vertical 时操作区另起一行 |
| `size` | ListSize | 'medium' | 列表尺寸 |
| `split` | boolean | false | 是否显示分划线 |
| `stripe` | boolean | false | 是否显示斑马纹 |
| `asyncLoading` | string \| undefined | undefined | 异步加载状态，loading 显示加载图标，load-more 显示「加载更多」 |
| `scroll` | ListScrollOptions \| undefined | undefined | 虚拟滚动配置。`type: 'virtual'` 且传了 `items` 时启用固定行高窗口化； `rowHeight` 默认 46（vendor 列表行高），`bufferSize` 默认 10。 上游的 `lazy` / `threshold` / `fixedRows` 暂未实现。 |
| `items` | readonly T[] \| undefined | undefined | 数据驱动模式的数据源。传了该输入后，列表按数据渲染，行模板用 `[tListItem]` 提供； 不传时保持原有的 `<t-list-item>` 内容投影模式。 |
| `height` | string \| number \| undefined | undefined | 列表滚动容器高度，数字按 px 处理。虚拟滚动未设置 `height` / `maxHeight` 时兜底 300px。 |
| `maxHeight` | string \| number \| undefined | undefined | 列表滚动容器最大高度，数字按 px 处理。 |

**已实现事件**

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `loadMore` | ListLoadMoreEvent | 点击加载更多时触发 |
| `scrollChange` | ListScrollEvent | 列表滚动时触发 |

**未实现（深度债）**

| 上游属性 | 类别 | 原因 |
| --- | --- | --- |
| `onLoadMore` | Angular 惯用映射 | Angular 用 (loadMore) 输出 |
| `onScroll` | Angular 惯用映射 | Angular 用 (scrollChange) 输出，参数是 { originalEvent, scrollTop, scrollBottom } |

## 文档示例

- `packages/docs/src/app/docs/list/demos/list-action.ts`
- `packages/docs/src/app/docs/list/demos/list-async.ts`
- `packages/docs/src/app/docs/list/demos/list-basic.ts`
- `packages/docs/src/app/docs/list/demos/list-style.ts`
- `packages/docs/src/app/docs/list/demos/list-virtual.ts`
