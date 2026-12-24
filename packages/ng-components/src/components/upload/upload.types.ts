import type { TemplateRef } from '@angular/core';
import type { ButtonShape, ButtonSize, ButtonTag, ButtonTheme, ButtonType, ButtonVariant } from '../button/button.types';
import type { LoadingOptions } from '../loading/loading.types';
import type {
  ImageScale,
  ImageViewerAttachNode,
  ImageViewerContent,
  ImageViewerMode,
  ImageViewerReferrerpolicy,
  ImageViewerScale,
} from '../image-viewer/image-viewer.component';

/** 上传文件的状态，与上游 `UploadFile.status` 一致。 */
export const UPLOAD_FILE_STATUSES = ['waiting', 'progress', 'success', 'fail'] as const;
export type UploadFileStatus = (typeof UPLOAD_FILE_STATUSES)[number];

/** 上传形态，取值与上游 `theme` 一致。 */
export const UPLOAD_THEMES = ['custom', 'file', 'file-input', 'file-flow', 'image', 'image-flow'] as const;
export type UploadTheme = (typeof UPLOAD_THEMES)[number];

/** 请求方法，大小写都接受（对齐上游 `method` 的取值）。 */
export const UPLOAD_REQUEST_METHODS = [
  'POST',
  'GET',
  'PUT',
  'OPTIONS',
  'PATCH',
  'post',
  'get',
  'put',
  'options',
  'patch',
] as const;
export type UploadRequestMethod = (typeof UPLOAD_REQUEST_METHODS)[number];

/** 提示文案的状态，与上游 `status` 一致。 */
export const UPLOAD_TIPS_STATUSES = ['default', 'success', 'warning', 'error'] as const;
export type UploadTipsStatus = (typeof UPLOAD_TIPS_STATUSES)[number];

/** 校验失败的类型，与上游 `UploadValidateType` 一致。 */
export const UPLOAD_VALIDATE_TYPES = [
  'FILE_OVER_SIZE_LIMIT',
  'FILES_OVER_LENGTH_LIMIT',
  'FILTER_FILE_SAME_NAME',
  'BEFORE_ALL_FILES_UPLOAD',
  'CUSTOM_BEFORE_UPLOAD',
] as const;
export type UploadValidateType = (typeof UPLOAD_VALIDATE_TYPES)[number];

/** `change` 事件的触发来源，与上游 `UploadChangeContext.trigger` 一致。 */
export const UPLOAD_CHANGE_TRIGGERS = [
  'add',
  'remove',
  'abort',
  'progress-success',
  'progress',
  'progress-fail',
] as const;
export type UploadChangeTrigger = (typeof UPLOAD_CHANGE_TRIGGERS)[number];

/** 文件大小单位，与上游 `SizeLimitObj.unit` 一致。 */
export const UPLOAD_SIZE_UNITS = ['B', 'KB', 'MB', 'GB'] as const;
export type UploadSizeUnit = (typeof UPLOAD_SIZE_UNITS)[number];

/** `sizeLimit` 的对象写法：`{ size, unit, message }`。 */
export interface SizeLimitObj {
  size: number;
  unit: UploadSizeUnit;
  message?: string;
}

/** `sizeLimit` 既可以是数字（单位 KB），也可以是对象。 */
export type UploadSizeLimit = number | SizeLimitObj;

/** 上传列表里的文件，字段与上游 `UploadFile` 对齐。 */
export interface UploadFile {
  lastModified?: number;
  name?: string;
  percent?: number;
  raw?: File;
  response?: Record<string, unknown>;
  size?: number;
  status?: UploadFileStatus;
  type?: string;
  uploadTime?: string;
  url?: string;
  [key: string]: unknown;
}

/** 自定义请求方法返回的 `response` 负载，与上游 `ResponseType` 对齐。 */
export interface ResponseType {
  error?: string;
  url?: string;
  status?: UploadFileStatus;
  files?: UploadFile[];
  [key: string]: unknown;
}

/** `formatResponse` 的第二个参数。 */
export interface FormatResponseContext {
  file: UploadFile;
  currentFiles: UploadFile[];
}

/** 自定义请求方法的返回值，与上游 `RequestMethodResponse` 对齐。 */
export interface RequestMethodResponse {
  status: 'success' | 'fail';
  error?: string;
  response: ResponseType;
}

/** 触发器模板的上下文，与上游 `TriggerContext` 对齐。 */
export interface TriggerContext {
  dragActive?: boolean;
  files: UploadFile[];
  /** 供自定义触发器直接打开文件选择框。 */
  triggerUpload?: (e: MouseEvent) => void;
}

/** 文件列表模板的上下文：`$implicit` 与 `files` 都是当前展示的文件列表。 */
export interface UploadFileListContext {
  $implicit: UploadFile[];
  files: UploadFile[];
}

/** `change` 事件的上下文（上游是 `onChange(value, context)` 两个参数）。 */
export interface UploadChangeContext {
  e?: Event;
  response?: ResponseType;
  trigger: UploadChangeTrigger;
  index?: number;
  file?: UploadFile;
  files?: UploadFile[];
}

/** `change` 事件：`value` 是新的文件列表，其余字段是上游的 context。 */
export interface UploadChangeEvent extends UploadChangeContext {
  value: UploadFile[];
}

/** `fail` / `oneFileFail` 事件的上下文。 */
export interface UploadFailContext {
  e?: Event;
  failedFiles: UploadFile[];
  currentFiles: UploadFile[];
  response?: ResponseType;
  file: UploadFile;
  XMLHttpRequest?: XMLHttpRequest;
}

/** `progress` 事件的上下文。 */
export interface UploadProgressContext {
  e?: Event;
  file?: UploadFile;
  currentFiles: UploadFile[];
  percent: number;
  type: 'real' | 'mock';
  XMLHttpRequest?: XMLHttpRequest;
}

/** `remove` 事件的上下文。 */
export interface UploadRemoveContext {
  index?: number;
  file?: UploadFile;
  e: Event;
}

/** `selectChange` 事件：`files` 是本次选中的原生文件，`currentSelectedFiles` 是格式化后的文件。 */
export interface UploadSelectChangeEvent {
  files: File[];
  currentSelectedFiles: UploadFile[];
}

/** `preview` 事件的上下文。 */
export interface UploadPreviewContext {
  file: UploadFile;
  index: number;
  e: Event;
}

/** `success` 事件的上下文。 */
export interface UploadSuccessContext {
  e?: Event;
  file?: UploadFile;
  fileList?: UploadFile[];
  currentFiles?: UploadFile[];
  response?: ResponseType;
  results?: ResponseType[];
  XMLHttpRequest?: XMLHttpRequest;
}

/** `validate` 事件的上下文。 */
export interface UploadValidateContext {
  type: UploadValidateType;
  files: UploadFile[];
}

/** `waitingUploadFilesChange` 事件的上下文。 */
export interface UploadWaitingFilesContext {
  files: UploadFile[];
  trigger: 'validate' | 'remove' | 'uploaded';
}

/** 拖拽事件的负载，与上游 `onDragenter({ e })` 等签名的单参数形式一致。 */
export interface UploadDragEvent {
  e: DragEvent;
}

/** 单个文件上传完成的内部结果。 */
export interface UploadOneResult {
  status: 'success' | 'fail';
  files: UploadFile[];
  response?: ResponseType;
  event?: Event;
  xmlHttpRequest?: XMLHttpRequest;
}

/** 需要渲染的文件列表模板。 */
export type UploadFileListTemplate = TemplateRef<UploadFileListContext>;

/** 触发器模板。 */
export type UploadTriggerTemplate = TemplateRef<TriggerContext>;

/** 提示内容：字符串按文本渲染。 */
export type UploadTips = string | TemplateRef<unknown>;

/**
 * @zh 触发器 / 取消 / 上传按钮的配置白名单，只收 `TButton` 真实支持的字段。
 * `content` 是按钮文案（TButton 用内容投影，这里收敛成字符串）。
 * @en Whitelist for the trigger / cancel / upload buttons; only fields `TButton` supports.
 * `content` is the button text (TButton projects its content, so it is a string here).
 */
export interface UploadButtonProps {
  /** @zh 按钮文案 @en Button text */
  content?: string;
  /** @zh 主题 @en Theme */
  theme?: ButtonTheme;
  /** @zh 变体 @en Variant */
  variant?: ButtonVariant;
  /** @zh 形状 @en Shape */
  shape?: ButtonShape;
  /** @zh 尺寸 @en Size */
  size?: ButtonSize;
  /** @zh 是否块级 @en Block button */
  block?: boolean;
  /** @zh 是否幽灵按钮 @en Ghost button */
  ghost?: boolean;
  /** @zh 是否禁用 @en Disabled */
  disabled?: boolean;
  /** @zh 是否加载中 @en Loading */
  loading?: boolean;
  /** @zh 加载配置 @en Loading options */
  loadingProps?: LoadingOptions;
  /** @zh 渲染标签 @en Rendered tag */
  tag?: ButtonTag;
  /** @zh 链接地址（tag='a' 时生效） @en Href, used when tag is 'a' */
  href?: string;
  /** @zh 原生 type @en Native button type */
  type?: ButtonType;
  /** @zh 关联表单 id @en Associated form id */
  form?: string;
}

/**
 * @zh 取消上传按钮的模板上下文。
 * @en Template context of the cancel-upload button.
 */
export interface UploadCancelButtonContext {
  /** @zh 是否禁用：未在上传中时为 true @en Disabled while nothing is uploading */
  disabled: boolean;
  /** @zh 取消文案，默认取 locale.cancelUploadText @en Cancel text, defaults to locale.cancelUploadText */
  cancelUploadText: string;
  /** @zh 执行取消，参数是原始鼠标事件 @en Cancel with the native mouse event */
  cancelUpload: (context: { e: MouseEvent }) => void;
}

/**
 * @zh 批量上传按钮的模板上下文。
 * @en Template context of the batch upload button.
 */
export interface UploadUploadButtonContext {
  /** @zh 是否禁用 @en Disabled */
  disabled: boolean;
  /** @zh 是否上传中 @en Whether an upload is running */
  uploading: boolean;
  /** @zh 开始上传待上传文件 @en Upload the waiting files */
  uploadFiles: () => void;
  /** @zh 上传按钮文案 @en Upload button text */
  uploadText: string;
}

/**
 * @zh `cancelUploadButton`：`null` 表示不渲染，传对象走 TButton 白名单，传模板完全自定义。
 * @en `cancelUploadButton`: `null` hides it, an object uses the TButton whitelist, a template fully customises it.
 */
export type UploadCancelButton = UploadButtonProps | TemplateRef<UploadCancelButtonContext>;

/**
 * @zh `uploadButton`：`null` 表示不渲染，传对象走 TButton 白名单，传模板完全自定义。
 * @en `uploadButton`: `null` hides it, an object uses the TButton whitelist, a template fully customises it.
 */
export type UploadUploadButton = UploadButtonProps | TemplateRef<UploadUploadButtonContext>;

/** @zh `triggerButtonProps` 与 `cancelUploadButton` / `uploadButton` 共用同一份 TButton 白名单 @en Shared TButton whitelist */
export type UploadTriggerButtonProps = UploadButtonProps;

/**
 * @zh 隐藏 file input 的原生属性白名单。
 * `type` / `value` / `multiple` / `accept` / `disabled` / `onChange` 由组件管理，不能在这里覆盖。
 * @en Whitelist of native attributes for the hidden file input. `type`, `value`, `multiple`,
 * `accept`, `disabled` and `onChange` are owned by the component and cannot be overridden here.
 */
export interface UploadInputAttributes {
  /** @zh 原生 id @en Native id */
  id?: string;
  /** @zh 原生 name（不影响上传字段名，字段名用 `name` 输入） @en Native name; the request field uses the `name` input */
  name?: string;
  /** @zh 原生 title @en Native title */
  title?: string;
  /** @zh 原生 form @en Native form id */
  form?: string;
  /** @zh 原生 autocomplete @en Native autocomplete */
  autocomplete?: string;
  /** @zh 移动端采集提示 @en Capture hint for mobile cameras */
  capture?: boolean | 'user' | 'environment';
  /** @zh 无障碍名称 @en Accessible name */
  ariaLabel?: string;
  /** @zh 无障碍名称引用 @en Accessible name reference */
  ariaLabelledby?: string;
}

/**
 * @zh `imageViewerProps` 白名单：只收上传预览真的会消费的 ImageViewer 字段。
 * 图片列表、当前下标、显隐与触发器由 Upload 自己管理。
 * @en Whitelist for `imageViewerProps`; only ImageViewer fields consumed by upload preview.
 * Upload still owns the image list, current index, visibility and trigger.
 */
export interface UploadImageViewerProps {
  /** @zh 挂载目标 @en Attachment target */
  attach?: ImageViewerAttachNode;
  /** @zh 关闭按钮 @en Close button */
  closeBtn?: boolean | ImageViewerContent;
  /** @zh Esc 关闭 @en Close on Esc */
  closeOnEscKeydown?: boolean;
  /** @zh 点击遮罩关闭 @en Close on overlay click */
  closeOnOverlay?: boolean;
  /** @zh 是否可拖拽 @en Draggable */
  draggable?: boolean;
  /** @zh 图片 referrerpolicy @en Image referrerpolicy */
  imageReferrerpolicy?: ImageViewerReferrerpolicy;
  /** @zh 图片缩放配置 @en Image scale */
  imageScale?: Partial<ImageScale>;
  /** @zh 查看器尺寸配置 @en Viewer scale */
  viewerScale?: ImageViewerScale;
  /** @zh 显示模式 @en Display mode */
  mode?: ImageViewerMode;
  /** @zh 左右切换箭头 @en Navigation arrows */
  navigationArrow?: boolean | ImageViewerContent;
  /** @zh 是否显示遮罩 @en Show overlay */
  showOverlay?: boolean;
  /** @zh 预览标题 @en Preview title */
  title?: ImageViewerContent;
  /** @zh 层级 @en z-index */
  zIndex?: number;
}

/** @zh 自定义拖拽区内容：字符串或模板（模板上下文与 trigger 相同） @en Custom drag area content */
export type UploadDragContent = string | TemplateRef<TriggerContext>;

/**
 * @zh 上传文案配置，与上游 `UploadConfig` 对齐（`triggerUploadText.uploading` / `delete` 只在运行时 locale 里存在，一并收下）。
 * @en Upload locale, aligned with the upstream `UploadConfig`; `triggerUploadText.uploading` / `delete`
 * exist in the runtime locales and are accepted here as well.
 */
export interface UploadLocale {
  /** @zh 文件大小超限文案，支持 {sizeLimit} 占位 @en Size-limit message with the {sizeLimit} placeholder */
  sizeLimitMessage?: string;
  /** @zh 取消上传文案 @en Cancel-upload text */
  cancelUploadText?: string;
  /** @zh 选择文件输入框的 aria-label @en aria-label of the file input */
  selectFileText?: string;
  /** @zh 预览图片按钮的 aria-label @en aria-label of the image preview trigger */
  previewImageText?: string;
  /** @zh 触发器文案 @en Trigger texts */
  triggerUploadText?: {
    fileInput?: string;
    image?: string;
    normal?: string;
    reupload?: string;
    continueUpload?: string;
    delete?: string;
    uploading?: string;
  };
  /** @zh 拖拽区文案 @en Drag area texts */
  dragger?: {
    clickAndDragText?: string;
    dragDropText?: string;
    draggingText?: string;
  };
  /** @zh 文件列表文案 @en File list texts */
  file?: {
    fileNameText?: string;
    fileSizeText?: string;
    fileStatusText?: string;
    fileOperationText?: string;
    fileOperationDateText?: string;
  };
  /** @zh 进度 / 状态文案 @en Progress and status texts */
  progress?: {
    uploadingText?: string;
    waitingText?: string;
    failText?: string;
    successText?: string;
    /** @zh XHR 请求失败文案 @en XHR request failure message */
    xhrFailText?: string;
    /** @zh XHR 超时文案 @en XHR timeout message */
    xhrTimeoutText?: string;
    /** @zh XHR 取消文案 @en XHR abort message */
    xhrAbortText?: string;
  };
}
