# Scrollbar 滚动条 · 开发进度

> 本文件由 `pnpm gen:progress` 生成，请勿手改；进度真相是 `align-check` 与源码。

- 目录：`packages/ng-components/src/components/scrollbar/`
- 文档页：`/scrollbar`（`packages/docs/src/app/docs/scrollbar/scrollbar.component.ts`）
- 状态：✅ 已对齐上游全部属性

## 概览

| 指标 | 数值 |
| --- | --- |
| 上游属性 | 11 |
| 已对齐 | 10 |
| 覆盖率 | 90.9% |
| 深度债 | 0（D1 0 / D2 0 / D3 0） |
| Angular 惯用映射 | 1（插槽 / 双向绑定 / 事件名，不计债） |
| 未登记缺失 | 0 |
| 文档示例 | 8 个 |

## 组件明细

### `TScrollbar`（`<t-scrollbar>`）

上游接口 `TdScrollbarProps`；上游属性 11、已对齐 10（90.9%）；深度债 0 项；未登记缺失 0 项。

**已实现输入**

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `autoExpand` | boolean | true | 是否在悬停轨道 / 拖拽时把轨道从 8px 加宽到 12px |
| `autoresize` | boolean | true | 只给 container.maxHeight / maxWidth 时，根节点 height 是否取 auto（false 时取 maxHeight 值） |
| `container` | ScrollbarContainer \| undefined | undefined | 容器尺寸：height / maxHeight / width / maxWidth，数字按 px 处理 |
| `disabled` | boolean | false | 禁用滚动：根节点加 `t-scrollbar--disabled`（vendor 让 wrap overflow hidden），不渲染滑块、不响应拖拽 / 滚轮 / 键盘 |
| `step` | ScrollbarStep \| undefined | undefined | 键盘 / 滚轮步进（px）：传了对应轴数值时该轴的滚轮与方向键按 step 步进，Ctrl + 滚轮不拦截 |
| `tabindex` | string \| number \| undefined | undefined | 滚动容器（`.t-scrollbar__wrap`）的 tabindex；传入后可用方向键按 step 滚动。 未传时：当前有溢出且未禁用会自动回退为 `0`（本库 a11y 约定：可滚动区域必须可聚焦；上游默认不设），无溢出时不加。 |
| `thumbMinSize` | number | 20 | 滑块最小尺寸（px）：内容再长滑块也不会小于该值（不超过可视区尺寸） |
| `viewClassName` | string | '' | 视图层（`.t-scrollbar__view`）附加类名 |
| `visibility` | ScrollbarVisibility | 'hover' | 滑块可见性：always 常显、hover 悬停或拖拽时显示、hide 隐藏（不渲染滑块） |
| `wrapClassName` | string | '' | 滚动容器（`.t-scrollbar__wrap`）附加类名 |

**已实现事件**

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `scroll` | ScrollbarScrollEvent | 滚动时发出，载荷为当前 scrollTop / scrollLeft |

**未实现（深度债）**

| 上游属性 | 类别 | 原因 |
| --- | --- | --- |
| `onScroll` | Angular 惯用映射 | Angular 用 (scroll) 输出，载荷 { scrollTop, scrollLeft } |

## 文档示例

- `packages/docs/src/app/docs/scrollbar/demos/scrollbar-auto-expand.ts`
- `packages/docs/src/app/docs/scrollbar/demos/scrollbar-basic.ts`
- `packages/docs/src/app/docs/scrollbar/demos/scrollbar-container.ts`
- `packages/docs/src/app/docs/scrollbar/demos/scrollbar-disabled.ts`
- `packages/docs/src/app/docs/scrollbar/demos/scrollbar-methods.ts`
- `packages/docs/src/app/docs/scrollbar/demos/scrollbar-scroll.ts`
- `packages/docs/src/app/docs/scrollbar/demos/scrollbar-step.ts`
- `packages/docs/src/app/docs/scrollbar/demos/scrollbar-visibility.ts`
