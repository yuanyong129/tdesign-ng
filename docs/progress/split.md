# Split 分割面板 · 开发进度

> 本文件由 `pnpm gen:progress` 生成，请勿手改；进度真相是 `align-check` 与源码。

- 目录：`packages/ng-components/src/components/split/`
- 文档页：`/split`（`packages/docs/src/app/docs/split/split.component.ts`）
- 状态：✅ 已对齐上游全部属性

## 概览

| 指标 | 数值 |
| --- | --- |
| 上游属性 | 14 |
| 已对齐 | 11 |
| 覆盖率 | 78.6% |
| 深度债 | 0（D1 0 / D2 0 / D3 0） |
| Angular 惯用映射 | 3（插槽 / 双向绑定 / 事件名，不计债） |
| 未登记缺失 | 0 |
| 文档示例 | 7 个 |

## 组件明细

### `TSplit`（`<t-split>`）

上游接口 `TdSplitProps`；上游属性 10、已对齐 7（70.0%）；深度债 0 项；未登记缺失 0 项。

**已实现输入**

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `direction` | SplitDirection | 'horizontal' | 排列方向 |
| `draggerIcon` | SplitDraggerIcon | undefined | 拖拽条图标，支持字符串或模板 |
| `lazy` | boolean | false | 是否延迟更新尺寸：拖拽过程中只移动拖拽条，松开后才更新面板尺寸 |
| `panelSize` | SplitPanelSize \| undefined | undefined | 面板全局最小/最大尺寸（px），面板自身 min/max 优先 |
| `splitClassName` | string | '' | 拖拽条附加类名 |
| `splitSize` | number | 6 | 拖拽条尺寸（px） |
| `splitStyle` | SplitStyle \| undefined | undefined | 拖拽条内联样式 |

**已实现事件**

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `resizeStart` | number[] | 拖拽开始时触发，载荷为当前尺寸数组 |
| `resize` | number[] | 拖拽过程中触发，载荷为最新尺寸数组 |
| `resizeEnd` | number[] | 拖拽结束时触发，载荷为最终尺寸数组 |

**未实现（深度债）**

| 上游属性 | 类别 | 原因 |
| --- | --- | --- |
| `onResize` | Angular 惯用映射 | Angular 用 (resize) 输出，载荷 sizes: number[] |
| `onResizeEnd` | Angular 惯用映射 | Angular 用 (resizeEnd) 输出，载荷 sizes: number[] |
| `onResizeStart` | Angular 惯用映射 | Angular 用 (resizeStart) 输出，载荷 sizes: number[] |

### `TSplitPanel`（`<t-split-panel>`）

上游接口 `TdSplitPanelProps`；上游属性 4、已对齐 4（100.0%）；深度债 0 项；未登记缺失 0 项。

**已实现输入**

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `defaultSize` | string \| number \| undefined | undefined | 初始面板大小，支持数字 px 或 '百分比' 字符串 |
| `max` | string \| number \| undefined | undefined | 当前面板的最大尺寸，支持数字 px 或 '百分比' 字符串；继承父级 panelSize.max |
| `min` | string \| number \| undefined | undefined | 当前面板的最小尺寸，支持数字 px 或 '百分比' 字符串；继承父级 panelSize.min |
| `resizable` | boolean | true | 是否允许拖拽调整该面板 |

## 文档示例

- `packages/docs/src/app/docs/split/demos/split-base.ts`
- `packages/docs/src/app/docs/split/demos/split-dragger-icon.ts`
- `packages/docs/src/app/docs/split/demos/split-events.ts`
- `packages/docs/src/app/docs/split/demos/split-lazy.ts`
- `packages/docs/src/app/docs/split/demos/split-multi.ts`
- `packages/docs/src/app/docs/split/demos/split-size.ts`
- `packages/docs/src/app/docs/split/demos/split-vertical.ts`
