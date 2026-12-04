# Upload 上传 · 开发进度

> 本文件由 `pnpm gen:progress` 生成，请勿手改；进度真相是 `align-check` 与源码。

- 目录：`packages/ng-components/src/components/upload/`
- 文档页：`/upload`（`packages/docs/src/app/docs/upload/upload.component.ts`）
- 状态：✅ 已对齐上游全部属性

## 概览

| 指标 | 数值 |
| --- | --- |
| 上游属性 | 63 |
| 已对齐 | 47 |
| 覆盖率 | 74.6% |
| 深度债 | 0（D1 0 / D2 0 / D3 0） |
| Angular 惯用映射 | 16（插槽 / 双向绑定 / 事件名，不计债） |
| 未登记缺失 | 0 |
| 文档示例 | 7 个 |

## 组件明细

### `TUpload`（`<t-upload>`）

上游接口 `TdUploadProps`；上游属性 63、已对齐 47（74.6%）；深度债 0 项；未登记缺失 0 项。

**已实现输入**

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `accept` | string | '' | 接受的文件类型 |
| `action` | string | '' | 上传地址 |
| `allowUploadDuplicateFile` | boolean | false | 是否允许同名文件 |
| `autoUpload` | boolean | true | 是否自动上传 |
| `beforeAllFilesUpload` | ((files: UploadFile[]) => boolean \| Promise<boolean>) \| undefined | undefined | 全部文件上传前 |
| `beforeUpload` | ((file: UploadFile) => boolean \| Promise<boolean>) \| undefined | undefined | 单个文件上传前 |
| `data` | Record<string, unknown> \| ((files: UploadFile[]) => Record<string, unknown>) | {} | 表单数据 |
| `disabled` | boolean | false | 是否禁用 |
| `draggable` | boolean | false | 是否启用拖拽 |
| `fileListDisplay` | UploadFileListTemplate \| undefined | undefined | 文件列表模板 |
| `files` | UploadFile[] | [] | 文件列表 |
| `format` | ((file: File) => UploadFile) \| undefined | undefined | 文件格式化 |
| `formatRequest` | ((data: Record<string, unknown>) => Record<string, unknown>) \| undefined | undefined | 请求数据格式化 |
| `formatResponse` | ((response: ResponseType, context: FormatResponseContext) => ResponseType) \| undefined | undefined | 响应格式化 |
| `headers` | Record<string, string> | {} | 请求头 |
| `max` | number | 0 | 文件数量上限 |
| `method` | UploadRequestMethod | 'POST' | 请求方法 |
| `mockProgressDuration` | number | 300 | mock 进度间隔 |
| `multiple` | boolean | false | 是否多选 |
| `name` | string | 'file' | 上传字段名 |
| `placeholder` | string | '' | 占位提示 |
| `requestMethod` | ((files: UploadFile \| UploadFile[]) => Promise<RequestMethodResponse>) \| undefined | undefined | 自定义上传方法 |
| `showUploadProgress` | boolean | true | 是否显示上传进度 |
| `sizeLimit` | UploadSizeLimit \| undefined | undefined | 文件大小限制 |
| `status` | UploadTipsStatus | 'default' | 提示状态 |
| `theme` | UploadTheme | 'file' | 上传形态 |
| `tips` | UploadTips \| undefined | undefined | 提示文案 |
| `trigger` | UploadTriggerTemplate \| undefined | undefined | 触发器模板 |
| `uploadAllFilesInOneRequest` | boolean | false | 是否单请求上传 |
| `uploadPastedFiles` | boolean | true | 是否允许粘贴上传 |
| `useMockProgress` | boolean | true | 是否使用 mock 进度 |
| `withCredentials` | boolean | false | 是否携带凭证 |
| `abridgeName` | number[] \| undefined | undefined | 文件名省略规则：`[保留前缀长度, 保留后缀长度]`，中文按 1、其他字符按 2 计权，中间用 `…` 代替。 |
| `showThumbnail` | boolean | false | file-flow 列表是否显示文件缩略图；图片类型走 `t-image`，其他类型显示文件图标。 |
| `showImageFileName` | boolean | true | image / image-flow 是否显示文件名。 |
| `imageViewerProps` | UploadImageViewerProps \| undefined | undefined | 图片预览配置白名单，只收 Upload 真正消费的 ImageViewer 字段； 图片列表、当前下标、显隐与触发器由 Upload 管理。 |
| `cancelUploadButton` | UploadCancelButton \| null \| undefined | undefined | 取消上传按钮：`null` 不渲染，对象走 TButton 白名单，模板完全自定义； 渲染在 image-flow / file-flow 的底部操作区（非自动上传时），未上传中为禁用态。 |
| `uploadButton` | UploadUploadButton \| null \| undefined | undefined | 批量上传按钮：`null` 不渲染，对象走 TButton 白名单，模板完全自定义； 渲染在 image-flow / file-flow 的底部操作区（非自动上传时）。 |
| `isBatchUpload` | boolean | false | 批量上传语义：上传成功后替换整个列表（不拼接历史文件）、跳过 `max` 的逐次累加限制， 并在 file-flow 里把「删除」合并成一列批量操作。 |
| `triggerButtonProps` | UploadTriggerButtonProps \| undefined | undefined | 触发器按钮配置白名单（TButton 字段），默认 `variant="outline"` 且带上传图标。 |
| `inputAttributes` | UploadInputAttributes \| undefined | undefined | 隐藏 file input 的原生属性白名单；`type` / `value` / `multiple` / `accept` / `disabled` / `onChange` 由组件管理，不能覆盖。 |
| `dragContent` | UploadDragContent \| undefined | undefined | 自定义拖拽区内容（字符串或模板），仅在 `theme="custom"` 且 `draggable` 时替换拖拽区。 |
| `locale` | UploadLocale \| undefined | undefined | 文案配置，覆盖 ConfigProvider 的 `upload` 配置；未提供的字段逐个回落到全局配置。 |

**已实现事件**

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `change` | UploadChangeEvent | 文件列表变化 |
| `progress` | UploadProgressContext | 上传进度 |
| `success` | UploadSuccessContext | 上传成功 |
| `fail` | UploadFailContext | 上传失败 |
| `remove` | UploadRemoveContext | 文件移除 |
| `selectChange` | UploadSelectChangeEvent | 选择文件变化 |
| `cancelUpload` | void | 取消上传 |
| `preview` | UploadPreviewContext | 预览文件 |
| `validate` | UploadValidateContext | 文件校验 |
| `dragenter` | UploadDragEvent | 拖拽进入 |
| `dragleave` | UploadDragEvent | 拖拽离开 |
| `drop` | UploadDragEvent | 文件释放 |
| `waitingUploadFilesChange` | UploadWaitingFilesContext | 待上传文件变化 |
| `oneFileFail` | UploadFailContext | 单个文件上传失败 |
| `oneFileSuccess` | UploadSuccessContext | 单个文件上传成功 |

**未实现（深度债）**

| 上游属性 | 类别 | 原因 |
| --- | --- | --- |
| `default` | Angular 惯用映射 | Angular 用 <ng-content> 投影自定义内容，仅在 theme=custom 时生效 |
| `onCancelUpload` | Angular 惯用映射 | Angular 用 (cancelUpload) 输出 |
| `onChange` | Angular 惯用映射 | Angular 用 (change) 输出，参数含 trigger/value/file/files/index/e |
| `onDragenter` | Angular 惯用映射 | Angular 用 (dragenter) 输出，参数 { e } |
| `onDragleave` | Angular 惯用映射 | Angular 用 (dragleave) 输出，参数 { e } |
| `onDrop` | Angular 惯用映射 | Angular 用 (drop) 输出，参数 { e } |
| `onFail` | Angular 惯用映射 | Angular 用 (fail) 输出，参数 { e, failedFiles, currentFiles, file, response } |
| `onOneFileFail` | Angular 惯用映射 | Angular 用 (oneFileFail) 输出（逐文件失败） |
| `onOneFileSuccess` | Angular 惯用映射 | Angular 用 (oneFileSuccess) 输出（逐文件成功） |
| `onPreview` | Angular 惯用映射 | Angular 用 (preview) 输出，参数 { file, index, e } |
| `onProgress` | Angular 惯用映射 | Angular 用 (progress) 输出，参数 { file, percent, type, XMLHttpRequest } |
| `onRemove` | Angular 惯用映射 | Angular 用 (remove) 输出，参数 { e, index, file } |
| `onSelectChange` | Angular 惯用映射 | Angular 用 (selectChange) 输出，参数 { files, currentSelectedFiles } |
| `onSuccess` | Angular 惯用映射 | Angular 用 (success) 输出，参数 { file, files, response } |
| `onValidate` | Angular 惯用映射 | Angular 用 (validate) 输出，参数 { type, files } |
| `onWaitingUploadFilesChange` | Angular 惯用映射 | Angular 用 (waitingUploadFilesChange) 输出 |

## 文档示例

- `packages/docs/src/app/docs/upload/demos/upload-base.ts`
- `packages/docs/src/app/docs/upload/demos/upload-batch.ts`
- `packages/docs/src/app/docs/upload/demos/upload-config.ts`
- `packages/docs/src/app/docs/upload/demos/upload-custom-drag.ts`
- `packages/docs/src/app/docs/upload/demos/upload-drag.ts`
- `packages/docs/src/app/docs/upload/demos/upload-image.ts`
- `packages/docs/src/app/docs/upload/demos/upload-list.ts`
