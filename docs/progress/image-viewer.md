# ImageViewer 图片预览 · 开发进度

> 本文件由 `pnpm gen:progress` 生成，请勿手改；进度真相是 `align-check` 与源码。

- 目录：`packages/ng-components/src/components/image-viewer/`
- 文档页：`/image-viewer`（`packages/docs/src/app/docs/image-viewer/image-viewer.component.ts`）
- 状态：✅ 已对齐上游全部属性

## 概览

| 指标 | 数值 |
| --- | --- |
| 上游属性 | 23 |
| 已对齐 | 19 |
| 覆盖率 | 82.6% |
| 深度债 | 0（D1 0 / D2 0 / D3 0） |
| Angular 惯用映射 | 4（插槽 / 双向绑定 / 事件名，不计债） |
| 未登记缺失 | 0 |
| 文档示例 | 4 个 |

## 组件明细

### `TImageViewer`（`<t-image-viewer>`）

上游接口 `TdImageViewerProps`；上游属性 23、已对齐 19（82.6%）；深度债 0 项；未登记缺失 0 项。

**已实现输入**

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `attach` | ImageViewerAttachNode | undefined | 挂载节点、选择器或函数，无效目标保留原位；预览仍使用视口布局 |
| `closeBtn` | boolean \| ImageViewerContent | true | 关闭按钮 |
| `closeOnEscKeydown` | boolean | true | 是否允许按 Esc 关闭 |
| `closeOnOverlay` | boolean | false | 是否允许点击遮罩关闭 |
| `draggable` | boolean \| undefined | undefined | 是否允许拖拽 |
| `imageReferrerpolicy` | ImageViewerReferrerpolicy \| undefined | undefined | referrer 策略 |
| `imageScale` | Partial<ImageScale> \| undefined | undefined | 缩放配置 |
| `viewerScale` | ImageViewerScale \| undefined | undefined | modeless 面板最小宽高（像素），受视口约束；全屏模式忽略 |
| `images` | ImageViewerImage[] | [] | 图片列表 |
| `index` | number \| undefined | undefined | 当前图片序号，受控只发提案 |
| `defaultIndex` | number | 0 | 当前图片序号初始值，只初始化一次 |
| `mode` | ImageViewerMode | 'modal' | 展示形态 |
| `navigationArrow` | boolean \| ImageViewerContent | true | 切换箭头 |
| `showOverlay` | boolean \| undefined | undefined | 是否显示遮罩 |
| `title` | ImageViewerContent | undefined | 标题 |
| `trigger` | ImageViewerContent | undefined | 自定义触发器 |
| `visible` | boolean \| undefined | undefined | 是否显示预览器，受控只发提案 |
| `defaultVisible` | boolean | false | 是否默认显示，只初始化一次 |
| `zIndex` | number \| undefined | undefined | 层级 |

**已实现事件**

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `visibleChange` | boolean | 显示状态变化 |
| `close` | ImageViewerCloseEvent | 关闭 |
| `indexChange` | ImageViewerIndexChangeEvent | 当前图片变化 |
| `download` | string \| File | 下载，订阅时接管默认动作 |

**未实现（深度债）**

| 上游属性 | 类别 | 原因 |
| --- | --- | --- |
| `modelValue` | Angular 惯用映射 | Angular 用 [(visible)] 双向绑定 + (visibleChange) 表达同一语义 |
| `onClose` | Angular 惯用映射 | Angular 用 (close) 输出，参数 { trigger, e } |
| `onDownload` | Angular 惯用映射 | Angular 用 (download) 输出，参数 string \| File |
| `onIndexChange` | Angular 惯用映射 | Angular 用 (indexChange) 输出，参数 { index, trigger } |

## 文档示例

- `packages/docs/src/app/docs/image-viewer/demos/image-viewer-base.ts`
- `packages/docs/src/app/docs/image-viewer/demos/image-viewer-keyboard.ts`
- `packages/docs/src/app/docs/image-viewer/demos/image-viewer-lifecycle.ts`
- `packages/docs/src/app/docs/image-viewer/demos/image-viewer-tools.ts`
