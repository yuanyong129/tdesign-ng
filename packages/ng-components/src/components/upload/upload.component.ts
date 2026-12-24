import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  TemplateRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { TButton } from '../button/button.component';
import { TConfigService } from '../config-provider/config-provider.service';
import { TImage } from '../image/image.component';
import {
  TImageViewer,
  type ImageViewerImage,
  type ImageViewerIndexChangeEvent,
} from '../image-viewer/image-viewer.component';
import zhCN from '../../locale/zh_CN';
import { isTemplateContent } from '../../_utils/content';
import type {
  FormatResponseContext,
  RequestMethodResponse,
  ResponseType,
  SizeLimitObj,
  TriggerContext,
  UploadButtonProps,
  UploadCancelButton,
  UploadCancelButtonContext,
  UploadChangeContext,
  UploadChangeEvent,
  UploadDragContent,
  UploadDragEvent,
  UploadFailContext,
  UploadFile,
  UploadFileListContext,
  UploadFileListTemplate,
  UploadFileStatus,
  UploadImageViewerProps,
  UploadInputAttributes,
  UploadLocale,
  UploadOneResult,
  UploadPreviewContext,
  UploadProgressContext,
  UploadRemoveContext,
  UploadRequestMethod,
  UploadSelectChangeEvent,
  UploadSizeLimit,
  UploadSizeUnit,
  UploadSuccessContext,
  UploadTheme,
  UploadTips,
  UploadTipsStatus,
  UploadTriggerButtonProps,
  UploadTriggerTemplate,
  UploadUploadButton,
  UploadUploadButtonContext,
  UploadValidateContext,
  UploadValidateType,
  UploadWaitingFilesContext,
} from './upload.types';

/** 各文件大小单位对应的字节数，用于 sizeLimit 校验。 */
const SIZE_UNIT_BYTES: Record<UploadSizeUnit, number> = {
  B: 1,
  KB: 1024,
  MB: 1024 * 1024,
  GB: 1024 * 1024 * 1024,
};

/** mock 进度最多推进到 90%，剩余部分等真实结果，与上游一致。 */
const MOCK_PROGRESS_MAX = 90;

/** mock 进度每次前进的百分比。 */
const MOCK_PROGRESS_STEP = 10;

/** mockProgressDuration 的下限，避免 setInterval(0) 占满主线程。 */
const MOCK_PROGRESS_MIN_DURATION = 50;

/** 图片扩展名，用于 flow 列表的缩略图。 */
const IMAGE_REGEXP = /(\.png|\.jpg|\.jpeg|\.jpe|\.webp|\.avif|\.heic|\.heif|\.svg|\.gif|\.bmp)/i;

/** 视频扩展名，用于 flow 列表的文件图标。 */
const VIDEO_REGEXP = /(\.avi|\.mp4|\.wmv|\.mpg|\.mpeg|\.mov|\.rm|\.ram|\.swf|\.flv|\.rmvb|\.mid|\.3gp)/i;

/** 兜底文案：直接取 `zh_CN` 的 upload 配置，和上游默认值逐字一致。 */
const FALLBACK_UPLOAD_LOCALE = (zhCN as unknown as { upload: UploadLocale }).upload;

/** 判断一个值是否普通对象，用于 locale 的递归合并。 */
function isPlainObject(value: unknown): value is Record<string, unknown> {
  return (
    !!value &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    Object.getPrototypeOf(value) === Object.prototype
  );
}

/** 深度合并多份上传文案，后面的覆盖前面的，`undefined` 不覆盖。 */
function mergeUploadLocale(...sources: Array<UploadLocale | undefined>): UploadLocale {
  const merge = (a: Record<string, unknown>, b: Record<string, unknown>): Record<string, unknown> => {
    const result: Record<string, unknown> = { ...a };
    for (const key of Object.keys(b)) {
      const next = b[key];
      if (next === undefined) continue;
      result[key] = isPlainObject(result[key]) && isPlainObject(next)
        ? merge(result[key] as Record<string, unknown>, next)
        : next;
    }
    return result;
  };
  let result: Record<string, unknown> = {};
  for (const source of sources) {
    if (isPlainObject(source)) result = merge(result, source);
  }
  return result as unknown as UploadLocale;
}

/**
 * 文件名省略，算法与上游 `abridgeName` 逐行对齐：
 * 中文按 1、其他字符按 2 计权，保留前 `leftCount` 与后 `rightCount` 个计权字符，中间用 `…` 代替。
 * 名称太短（正则无法匹配）时原样返回。
 */
export function abridgeName(inputName: string, leftCount = 5, rightCount = 7): string {
  if (!inputName) return '';
  let leftLength = 0;
  let rightLength = 0;
  for (let i = 0; i < inputName.length; i++) {
    const char = inputName[i];
    const isCn = char.charCodeAt(0) > 0xff;
    if (i < leftCount * 2 && leftLength < leftCount) {
      leftLength += isCn ? 1 : 2;
    } else if (rightLength < rightCount) {
      rightLength += isCn ? 1 : 2;
    }
  }
  const pattern = new RegExp(`^(.{${leftLength}})(.+)(.{${rightLength}})$`);
  return inputName.replace(pattern, '$1…$3');
}

/** 内部校验结果，供 onFileChange 决定后续动作。 */
interface UploadValidateResult {
  type?: UploadValidateType;
  files: UploadFile[];
  toFiles: UploadFile[];
  sizeLimitErrors: UploadFile[];
  beforeUploadErrorFiles: UploadFile[];
  lengthOverLimit: boolean;
  hasSameNameFile: boolean;
}

/**
 * 上传。选择文件、拖拽取文件、列表、进度、删除与自定义请求都在组件内闭环：
 * 原生 input 负责选择，拖拽区负责 dataTransfer.files，上传统一走 requestMethod
 * 或 XMLHttpRequest（action，带真实进度）。样式全部来自 tdesign-common。
 *
 * ```html
 * <t-upload [(files)]="files" [requestMethod]="requestMethod" multiple />
 * ```
 */
@Component({
  selector: 't-upload',
  standalone: true,
  imports: [NgTemplateOutlet, TButton, TImage, TImageViewer],
  templateUrl: './upload.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    '[class]': 'classes()',
    '(paste)': 'handlePaste($event)',
  },
})
export class TUpload {
  /** 接受的文件类型，等价于原生 input accept。 @zh 接受的文件类型 @en accept @defaultValue '' */
  readonly accept = input('');

  /** 上传地址，与 requestMethod 二选一。 @zh 上传地址 @en action @defaultValue '' */
  readonly action = input('');

  /** 是否允许上传同名文件。 @zh 是否允许同名文件 @en allow duplicate files @defaultValue false */
  readonly allowUploadDuplicateFile = input(false, { transform: booleanAttribute });

  /** 选中文件后是否立即上传。 @zh 是否自动上传 @en auto upload @defaultValue true */
  readonly autoUpload = input(true, { transform: booleanAttribute });

  /** 全部文件上传前的钩子，返回 false 时中止本次上传。 @zh 全部文件上传前 @en before all files upload */
  readonly beforeAllFilesUpload = input<((files: UploadFile[]) => boolean | Promise<boolean>) | undefined>(undefined);

  /** 单个文件上传前的钩子，返回 false 时跳过该文件。 @zh 单个文件上传前 @en before upload */
  readonly beforeUpload = input<((file: UploadFile) => boolean | Promise<boolean>) | undefined>(undefined);

  /** 随请求发送的表单数据，可传对象或按文件列表计算的函数。 @zh 表单数据 @en request data @defaultValue {} */
  readonly data = input<Record<string, unknown> | ((files: UploadFile[]) => Record<string, unknown>)>({});

  /** 是否禁用上传。 @zh 是否禁用 @en disabled @defaultValue false */
  readonly disabled = input(false, { transform: booleanAttribute });

  /** 是否启用拖拽上传区域。 @zh 是否启用拖拽 @en draggable @defaultValue false */
  readonly draggable = input(false, { transform: booleanAttribute });

  /** 自定义文件列表模板，上下文带 files。 @zh 文件列表模板 @en file list display */
  readonly fileListDisplay = input<UploadFileListTemplate | undefined>(undefined);

  /** 文件列表，用于双向绑定。 @zh 文件列表 @en files @defaultValue [] */
  readonly files = model<UploadFile[]>([]);

  /** 由原生 File 生成 UploadFile 的格式化函数。 @zh 文件格式化 @en format */
  readonly format = input<((file: File) => UploadFile) | undefined>(undefined);

  /** 发送前改写请求数据。 @zh 请求数据格式化 @en format request */
  readonly formatRequest = input<((data: Record<string, unknown>) => Record<string, unknown>) | undefined>(undefined);

  /** 收到响应后改写 response。 @zh 响应格式化 @en format response */
  readonly formatResponse = input<((response: ResponseType, context: FormatResponseContext) => ResponseType) | undefined>(
    undefined,
  );

  /** 请求头。 @zh 请求头 @en headers @defaultValue {} */
  readonly headers = input<Record<string, string>>({});

  /** 文件数量上限，0 表示不限制。 @zh 文件数量上限 @en max @defaultValue 0 */
  readonly max = input(0, { transform: numberAttribute });

  /** 上传请求方法。 @zh 请求方法 @en method @defaultValue 'POST' @values POST,GET,PUT,OPTIONS,PATCH */
  readonly method = input<UploadRequestMethod>('POST');

  /** mock 进度的推进间隔（毫秒）。 @zh mock 进度间隔 @en mock progress duration @defaultValue 300 */
  readonly mockProgressDuration = input(300, { transform: numberAttribute });

  /** 是否允许一次选择多个文件。 @zh 是否多选 @en multiple @defaultValue false */
  readonly multiple = input(false, { transform: booleanAttribute });

  /** 上传文件在表单里的字段名。 @zh 上传字段名 @en name @defaultValue 'file' */
  readonly name = input('file');

  /** 未选择文件时的占位提示。 @zh 占位提示 @en placeholder @defaultValue '' */
  readonly placeholder = input('');

  /** 自定义上传方法，返回 { status, response }，与 action 二选一。 @zh 自定义上传方法 @en request method */
  readonly requestMethod = input<
    ((files: UploadFile | UploadFile[]) => Promise<RequestMethodResponse>) | undefined
  >(undefined);

  /** 进度条是否显示百分比。 @zh 是否显示上传进度 @en show upload progress @defaultValue true */
  readonly showUploadProgress = input(true, { transform: booleanAttribute });

  /** 文件大小限制，数字按 KB 处理，也可传 { size, unit, message }。 @zh 文件大小限制 @en size limit */
  readonly sizeLimit = input<UploadSizeLimit | undefined>(undefined);

  /** 提示文案的状态。 @zh 提示状态 @en tips status @defaultValue 'default' @values default,success,warning,error */
  readonly status = input<UploadTipsStatus>('default');

  /** 上传形态。 @zh 上传形态 @en theme @defaultValue 'file' @values custom,file,file-input,file-flow,image,image-flow */
  readonly theme = input<UploadTheme>('file');

  /** 提示文案，支持字符串与模板。 @zh 提示文案 @en tips */
  readonly tips = input<UploadTips | undefined>(undefined);

  /** 触发器模板，上下文带 files 与 dragActive。 @zh 触发器模板 @en trigger */
  readonly trigger = input<UploadTriggerTemplate | undefined>(undefined);

  /** 是否把所有文件放进同一个请求。 @zh 是否单请求上传 @en upload all files in one request @defaultValue false */
  readonly uploadAllFilesInOneRequest = input(false, { transform: booleanAttribute });

  /** 是否允许粘贴上传。 @zh 是否允许粘贴上传 @en upload pasted files @defaultValue true */
  readonly uploadPastedFiles = input(true, { transform: booleanAttribute });

  /** 是否使用 mock 进度。 @zh 是否使用 mock 进度 @en use mock progress @defaultValue true */
  readonly useMockProgress = input(true, { transform: booleanAttribute });

  /** 请求是否携带凭证。 @zh 是否携带凭证 @en with credentials @defaultValue false */
  readonly withCredentials = input(false, { transform: booleanAttribute });

  /**
   * @zh 文件名省略规则：`[保留前缀长度, 保留后缀长度]`，中文按 1、其他字符按 2 计权，中间用 `…` 代替。
   * @en File name abbreviation rule: `[left count, right count]`; Chinese counts as 1 and other
   * characters as 2, the middle is replaced with `…`.
   * @defaultValue undefined
   */
  readonly abridgeName = input<number[] | undefined>(undefined);

  /**
   * @zh file-flow 列表是否显示文件缩略图；图片类型走 `t-image`，其他类型显示文件图标。
   * @en Whether file-flow shows file thumbnails; images use `t-image`, other types show a file icon.
   * @defaultValue false
   */
  readonly showThumbnail = input(false, { transform: booleanAttribute });

  /**
   * @zh image / image-flow 是否显示文件名。
   * @en Whether image and image-flow themes show the file name.
   * @defaultValue true
   */
  readonly showImageFileName = input(true, { transform: booleanAttribute });

  /**
   * @zh 图片预览配置白名单，只收 Upload 真正消费的 ImageViewer 字段；
   * 图片列表、当前下标、显隐与触发器由 Upload 管理。
   * @en Whitelist for the image preview; only ImageViewer fields consumed by Upload.
   * Upload still owns the image list, current index, visibility and trigger.
   * @defaultValue undefined
   */
  readonly imageViewerProps = input<UploadImageViewerProps | undefined>(undefined);

  /**
   * @zh 取消上传按钮：`null` 不渲染，对象走 TButton 白名单，模板完全自定义；
   * 渲染在 image-flow / file-flow 的底部操作区（非自动上传时），未上传中为禁用态。
   * @en Cancel-upload button: `null` hides it, an object uses the TButton whitelist and a template
   * fully customises it. It renders in the image-flow / file-flow bottom bar (manual upload only)
   * and is disabled while nothing is uploading.
   * @defaultValue undefined
   */
  readonly cancelUploadButton = input<UploadCancelButton | null | undefined>(undefined);

  /**
   * @zh 批量上传按钮：`null` 不渲染，对象走 TButton 白名单，模板完全自定义；
   * 渲染在 image-flow / file-flow 的底部操作区（非自动上传时）。
   * @en Batch upload button: `null` hides it, an object uses the TButton whitelist and a template
   * fully customises it. It renders in the image-flow / file-flow bottom bar (manual upload only).
   * @defaultValue undefined
   */
  readonly uploadButton = input<UploadUploadButton | null | undefined>(undefined);

  /**
   * @zh 批量上传语义：上传成功后替换整个列表（不拼接历史文件）、跳过 `max` 的逐次累加限制，
   * 并在 file-flow 里把「删除」合并成一列批量操作。
   * @en Batch-upload semantics: a successful upload replaces the whole list instead of appending,
   * the incremental `max` check is skipped, and file-flow merges the delete action into one batch cell.
   * @defaultValue false
   */
  readonly isBatchUpload = input(false, { transform: booleanAttribute });

  /**
   * @zh 触发器按钮配置白名单（TButton 字段），默认 `variant="outline"` 且带上传图标。
   * @en Trigger button options (TButton fields); defaults to `variant="outline"` with an upload icon.
   * @defaultValue undefined
   */
  readonly triggerButtonProps = input<UploadTriggerButtonProps | undefined>(undefined);

  /**
   * @zh 隐藏 file input 的原生属性白名单；`type` / `value` / `multiple` / `accept` / `disabled` /
   * `onChange` 由组件管理，不能覆盖。
   * @en Whitelist of native attributes for the hidden file input. `type`, `value`, `multiple`,
   * `accept`, `disabled` and `onChange` are owned by the component and cannot be overridden.
   * @defaultValue undefined
   */
  readonly inputAttributes = input<UploadInputAttributes | undefined>(undefined);

  /**
   * @zh 自定义拖拽区内容（字符串或模板），仅在 `theme="custom"` 且 `draggable` 时替换拖拽区。
   * @en Custom drag area content (text or template); only replaces the drag area when
   * `theme="custom"` and `draggable` is true.
   * @defaultValue undefined
   */
  readonly dragContent = input<UploadDragContent | undefined>(undefined);

  /**
   * @zh 文案配置，覆盖 ConfigProvider 的 `upload` 配置；未提供的字段逐个回落到全局配置。
   * @en Locale overrides on top of the ConfigProvider `upload` config; missing fields fall back
   * field by field to the global config.
   * @defaultValue undefined
   */
  readonly locale = input<UploadLocale | undefined>(undefined);

  /** 文件列表变化事件，value 是新的文件列表。 @zh 文件列表变化 @en change */
  readonly change = output<UploadChangeEvent>();

  /** 上传进度变化事件。 @zh 上传进度 @en progress */
  readonly progress = output<UploadProgressContext>();

  /** 上传成功事件。 @zh 上传成功 @en success */
  readonly success = output<UploadSuccessContext>();

  /** 上传失败事件。 @zh 上传失败 @en fail */
  readonly fail = output<UploadFailContext>();

  /** 文件移除事件。 @zh 文件移除 @en remove */
  readonly remove = output<UploadRemoveContext>();

  /** 选择文件变化事件。 @zh 选择文件变化 @en select change */
  readonly selectChange = output<UploadSelectChangeEvent>();

  /** 取消上传事件。 @zh 取消上传 @en cancel upload */
  readonly cancelUpload = output<void>();

  /** 预览文件事件。 @zh 预览文件 @en preview */
  readonly preview = output<UploadPreviewContext>();

  /** 文件校验事件。 @zh 文件校验 @en validate */
  readonly validate = output<UploadValidateContext>();

  /** 拖拽进入事件。 @zh 拖拽进入 @en dragenter */
  readonly dragenter = output<UploadDragEvent>();

  /** 拖拽离开事件。 @zh 拖拽离开 @en dragleave */
  readonly dragleave = output<UploadDragEvent>();

  /** 文件释放事件。 @zh 文件释放 @en drop */
  readonly drop = output<UploadDragEvent>();

  /** 待上传文件列表变化事件。 @zh 待上传文件变化 @en waiting upload files change */
  readonly waitingUploadFilesChange = output<UploadWaitingFilesContext>();

  /** 单个文件上传失败事件。 @zh 单个文件上传失败 @en one file fail */
  readonly oneFileFail = output<UploadFailContext>();

  /** 单个文件上传成功事件。 @zh 单个文件上传成功 @en one file success */
  readonly oneFileSuccess = output<UploadSuccessContext>();

  private readonly destroyRef = inject(DestroyRef);

  private readonly globalConfig = inject(TConfigService);

  private readonly inputRef = viewChild<ElementRef<HTMLInputElement>>('fileInput');

  /** 等待上传 / 上传中 / 上传失败的文件，成功后移入 files。 */
  private readonly toUploadFiles = signal<UploadFile[]>([]);

  protected readonly uploading = signal(false);

  /** 最近一次的大小超限提示，模板里以 tips-error 展示。 */
  protected readonly sizeOverLimitMessage = signal('');

  /** 拖拽高亮状态，模板用来加 t-is--active 与切换拖拽文案。 */
  protected readonly dragActive = signal(false);

  /** 文件对象的 percent/status 是就地改写的，用版本号让 displayFiles 产出新数组。 */
  private readonly revision = signal(0);

  /** 进行中请求的取消器（XMLHttpRequest abort / mock 定时器）。 */
  private readonly aborters = new Set<() => void>();

  private readonly mockTimers = new Set<ReturnType<typeof setInterval>>();

  /** 拖拽离开只在离开进入时的目标时才算收起，与上游 useDrag 一致。 */
  private dragTarget: EventTarget | null = null;

  /** 上传批次号，取消后旧批次不再回写状态。 */
  private runId = 0;

  /** 预览的图片在展示列表里的下标，-1 表示关闭。 */
  private readonly previewFileIndex = signal(-1);

  /** 预览查看器当前图片下标（在过滤后的图片数组里）。 */
  private readonly previewViewerIndex = signal(0);

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.abortAll();
    });
  }

  /** 宿主类名，theme=file-input 时补上游的宽度修饰类。 */
  protected readonly classes = computed(() =>
    this.theme() === 'file-input' ? 't-upload t-upload--theme-file-input' : 't-upload',
  );

  /** 合并后的文案：zh_CN 兜底 ← ConfigProvider.upload ← 显式 locale。 */
  protected readonly resolvedLocale = computed<UploadLocale>(() =>
    mergeUploadLocale(
      FALLBACK_UPLOAD_LOCALE,
      this.globalConfig.config()['upload'] as UploadLocale | undefined,
      this.locale(),
    ),
  );

  /** 文件卡片字段分隔符：沿用 form.colonText，缺省保持全角冒号。 */
  protected readonly fieldSeparator = computed(() => this.globalConfig.config().form?.colonText ?? '：');

  /** 当前展示的文件列表，规则对齐上游 getDisplayFiles（含 isBatchUpload）。 */
  protected readonly displayFiles = computed<UploadFile[]>(() => {
    // 读取版本号：文件对象被就地改写后需要重新计算。
    this.revision();
    const value = this.files();
    const waiting = this.autoUpload()
      ? this.toUploadFiles()
      : this.toUploadFiles().filter((file) => file.status !== 'success');
    if (this.multiple() && !this.isBatchUpload()) {
      if (!this.autoUpload()) return [...value];
      return waiting.length ? [...value, ...waiting] : [...value];
    }
    return waiting.length ? waiting : [...value];
  });

  /** 首个文件，dragger 与单文件形态的主展示对象。 */
  protected readonly mainFile = computed<UploadFile | null>(() => this.displayFiles()[0] ?? null);

  /** 触发器文案字段，规则对齐上游 getTriggerTextField。 */
  private readonly triggerTextField = computed<'fileInput' | 'uploading' | 'reupload' | 'continueUpload'>(() => {
    const status = this.displayFiles()[0]?.status;
    if (this.isBatchUpload() && status) return 'reupload';
    if (status === 'fail') return 'reupload';
    if (this.uploading() || status === 'progress') return 'uploading';
    if (status === 'success' || (!this.autoUpload() && status === 'waiting')) {
      return this.multiple() ? 'continueUpload' : 'reupload';
    }
    return 'fileInput';
  });

  /** 默认触发器文案。 */
  protected readonly triggerUploadText = computed(
    () => this.resolvedLocale().triggerUploadText?.[this.triggerTextField()] ?? '',
  );

  /** flow 主题里「上传」按钮文案。 */
  protected readonly flowUploadText = computed(() => this.resolvedLocale().triggerUploadText?.normal ?? '');

  /** image 主题添加入口的文案。 */
  protected readonly imageUploadText = computed(() => this.resolvedLocale().triggerUploadText?.image ?? '');

  /** 取消上传文案。 */
  protected readonly cancelUploadText = computed(() => this.resolvedLocale().cancelUploadText ?? '');

  /** 删除文案。 */
  protected readonly deleteText = computed(() => this.resolvedLocale().triggerUploadText?.delete ?? '');

  /** 拖拽区文案：拖拽中 / 空闲。 */
  protected readonly draggerText = computed(() => ({
    active: this.resolvedLocale().dragger?.dragDropText ?? '',
    idle: this.resolvedLocale().dragger?.draggingText ?? '',
  }));

  /** 触发器按钮配置：显式 triggerButtonProps 优先，默认 outline。 */
  protected readonly triggerButton = computed<UploadButtonProps>(() => ({
    variant: 'outline',
    ...this.triggerButtonProps(),
  }));

  /** 触发器按钮禁用态：显式配置优先，否则跟随 disabled。 */
  protected readonly triggerButtonDisabled = computed(
    () => this.triggerButton().disabled ?? this.disabled(),
  );

  /** 触发器按钮文案：显式 content 优先。 */
  protected readonly triggerButtonText = computed(
    () => this.triggerButton().content ?? this.triggerUploadText(),
  );

  /** 取消按钮的模板写法。 */
  protected readonly cancelButtonTemplate = computed<TemplateRef<UploadCancelButtonContext> | null>(() => {
    const value = this.cancelUploadButton();
    return value && isTemplateContent(value) ? (value as TemplateRef<UploadCancelButtonContext>) : null;
  });

  /** 取消按钮的对象写法。 */
  protected readonly cancelButtonProps = computed<UploadButtonProps>(() => {
    const value = this.cancelUploadButton();
    return value && !isTemplateContent(value) ? value : {};
  });

  /** `null` 表示连取消按钮都不渲染。 */
  protected readonly showCancelButton = computed(() => this.cancelUploadButton() !== null);

  /** 底部取消按钮只有在真正上传中才可用（对齐上游）。 */
  protected readonly cancelButtonDisabled = computed(() => this.disabled() || !this.uploading());

  /** 取消按钮文案：显式 content 优先。 */
  protected readonly cancelButtonContent = computed(
    () => this.cancelButtonProps().content ?? this.cancelUploadText(),
  );

  /** 取消按钮模板上下文。 */
  protected readonly cancelButtonContext = computed<UploadCancelButtonContext>(() => ({
    disabled: this.cancelButtonDisabled(),
    cancelUploadText: this.cancelUploadText(),
    cancelUpload: (context) => this.handleCancelUpload(context.e),
  }));

  /** 上传按钮的模板写法。 */
  protected readonly uploadButtonTemplate = computed<TemplateRef<UploadUploadButtonContext> | null>(() => {
    const value = this.uploadButton();
    return value && isTemplateContent(value) ? (value as TemplateRef<UploadUploadButtonContext>) : null;
  });

  /** 上传按钮的对象写法。 */
  protected readonly uploadButtonProps = computed<UploadButtonProps>(() => {
    const value = this.uploadButton();
    return value && !isTemplateContent(value) ? value : {};
  });

  protected readonly showUploadButton = computed(() => this.uploadButton() !== null);

  protected readonly uploadButtonDisabled = computed(
    () => this.disabled() || this.uploading() || !this.displayFiles().length,
  );

  protected readonly uploadButtonContent = computed(
    () => this.uploadButtonProps().content ?? this.flowUploadText(),
  );

  protected readonly uploadButtonContext = computed<UploadUploadButtonContext>(() => ({
    disabled: this.uploadButtonDisabled(),
    uploading: this.uploading(),
    uploadText: this.flowUploadText(),
    uploadFiles: () => this.uploadFiles(),
  }));

  /**
   * flow 主题的底部操作区：手动上传时显示取消 + 上传；
   * 自动上传过程中也显示一次，保证取消按钮可达（上游只在手动上传时出现）。
   */
  protected readonly showFlowBottom = computed(() => {
    const theme = this.theme();
    if (theme !== 'image-flow' && theme !== 'file-flow') return false;
    if (!this.autoUpload()) {
      return this.uploadButton() !== null || this.cancelUploadButton() !== null;
    }
    return this.uploading() && this.cancelUploadButton() !== null;
  });

  /** image 主题的添加入口：多选受 max 限制，单选只在没有文件时显示。 */
  protected readonly showImageTrigger = computed(() => {
    const files = this.displayFiles();
    if (this.multiple()) return !this.max() || files.length < this.max();
    return !files[0];
  });

  /** flow 表格的批量删除是否合并成一列。 */
  protected readonly batchRemoveEnabled = computed(
    () =>
      this.isBatchUpload() &&
      this.displayFiles().every((file) => file.status === 'success' || !file.status),
  );

  /** 预览的图片集合（过滤掉没有 url / raw 的文件）。 */
  protected readonly previewImages = computed<ImageViewerImage[]>(() =>
    this.displayFiles()
      .map((file) => file.url ?? file.raw)
      .filter((source): source is string | File => !!source),
  );

  protected readonly previewVisible = computed(() => this.previewFileIndex() >= 0);

  /** 预览当前下标，受 TImageViewer 控制。 */
  protected readonly previewIndex = this.previewViewerIndex;

  /** 文件名（可能被 abridgeName 省略）。 */
  protected fileName(file: UploadFile): string {
    const name = file.name ?? '';
    const config = this.abridgeName();
    return config && config.length ? abridgeName(name, config[0], config[1]) : name;
  }

  protected isImageFile(file: UploadFile): boolean {
    return IMAGE_REGEXP.test(file.raw?.type ?? file.type ?? '');
  }

  protected isVideoFile(file: UploadFile): boolean {
    return VIDEO_REGEXP.test(file.raw?.type ?? file.type ?? '');
  }

  /** flow 列表的状态文案，progress 会按 showUploadProgress 带百分比。 */
  protected statusText(file: UploadFile): string {
    const progress = this.resolvedLocale().progress;
    if (file.status === 'success') return progress?.successText ?? '';
    if (file.status === 'fail') {
      return String(file.response?.['error'] ?? '') || (progress?.failText ?? '');
    }
    if (file.status === 'progress') {
      const text = progress?.uploadingText ?? '';
      return this.showUploadProgress() ? `${text} ${file.percent ?? 0}%` : text;
    }
    if (file.status === 'waiting') return progress?.waitingText ?? '';
    return '';
  }

  /** 提示文案类名，对齐 t-upload__tips t-size-s t-upload__tips-{status}。 */
  protected readonly tipsClasses = computed(() => {
    const status = this.status();
    return status === 'default' ? 't-upload__tips t-size-s' : `t-upload__tips t-size-s t-upload__tips-${status}`;
  });

  /** 字符串形式的提示文案。 */
  protected readonly tipsText = computed(() => {
    const tips = this.tips();
    return typeof tips === 'string' ? tips : '';
  });

  /** 模板形式的提示文案。 */
  protected readonly tipsTemplate = computed(() => {
    const tips = this.tips();
    return tips instanceof TemplateRef ? tips : null;
  });

  /** 文件列表模板的上下文。 */
  protected readonly fileListContext = computed<UploadFileListContext>(() => {
    const files = this.displayFiles();
    return { $implicit: files, files };
  });

  /** 触发器模板的上下文，$implicit 便于 let-ctx 取值。 */
  protected readonly triggerContext = computed<TriggerContext & { $implicit: TriggerContext }>(() => {
    const context: TriggerContext = {
      dragActive: this.dragActive(),
      files: this.displayFiles(),
      triggerUpload: (event: MouseEvent) => this.triggerUpload(event),
    };
    return { ...context, $implicit: context };
  });

  /** 模板内容判定（鸭子类型，避免多份 Angular 运行时副本误判）。 */
  protected asTemplate(value: unknown): TemplateRef<unknown> | null {
    return isTemplateContent(value) ? value : null;
  }

  /** 打开系统文件选择框，等价于上游 expose.triggerUpload。 */
  triggerUpload(event?: Event): void {
    if (this.disabled()) {
      return;
    }
    event?.stopPropagation();
    this.inputRef()?.nativeElement.click();
  }

  /** 上传待上传文件，等价于上游 expose.uploadFiles。 */
  uploadFiles(files?: UploadFile[]): void {
    if (this.disabled()) {
      return;
    }
    const current = this.files();
    const targets =
      files ?? (this.autoUpload() ? this.toUploadFiles() : current.filter((file) => file.status !== 'success'));
    if (!targets.length) {
      return;
    }
    void this.doUpload(targets);
  }

  /** 手动更新某个文件的进度，供自定义 requestMethod 回写进度条。 */
  uploadFilePercent(params: { file: UploadFile; percent: number }): void {
    const list = this.autoUpload() ? this.toUploadFiles() : this.files();
    const target = list.find((file) => file === params.file) ?? list.find((file) => file.name === params.file.name);
    if (!target) {
      return;
    }
    target.percent = params.percent;
    this.touch();
  }

  /** 文件大小文案，如 1.5MB。 */
  fileSizeText(size?: number): string {
    if (!size) {
      return '0B';
    }
    const units: UploadSizeUnit[] = ['B', 'KB', 'MB', 'GB'];
    let value = size;
    let index = 0;
    while (value >= 1024 && index < units.length - 1) {
      value /= 1024;
      index += 1;
    }
    const rounded = index === 0 || value >= 10 ? Math.round(value) : Math.round(value * 100) / 100;
    return `${rounded}${units[index]}`;
  }

  /** 原生 input 的选择回调。 */
  protected handleFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const selected = input.files ? Array.from(input.files) : [];
    // 清空 value，保证连续选择同一个文件也会触发 change。
    input.value = '';
    if (!selected.length) {
      return;
    }
    void this.onFileChange(selected);
  }

  /** 拖拽释放：先派发 (drop)，再按 accept 过滤后进入选择流程。 */
  protected handleDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragActive.set(false);
    this.drop.emit({ e: event });
    const dropped = event.dataTransfer?.files ? Array.from(event.dataTransfer.files) : [];
    const selected = this.filterByAccept(dropped, this.accept());
    if (selected.length) {
      void this.onFileChange(selected);
    }
  }

  /** 拖拽进入：记录目标并高亮。 */
  protected handleDragenter(event: DragEvent): void {
    event.preventDefault();
    this.dragTarget = event.target;
    this.dragActive.set(true);
    this.dragenter.emit({ e: event });
  }

  /** 拖拽离开：只有离开进入时的目标才收起高亮，避免子元素间移动时闪烁。 */
  protected handleDragleave(event: DragEvent): void {
    if (event.target !== this.dragTarget) {
      return;
    }
    event.preventDefault();
    this.dragActive.set(false);
    this.dragleave.emit({ e: event });
  }

  /** 拖拽悬停：必须阻止默认行为才会触发 drop。 */
  protected handleDragover(event: DragEvent): void {
    event.preventDefault();
  }

  /** 触发器键盘操作：回车 / 空格等同点击，补自定义触发器的无障碍。 */
  protected handleTriggerKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Enter' && event.key !== ' ') {
      return;
    }
    event.preventDefault();
    this.triggerUpload(event);
  }

  /**
   * flow 触发区点击：默认渲染内部 t-button（由按钮自己处理点击与键盘），
   * 只有自定义 trigger 模板时外层 div 才承担按钮语义。
   */
  protected handleFlowTriggerClick(event: MouseEvent): void {
    if (this.trigger()) this.triggerUpload(event);
  }

  /** flow 触发区键盘：只在自定义 trigger 模板时生效，避免与内部按钮重复。 */
  protected handleFlowTriggerKeydown(event: KeyboardEvent): void {
    if (this.trigger()) this.handleTriggerKeydown(event);
  }

  /** 删除一个文件，索引基于当前展示列表；`index < 0` 表示批量删除全部。 */
  protected handleRemove(event: Event, file: UploadFile | undefined, index: number): void {
    event.stopPropagation();
    this.sizeOverLimitMessage.set('');
    if (index < 0) {
      this.toUploadFiles.set([]);
      this.waitingUploadFilesChange.emit({ files: [], trigger: 'remove' });
      this.setFiles([], { e: event, trigger: 'remove', index });
      this.remove.emit({ e: event, index });
      return;
    }
    const context: UploadChangeContext = { e: event, trigger: 'remove', index, file };
    if (!this.multiple()) {
      this.toUploadFiles.set([]);
      this.waitingUploadFilesChange.emit({ files: [], trigger: 'remove' });
      this.setFiles([], context);
    } else if (!this.autoUpload()) {
      const next = [...this.files()];
      next.splice(index, 1);
      this.setFiles(next, context);
    } else {
      const current = this.files();
      if (index < current.length) {
        const next = [...current];
        next.splice(index, 1);
        this.setFiles(next, context);
      } else {
        const waiting = [...this.toUploadFiles()];
        waiting.splice(index - current.length, 1);
        this.toUploadFiles.set(waiting);
        this.waitingUploadFilesChange.emit({ files: waiting, trigger: 'remove' });
      }
    }
    this.remove.emit({ e: event, index, file });
  }

  /** 取消上传：中断所有请求，未完成的文件回到待上传。 */
  protected handleCancelUpload(event?: Event, file?: UploadFile): void {
    this.runId += 1;
    this.abortAll();
    this.uploading.set(false);
    if (this.autoUpload()) {
      this.toUploadFiles.set([]);
    } else {
      const next = this.files().map<UploadFile>((item) =>
        item.status === 'success' ? item : { ...item, status: 'waiting', percent: 0 },
      );
      this.setFiles(next, { e: event, trigger: 'abort', file });
    }
    this.cancelUpload.emit();
  }

  /** 点击文件名时派发 (preview)，原生链接行为保持不变。 */
  protected handlePreview(event: Event, file: UploadFile, index: number): void {
    this.preview.emit({ file, index, e: event });
  }

  /** 打开图片预览（image 卡片 / flow 缩略图），同时派发 (preview)。 */
  protected openImagePreview(event: Event, file: UploadFile, index: number): void {
    event.preventDefault();
    event.stopPropagation();
    const files = this.displayFiles();
    let viewerIndex = 0;
    for (let i = 0; i < index && i < files.length; i++) {
      if (files[i]?.url ?? files[i]?.raw) viewerIndex += 1;
    }
    this.previewFileIndex.set(index);
    this.previewViewerIndex.set(viewerIndex);
    this.preview.emit({ file, index, e: event });
  }

  protected closePreview(): void {
    this.previewFileIndex.set(-1);
  }

  protected onPreviewIndexChange(event: ImageViewerIndexChangeEvent): void {
    this.previewViewerIndex.set(event.index);
  }

  /** flow 底部：取消按钮（模板上下文里也提供同一个取消回调）。 */
  protected handleCancelClick(event: MouseEvent): void {
    this.handleCancelUpload(event);
  }

  /** flow 底部：上传按钮。 */
  protected handleUploadClick(): void {
    this.uploadFiles();
  }

  /** 粘贴上传：从 clipboardData.files 取文件。 */
  protected handlePaste(event: ClipboardEvent): void {
    if (!this.uploadPastedFiles() || this.disabled()) {
      return;
    }
    const pasted = event.clipboardData?.files ? Array.from(event.clipboardData.files) : [];
    if (!pasted.length) {
      return;
    }
    event.preventDefault();
    void this.onFileChange(pasted);
  }

  /** 选择 / 拖拽 / 粘贴的统一入口：先派发 (selectChange)，再校验与上传。 */
  private async onFileChange(rawFiles: File[]): Promise<void> {
    if (this.disabled() || !rawFiles.length) {
      return;
    }
    this.selectChange.emit({
      files: rawFiles,
      currentSelectedFiles: rawFiles.map((raw) => this.createUploadFile(raw, undefined)),
    });

    const result = await this.validateFiles(rawFiles);
    if (result.type === 'BEFORE_ALL_FILES_UPLOAD') {
      this.validate.emit({ type: result.type, files: result.files });
      return;
    }
    if (result.lengthOverLimit) {
      this.validate.emit({ type: 'FILES_OVER_LENGTH_LIMIT', files: result.files });
    }
    if (result.hasSameNameFile) {
      this.validate.emit({ type: 'FILTER_FILE_SAME_NAME', files: result.files });
    }
    if (result.sizeLimitErrors.length) {
      const [first] = result.sizeLimitErrors;
      this.sizeOverLimitMessage.set(String(first?.response?.['error'] ?? ''));
      this.validate.emit({ type: 'FILE_OVER_SIZE_LIMIT', files: result.sizeLimitErrors });
    } else {
      this.sizeOverLimitMessage.set('');
    }
    if (result.beforeUploadErrorFiles.length) {
      this.validate.emit({ type: 'CUSTOM_BEFORE_UPLOAD', files: result.beforeUploadErrorFiles });
    }
    if (!result.toFiles.length) {
      return;
    }

    if (this.autoUpload()) {
      const waiting = [...this.toUploadFiles(), ...result.toFiles];
      this.toUploadFiles.set(waiting);
      this.waitingUploadFilesChange.emit({ files: waiting, trigger: 'validate' });
      this.uploadFiles(result.toFiles);
      return;
    }
    this.handleNotAutoUpload(result.toFiles);
  }

  /** 非自动上传：文件进 files（状态 waiting），等 uploadFiles() 再传。 */
  private handleNotAutoUpload(toFiles: UploadFile[]): void {
    const current = this.files();
    const next = this.multiple() ? [...current, ...toFiles] : [...toFiles];
    this.toUploadFiles.set([]);
    this.setFiles(next, { trigger: 'add', index: current.length, file: toFiles[0], files: toFiles });
    this.waitingUploadFilesChange.emit({ files: next, trigger: 'validate' });
  }

  /** 校验：同名过滤、数量上限、beforeAllFilesUpload、sizeLimit、beforeUpload。 */
  private async validateFiles(rawFiles: File[]): Promise<UploadValidateResult> {
    let list = rawFiles;
    let hasSameNameFile = false;
    if (!this.allowUploadDuplicateFile()) {
      const names = new Set<string>();
      const deduped = list.filter((file) => {
        if (names.has(file.name)) {
          return false;
        }
        names.add(file.name);
        return true;
      });
      hasSameNameFile = deduped.length !== list.length;
      list = deduped;
    }

    let lengthOverLimit = false;
    const max = this.max();
    // 批量上传语义下不按「已选数量 + 本次数量」裁剪（对齐上游 isBatchUpload）。
    if (max > 0 && !this.isBatchUpload()) {
      const remain = Math.max(max - this.files().length, 0);
      if (list.length > remain) {
        lengthOverLimit = true;
        list = list.slice(0, remain);
      }
    }

    const status: UploadFileStatus = this.autoUpload() ? 'progress' : 'waiting';
    const formatted = list.map((raw) => this.createUploadFile(raw, status));

    const beforeAllFilesUpload = this.beforeAllFilesUpload();
    if (beforeAllFilesUpload && (await beforeAllFilesUpload(formatted)) === false) {
      return {
        type: 'BEFORE_ALL_FILES_UPLOAD',
        files: formatted,
        toFiles: [],
        sizeLimitErrors: [],
        beforeUploadErrorFiles: formatted,
        lengthOverLimit,
        hasSameNameFile,
      };
    }

    const toFiles: UploadFile[] = [];
    const sizeLimitErrors: UploadFile[] = [];
    const beforeUploadErrorFiles: UploadFile[] = [];
    for (const file of formatted) {
      const limit = this.checkSizeLimit(file);
      if (limit) {
        file.response = { ...(file.response ?? {}), error: this.getSizeLimitError(limit) };
        sizeLimitErrors.push(file);
        continue;
      }
      if (!(await this.checkBeforeUpload(file))) {
        beforeUploadErrorFiles.push(file);
        continue;
      }
      toFiles.push(file);
    }

    return { files: formatted, toFiles, sizeLimitErrors, beforeUploadErrorFiles, lengthOverLimit, hasSameNameFile };
  }

  /** 把原生 File 转成 UploadFile，format 的结果优先。 */
  private createUploadFile(raw: File, status: UploadFileStatus | undefined): UploadFile {
    const format = this.format();
    const formatted = format ? format(raw) : {};
    return {
      raw,
      lastModified: raw.lastModified,
      name: raw.name,
      size: raw.size,
      type: raw.type,
      percent: 0,
      status,
      ...formatted,
    };
  }

  /** sizeLimit 归一化成对象写法，数字按 KB 处理。 */
  private normalizeSizeLimit(): SizeLimitObj | null {
    const limit = this.sizeLimit();
    if (limit === undefined) {
      return null;
    }
    return typeof limit === 'number' ? { size: limit, unit: 'KB' } : limit;
  }

  /** 超出 sizeLimit 时返回限制对象，否则返回 null。 */
  private checkSizeLimit(file: UploadFile): SizeLimitObj | null {
    const limit = this.normalizeSizeLimit();
    if (!limit) {
      return null;
    }
    return (file.size ?? 0) > limit.size * SIZE_UNIT_BYTES[limit.unit] ? limit : null;
  }

  /** 大小超限文案，支持 message 里的 {sizeLimit} 占位；默认取 locale.sizeLimitMessage。 */
  private getSizeLimitError(limit: SizeLimitObj): string {
    const sizeLimit = `${limit.size}${limit.unit}`;
    if (limit.message) {
      return limit.message.replace(/\{sizeLimit\}/g, sizeLimit);
    }
    const template = this.resolvedLocale().sizeLimitMessage ?? '';
    return template.replace(/\{sizeLimit\}/g, sizeLimit);
  }

  /** beforeUpload 支持同步与 Promise，只有显式 false 才算拒绝。 */
  private async checkBeforeUpload(file: UploadFile): Promise<boolean> {
    const beforeUpload = this.beforeUpload();
    if (!beforeUpload) {
      return true;
    }
    return (await beforeUpload(file)) !== false;
  }

  /** 真正发起上传：多文件且未开 uploadAllFilesInOneRequest 时逐个请求。 */
  private async doUpload(targets: UploadFile[]): Promise<void> {
    const run = (this.runId += 1);
    this.uploading.set(true);
    this.abortAll();
    const previous = this.files();
    targets.forEach((file) => {
      file.status = 'progress';
      file.percent = file.percent ?? 0;
    });
    this.touch();

    const perFile = this.multiple() && !this.uploadAllFilesInOneRequest();
    const results = perFile
      ? await Promise.all(targets.map((file) => this.uploadOne([file])))
      : [await this.uploadOne(targets)];
    if (run !== this.runId) {
      return;
    }

    this.uploading.set(false);
    const succeeded = results.filter((item) => item.status === 'success').flatMap((item) => item.files);
    const failed = results.filter((item) => item.status === 'fail').flatMap((item) => item.files);
    const lastFail = results.find((item) => item.status === 'fail');
    const lastSuccess = [...results].reverse().find((item) => item.status === 'success');

    let next: UploadFile[];
    if (this.multiple() && !this.isBatchUpload()) {
      next = [...previous];
      for (const file of succeeded) {
        const index = next.indexOf(file);
        if (index >= 0) {
          next[index] = file;
        } else {
          next.push(file);
        }
      }
    } else {
      // 批量上传 / 单选：本次结果替换整个列表，不拼接历史文件（对齐上游）。
      next = this.multiple() ? succeeded : succeeded.slice(0, 1);
    }
    this.toUploadFiles.set(failed);

    if (succeeded.length) {
      this.setFiles(next, { trigger: 'add', file: succeeded[0], index: Math.max(next.length - 1, 0) });
      this.success.emit({
        fileList: next,
        currentFiles: targets,
        file: succeeded[0],
        results: results.map((item) => item.response ?? {}),
        response: lastSuccess?.response,
      });
    } else if ((!this.multiple() || this.isBatchUpload()) && this.autoUpload()) {
      this.setFiles([], { trigger: 'progress-fail', file: failed[0], e: lastFail?.event });
    }

    this.waitingUploadFilesChange.emit({ files: failed, trigger: 'uploaded' });
    if (failed.length) {
      this.fail.emit({
        e: lastFail?.event,
        failedFiles: failed,
        currentFiles: targets,
        file: failed[0],
        response: lastFail?.response,
        XMLHttpRequest: lastFail?.xmlHttpRequest,
      });
    }
  }

  /** 一次请求：优先 requestMethod，否则走 XMLHttpRequest(action)。 */
  private async uploadOne(files: UploadFile[]): Promise<UploadOneResult> {
    files.forEach((file) => {
      file.status = 'progress';
      file.percent = file.percent ?? 0;
    });
    this.touch();

    const requestMethod = this.requestMethod();
    if (requestMethod) {
      const stopMock = this.startMockProgress(files);
      try {
        const response = await requestMethod(this.multiple() ? files : files[0]);
        if (!this.isRequestMethodResponse(response)) {
          throw new Error('[t-upload] requestMethod 必须返回 { status: "success" | "fail", response }');
        }
        let payload: ResponseType = { ...(response.response ?? {}) };
        const formatResponse = this.formatResponse();
        if (formatResponse) {
          payload = formatResponse(payload, { file: files[0], currentFiles: this.displayFiles() });
        }
        if (response.status === 'fail') {
          payload = { ...payload, error: response.error ?? payload.error };
        }
        const result = this.applyResponse(files, response.status, payload);
        this.emitFileResult(files, result);
        return result;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        const result = this.applyResponse(files, 'fail', { error: message });
        this.emitFileResult(files, result);
        return result;
      } finally {
        stopMock();
      }
    }

    if (!this.action()) {
      const message = 'action 与 requestMethod 至少需要提供一个。';
      const result = this.applyResponse(files, 'fail', { error: message });
      this.emitFileResult(files, result);
      return result;
    }
    return this.uploadByXhr(files);
  }

  /** XMLHttpRequest 上传：带真实进度，失败 / 超时 / 中断都会回写状态。 */
  private uploadByXhr(files: UploadFile[]): Promise<UploadOneResult> {
    return new Promise<UploadOneResult>((resolve) => {
      if (typeof XMLHttpRequest === 'undefined') {
        const message = '当前环境不支持 XMLHttpRequest，请改用 requestMethod。';
        const result = this.applyResponse(files, 'fail', { error: message });
        this.emitFileResult(files, result);
        resolve(result);
        return;
      }

      const xhr = new XMLHttpRequest();
      const stopMock = this.startMockProgress(files);
      let settled = false;
      const finish = (result: UploadOneResult): void => {
        if (settled) {
          return;
        }
        settled = true;
        stopMock();
        this.aborters.delete(abort);
        resolve(result);
      };
      const abort = (): void => {
        xhr.abort();
        stopMock();
      };
      const fail = (message: string): void => {
        const result = this.applyResponse(files, 'fail', { error: message });
        this.emitFileResult(files, result);
        finish(result);
      };

      this.aborters.add(abort);
      xhr.open(this.method().toUpperCase(), this.action(), true);
      xhr.withCredentials = this.withCredentials();
      Object.entries(this.headers()).forEach(([key, value]) => {
        xhr.setRequestHeader(key, value);
      });

      xhr.upload.onprogress = (event: ProgressEvent): void => {
        if (!event.lengthComputable || !event.total) {
          return;
        }
        const percent = Math.round((event.loaded / event.total) * 100);
        if (percent <= (files[0]?.percent ?? 0)) {
          return;
        }
        files.forEach((file) => {
          file.percent = percent;
        });
        this.touch();
        this.progress.emit({
          file: files[0],
          currentFiles: this.displayFiles(),
          percent,
          type: 'real',
          XMLHttpRequest: xhr,
        });
      };

      xhr.onerror = (): void => fail(this.resolvedLocale().progress?.xhrFailText ?? '上传失败，请稍后重试。');
      xhr.ontimeout = (): void => fail(this.resolvedLocale().progress?.xhrTimeoutText ?? '上传超时。');
      xhr.onabort = (): void => fail(this.resolvedLocale().progress?.xhrAbortText ?? '上传已取消。');
      xhr.onload = (): void => {
        if (xhr.status < 200 || xhr.status >= 300) {
          fail(`${xhr.status} ${xhr.statusText}`.trim());
          return;
        }
        let payload: ResponseType = {};
        const text = xhr.responseText;
        if (text) {
          try {
            const parsed: unknown = JSON.parse(text);
            payload = typeof parsed === 'object' && parsed !== null ? (parsed as ResponseType) : { message: text };
          } catch {
            payload = { message: text };
          }
        }
        const formatResponse = this.formatResponse();
        if (formatResponse) {
          payload = formatResponse(payload, { file: files[0], currentFiles: this.displayFiles() });
        }
        const result = this.applyResponse(files, 'success', payload);
        this.emitFileResult(files, result);
        finish(result);
      };

      xhr.send(this.buildFormData(files));
    });
  }

  /** 把响应写回文件对象，response.files 存在时以上游返回的文件为准。 */
  private applyResponse(files: UploadFile[], status: 'success' | 'fail', response: ResponseType): UploadOneResult {
    const success = status === 'success';
    const uploadTime = this.getCurrentDate();
    let resultFiles = files;
    if (success && Array.isArray(response.files)) {
      resultFiles = response.files.map<UploadFile>((item, index) => ({
        ...files[index],
        ...item,
        status: 'success',
        response,
      }));
    }
    resultFiles.forEach((file) => {
      file.status = status;
      file.response = response;
      if (success) {
        file.percent = 100;
        if (typeof response.url === 'string') {
          file.url = response.url;
        }
        const responseUploadTime = response['uploadTime'];
        file.uploadTime = typeof responseUploadTime === 'string' ? responseUploadTime : uploadTime;
      } else {
        file.percent = 0;
      }
    });
    this.touch();
    return { status, files: resultFiles, response };
  }

  /** 单个文件的成功 / 失败事件，对齐上游 onOneFileSuccess / onOneFileFail。 */
  private emitFileResult(files: UploadFile[], result: UploadOneResult): void {
    if (result.status === 'success') {
      if (!this.multiple() || this.uploadAllFilesInOneRequest()) {
        return;
      }
      this.oneFileSuccess.emit({
        file: files[0],
        fileList: result.files,
        currentFiles: this.displayFiles(),
        response: result.response,
      });
      return;
    }
    this.oneFileFail.emit({
      failedFiles: files,
      currentFiles: this.displayFiles(),
      file: files[0],
      response: result.response,
      XMLHttpRequest: result.xmlHttpRequest,
    });
  }

  /** 按上游规则拼 FormData：多文件时同时提供 name 数组与 name[i] 单字段。 */
  private buildFormData(files: UploadFile[]): FormData {
    const data = this.data();
    const requestData: Record<string, unknown> = typeof data === 'function' ? data(files) : { ...data };
    const name = this.name();
    if (files.length > 1) {
      files.forEach((file, index) => {
        requestData[`${name}[${index}]`] = file.raw;
      });
    }
    requestData[name] = files.length > 1 ? files.map((file) => file.raw) : files[0]?.raw;
    requestData['length'] = files.length;

    const formatRequest = this.formatRequest();
    const formatted = formatRequest ? formatRequest(requestData) : requestData;
    const form = new FormData();
    Object.entries(formatted).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        value.forEach((item) => form.append(key, item as Blob | string));
        return;
      }
      if (value === undefined || value === null) {
        return;
      }
      form.append(key, value as Blob | string);
    });
    return form;
  }

  /** 没有真实进度时按固定步长推进到 90%，返回值用于停止定时器。 */
  private startMockProgress(files: UploadFile[]): () => void {
    if (!this.useMockProgress()) {
      return () => {};
    }
    const duration = Math.max(MOCK_PROGRESS_MIN_DURATION, this.mockProgressDuration());
    const timer = setInterval(() => {
      const current = files[0]?.percent ?? 0;
      if (current >= MOCK_PROGRESS_MAX) {
        return;
      }
      const percent = Math.min(current + MOCK_PROGRESS_STEP, MOCK_PROGRESS_MAX);
      files.forEach((file) => {
        file.percent = Math.max(file.percent ?? 0, percent);
      });
      this.touch();
      this.progress.emit({
        file: files[0],
        currentFiles: this.displayFiles(),
        percent,
        type: 'mock',
      });
    }, duration);
    this.mockTimers.add(timer);
    return () => {
      clearInterval(timer);
      this.mockTimers.delete(timer);
    };
  }

  /** 中断所有进行中的请求并清掉定时器。 */
  private abortAll(): void {
    for (const abort of [...this.aborters]) {
      abort();
    }
    this.aborters.clear();
    for (const timer of [...this.mockTimers]) {
      clearInterval(timer);
    }
    this.mockTimers.clear();
  }

  /** 通知模板文件对象已就地更新。 */
  private touch(): void {
    this.revision.update((value) => value + 1);
  }

  /** 回写 files 并派发 (change)。 */
  private setFiles(value: UploadFile[], context: UploadChangeContext): void {
    this.files.set(value);
    this.change.emit({ ...context, value });
  }

  /** 按 accept 过滤拖拽进来的文件。 */
  private filterByAccept(files: File[], accept: string): File[] {
    const rules = accept
      .split(',')
      .map((rule) => rule.trim().toLowerCase())
      .filter(Boolean);
    if (!rules.length) {
      return files;
    }
    return files.filter((file) => {
      const name = file.name.toLowerCase();
      const type = file.type.toLowerCase();
      return rules.some((rule) => {
        if (rule.startsWith('.')) {
          return name.endsWith(rule);
        }
        if (rule.endsWith('/*')) {
          return type.startsWith(rule.slice(0, -1));
        }
        return type === rule;
      });
    });
  }

  /** 当前时间，格式 YYYY-MM-DD HH:mm:ss，对齐上游 getCurrentDate。 */
  private getCurrentDate(): string {
    const now = new Date();
    const pad = (value: number): string => String(value).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(
      now.getMinutes(),
    )}:${pad(now.getSeconds())}`;
  }

  /** 判断 requestMethod 的返回值是否合法。 */
  private isRequestMethodResponse(value: unknown): value is RequestMethodResponse {
    if (!value || typeof value !== 'object') {
      return false;
    }
    const status = (value as { status?: unknown }).status;
    return status === 'success' || status === 'fail';
  }
}
