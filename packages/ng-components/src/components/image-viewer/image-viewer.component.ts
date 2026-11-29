import { DOCUMENT, NgTemplateOutlet } from '@angular/common';
import { A11yModule, CdkTrapFocus, FocusTrapFactory } from '@angular/cdk/a11y';
import { OverlayAttachment, type OverlayAttachNode } from '../../_utils/overlay-attachment';
import { Overlay } from '@angular/cdk/overlay';
import { createControllableState } from '../../_utils/controllable-state';
import { dialogStack, handledDialogKeys, listenOverlayKeys, lockDialogScroll, type DialogLayer } from '../../_utils/dialog-stack';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  TemplateRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  numberAttribute,
  output,
  signal,
  untracked,
  viewChild,
  afterRenderEffect,
} from '@angular/core';
import { TDialog, TDialogFooterSlot } from '../dialog/dialog.component';
import { DialogCloseEvent, DialogCloseTrigger } from '../dialog/dialog.types';
import { TImage } from '../image/image.component';
import { TTooltip } from '../tooltip/tooltip.component';
import type { Content } from '../../_utils/content';

/** 预览器的展示形态。 */
export const IMAGE_VIEWER_MODES = ['modal', 'modeless'] as const;
export type ImageViewerMode = (typeof IMAGE_VIEWER_MODES)[number];

/** 预览图片的 referrer 策略，取值与 HTML 的 `referrerpolicy` 一致。 */
export const IMAGE_VIEWER_REFERRERPOLICIES = [
  'no-referrer',
  'no-referrer-when-downgrade',
  'origin',
  'origin-when-cross-origin',
  'same-origin',
  'strict-origin',
  'strict-origin-when-cross-origin',
  'unsafe-url',
] as const;
export type ImageViewerReferrerpolicy = (typeof IMAGE_VIEWER_REFERRERPOLICIES)[number];

/** 缩放的取值范围与步长。 */
export interface ImageScale {
  max: number;
  min: number;
  step: number;
  defaultScale: number;
}

/** 单张图片的信息，除图片地址外还可以指定缩略图与是否允许下载。 */
export interface ImageInfo {
  mainImage: string | File;
  thumbnail?: string | File;
  download?: boolean;
  isSvg?: boolean;
}

/** 预览器接收的图片：地址、`File` 或完整的图片信息。 */
export type ImageViewerImage = string | File | ImageInfo;

/** 预览器里的富文本属性：字符串按文本渲染，`TemplateRef` 交给 `*ngTemplateOutlet` 渲染。 */
export type ImageViewerContent = Content;
export type ImageViewerAttachNode = OverlayAttachNode;

/** 关闭来源。 */
export type ImageViewerCloseTrigger = 'close-btn' | 'overlay' | 'esc';

/** 关闭事件参数，与上游 `onClose` 的 `{ trigger, e }` 对齐。 */
export interface ImageViewerCloseEvent {
  trigger: ImageViewerCloseTrigger;
  e: MouseEvent | KeyboardEvent;
}

/** 切换图片的来源。 */
export type ImageViewerIndexTrigger = 'prev' | 'next' | 'current';

/** 当前图片变化事件参数，与上游 `onIndexChange` 的 `(index, { trigger })` 对齐。 */
export interface ImageViewerIndexChangeEvent {
  index: number;
  trigger: ImageViewerIndexTrigger;
}

/** 上游 `DEFAULT_IMAGE_SCALE`，`imageScale` 未设置的字段用它补全。 */
const DEFAULT_IMAGE_SCALE: ImageScale = { max: 2, min: 0.5, step: 0.2, defaultScale: 1 };

/** 镜像的初始值，点击一次切到反方向。 */
const MIRROR_DEFAULT = 1;

/** 每次点击旋转的角度。 */
const ROTATE_DEG = -90;

/** 关闭动画时长，与 vendor less 里 `.t-image-viewer-preview-image` 的动画一致。 */
const CLOSE_ANIMATION_MS = 200;

/** 缩放过渡的兜底时长，与 `.t-image-viewer__modal-box--transitioning` 的 transition 一致。 */
const TRANSITION_FALLBACK_MS = 350;

/** 未设置 `zIndex` 时的层级，与上游一致。 */
const DEFAULT_Z_INDEX = 3000;

/** 弹窗形态（`modeless`）里预览器对话框的宽度，与上游一致。 */
const MODELESS_DIALOG_WIDTH = 1000;

/** 工具条与默认文案，取上游 zh-CN 语言包。 */
const MIRROR_TIP = '镜像';
const ROTATE_TIP = '旋转';
const ORIGINAL_SIZE_TIP = '原始大小';
const PREVIEW_TEXT = '预览';
const ERROR_TEXT = '图片加载失败，可尝试重新加载';

/** 可选布尔：不传时保持 undefined，便于区分「未设置」与 false。 */
const optionalBoolean = (value: unknown): boolean | undefined =>
  value === undefined || value === null || value === '' ? undefined : booleanAttribute(value);

/** 可选数字：不传时保持 undefined。 */
const optionalNumber = (value: unknown): number | undefined =>
  value === undefined || value === null || value === '' ? undefined : numberAttribute(value);

/** 判断一个取值是不是 `File`，同时兼容没有 `File` 全局变量的环境。 */
function isFile(value: unknown): value is File {
  return typeof File !== 'undefined' && value instanceof File;
}

/** 把上游的 `images` 归一化成 `ImageInfo`，纯地址与 `File` 默认允许下载。 */
function formatImages(images: ImageViewerImage[]): ImageInfo[] {
  return images.map((item) => {
    if (typeof item === 'string') {
      return { mainImage: item, thumbnail: item, download: true };
    }
    if (isFile(item)) {
      return { mainImage: item, thumbnail: item, download: true };
    }
    return { download: true, thumbnail: item.mainImage, ...item };
  });
}

function clampScale(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function getEventCoords(event: MouseEvent | TouchEvent): { pageX: number; pageY: number } | null {
  if ('touches' in event) {
    const touch = event.touches[0] ?? event.changedTouches[0];
    return touch ? { pageX: touch.pageX, pageY: touch.pageY } : null;
  }
  return { pageX: event.pageX, pageY: event.pageY };
}

function isSameOrigin(url: string): boolean {
  try {
    return new URL(url, location.href).origin === location.origin;
  } catch {
    return false;
  }
}

/** 从地址里取文件名，去掉查询串与哈希。 */
function fileNameOf(url: string): string {
  const clean = url.split('#')[0]?.split('?')[0] ?? '';
  const name = clean.slice(clean.lastIndexOf('/') + 1);
  return name || 'image.png';
}

/**
 * 图片预览。
 *
 * 视觉样式全部来自 tdesign-common（`@tdesign-ng/styles`）：`modal`（默认）渲染全屏
 * `.t-image-viewer-preview-image` 遮罩层，`modeless` 复用 `t-dialog` 的弹窗形态。
 * 支持缩放、旋转、镜像、拖拽、滚轮缩放、键盘操作与下载。
 */
@Component({
  selector: 't-image-viewer',
  standalone: true,
  imports: [A11yModule, NgTemplateOutlet, TDialog, TDialogFooterSlot, TImage, TTooltip],
  templateUrl: './image-viewer.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class TImageViewer {
  /** @zh 挂载节点、选择器或函数，无效目标保留原位；预览仍使用视口布局 @en Attachment node, selector or resolver; invalid targets keep the original location and layout remains viewport based @defaultValue undefined */
  readonly attach = input<ImageViewerAttachNode>(undefined);
  /** 关闭按钮：`false` 隐藏，字符串或模板替换默认图标。 @zh 关闭按钮 @en close button @defaultValue true */
  readonly closeBtn = input<boolean | ImageViewerContent>(true);

  /** 是否允许按 Esc 关闭。 @zh 是否允许按 Esc 关闭 @en close on esc @defaultValue true */
  readonly closeOnEscKeydown = input(true, { transform: booleanAttribute });

  /** 是否允许点击遮罩关闭。 @zh 是否允许点击遮罩关闭 @en close on overlay @defaultValue false */
  readonly closeOnOverlay = input(false, { transform: booleanAttribute });

  /** 是否允许拖拽图片，`false` 时禁止拖动。 @zh 是否允许拖拽 @en draggable */
  readonly draggable = input<boolean | undefined>(undefined);

  /** 预览图片的 referrer 策略。 @zh referrer 策略 @en image referrerpolicy @values no-referrer,no-referrer-when-downgrade,origin,origin-when-cross-origin,same-origin,strict-origin,strict-origin-when-cross-origin,unsafe-url */
  readonly imageReferrerpolicy = input<ImageViewerReferrerpolicy | undefined>(undefined);

  /** 缩放配置，未设置的字段用 `{ max: 2, min: 0.5, step: 0.2, defaultScale: 1 }` 补全。 @zh 缩放配置 @en image scale */
  readonly imageScale = input<Partial<ImageScale> | undefined>(undefined);

  /** 图片列表，支持地址、`File` 与图片信息对象。 @zh 图片列表 @en images @defaultValue [] */
  readonly images = input<ImageViewerImage[]>([]);

  /** 当前图片的序号，显式绑定时操作只发提案。 @zh 当前图片序号，受控只发提案 @en Controlled image index; operations emit proposals */
  readonly index = input<number | undefined>(undefined);

  /** 当前图片序号的初始值，只初始化一次。 @zh 当前图片序号初始值，只初始化一次 @en Initial image index, read once @defaultValue 0 */
  readonly defaultIndex = input(0, { transform: numberAttribute });

  /** 展示形态，`modeless` 用对话框承载预览。 @zh 展示形态 @en mode @defaultValue 'modal' @values modal,modeless */
  readonly mode = input<ImageViewerMode>('modal');

  /** 左右切换箭头：`false` 隐藏，字符串或模板替换默认图标。 @zh 切换箭头 @en navigation arrow @defaultValue true */
  readonly navigationArrow = input<boolean | ImageViewerContent>(true);

  /** 是否显示遮罩，未设置时 `modal` 形态显示、`modeless` 形态不显示。 @zh 是否显示遮罩 @en show overlay */
  readonly showOverlay = input<boolean | undefined, unknown>(undefined, { transform: optionalBoolean });

  /** 标题，默认显示「当前序号/总数」。 @zh 标题 @en title */
  readonly title = input<ImageViewerContent>(undefined);

  /** 自定义触发器，模板可用 `let-open="open"` 拿到打开方法。 @zh 自定义触发器 @en trigger */
  readonly trigger = input<ImageViewerContent>(undefined);

  /** 是否显示预览器，显式绑定时用户操作和方法只发提案。 @zh 是否显示预览器，受控只发提案 @en Controlled visibility; actions and methods emit proposals */
  readonly visible = input<boolean | undefined, unknown>(undefined, { transform: optionalBoolean });

  /** 是否默认显示预览器，只初始化一次。 @zh 是否默认显示，只初始化一次 @en Initial visibility, read once @defaultValue false */
  readonly defaultVisible = input(false, { transform: booleanAttribute });

  /** 预览器的层级。 @zh 层级 @en z index */
  readonly zIndex = input<number | undefined, unknown>(undefined, { transform: optionalNumber });

  /** 显示状态变化，用于双向绑定。 @zh 显示状态变化 @en visible change */
  readonly visibleChange = output<boolean>();

  /** 关闭时触发，携带关闭来源。 @zh 关闭 @en close */
  readonly close = output<ImageViewerCloseEvent>();

  /** 当前图片变化时触发，携带切换来源。 @zh 当前图片变化 @en index change */
  readonly indexChange = output<ImageViewerIndexChangeEvent>();

  /** 点击下载按钮时触发，参数为图片地址或 `File`。 @zh 下载 @en download */
  readonly download = output<string | File>();

  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly attachment = new OverlayAttachment(this.document, this.host.nativeElement, 'image-viewer', DEFAULT_Z_INDEX);
  private readonly focusTrapFactory = inject(FocusTrapFactory);
  private readonly focusTrap = viewChild(CdkTrapFocus);
  private readonly dialogInstance = viewChild<TDialog>('viewerDialog');
  private readonly overlay = inject(Overlay);
  private readonly stack = dialogStack(this.document);
  private readonly layerKey = {};
  private destroyed = false;
  private actualVisible = false;
  private previousFocus: HTMLElement | null = null;
  private pendingFocus = false;
  private readonly overlayRoot = viewChild<ElementRef<HTMLElement>>('overlayRoot');
  private readonly viewerDialog = viewChild<TDialog, ElementRef<HTMLElement>>('viewerDialog', { read: ElementRef });
  private readonly modalBox = viewChild<ElementRef<HTMLElement>>('modalBox');

  private readonly visibleState = createControllableState(this.visible, () => this.defaultVisible());
  protected readonly innerVisible = this.visibleState.current;
  private readonly indexState = createControllableState(this.index, () => this.defaultIndex());
  protected readonly innerIndex = computed(() => this.normalizeIndex(this.indexState.current()));
  private readonly topLayer = computed(() => {
    const records = this.stack(), global = records.filter(item => !item.scope);
    return (global.length ? global : records).reduce<DialogLayer | null>((top, item) => !top || item.zIndex >= top.zIndex ? item : top, null);
  });
  protected readonly isTop = computed(() => this.isModeless()
    ? !!this.topLayer()?.element() && this.dialogInstance()?.overlayElement === this.topLayer()!.element()
    : this.topLayer()?.key === this.layerKey);

  protected readonly isExpand = signal(true);

  private readonly animationEnd = signal(true);

  private readonly scale = signal(DEFAULT_IMAGE_SCALE.defaultScale);

  private readonly rotate = signal(0);

  private readonly mirror = signal(MIRROR_DEFAULT);

  protected readonly translate = signal({ x: 0, y: 0 });

  protected readonly loaded = signal(false);

  protected readonly imageFailed = signal(false);

  /** `File` 图片的 object URL 缓存，销毁时统一释放。 */
  private readonly fileUrls = new Map<File, string>();

  private readonly urlsVersion = signal(0);

  private animationTimer: ReturnType<typeof setTimeout> | null = null;

  private transitionTimer: ReturnType<typeof setTimeout> | null = null;
  private transitionCleanup: (() => void) | null = null;

  private dragCleanup: (() => void) | null = null;

  private pinchDistance = 0;

  private readonly touchStartHandler = (event: TouchEvent): void => this.handleTouchStart(event);

  private readonly touchMoveHandler = (event: TouchEvent): void => this.handleTouchMove(event);

  private readonly touchEndHandler = (): void => {
    this.pinchDistance = 0;
  };
  private readonly blurHandler = (): void => { this.dragCleanup?.(); this.pinchDistance = 0; };

  protected readonly formattedImages = computed(() => formatImages(this.images()));

  protected readonly currentImage = computed<ImageInfo>(
    () => this.formattedImages()[this.innerIndex()] ?? { mainImage: '' },
  );

  /** 当前图片地址，`File` 会换成 object URL。 */
  protected readonly currentSrc = computed(() => {
    this.urlsVersion();
    return this.previewUrlOf(this.currentImage().mainImage);
  });

  /** 缩略图地址，有缩略图时先显示它再换成主图。 */
  protected readonly placementSrc = computed(() => {
    this.urlsVersion();
    const image = this.currentImage();
    if (!image.thumbnail) {
      return '';
    }
    const thumbnail = this.previewUrlOf(image.thumbnail);
    return thumbnail === this.currentSrc() ? '' : thumbnail;
  });

  protected readonly triggerSrc = computed(() => {
    this.urlsVersion();
    const first = this.formattedImages()[0];
    return first ? this.previewUrlOf(first.thumbnail ?? first.mainImage) : '';
  });

  protected readonly effectiveShowOverlay = computed(() => this.showOverlay() ?? this.mode() === 'modal');

  protected readonly isModeless = computed(() => this.mode() === 'modeless');

  protected readonly shouldRenderOverlay = computed(() => this.innerVisible() || !this.animationEnd());

  protected readonly overlayClasses = computed(() =>
    ['t-image-viewer', 't-image-viewer-preview-image', this.innerVisible() ? '' : 't-is-hide']
      .filter(Boolean)
      .join(' '),
  );

  protected readonly headerClasses = computed(() =>
    ['t-image-viewer__modal-header', this.isExpand() ? 't-is-show' : ''].filter(Boolean).join(' '),
  );

  protected readonly headerTransform = computed(
    () => `translateX(calc(-${this.innerIndex()} * (40px / 9 * 16 + 4px)))`,
  );

  protected readonly boxTransform = computed(
    () => `translate(${this.translate().x}px, ${this.translate().y}px) scale(${this.mirror()}, 1)`,
  );

  protected readonly imageTransform = computed(() => `rotateZ(${this.rotate()}deg) scale(${this.scale()})`);

  /** 缩放比例文案，去掉浮点误差后再拼 `%`。 */
  protected readonly scalePercent = computed(() => `${Number((this.scale() * 100).toFixed(2))}`);

  protected readonly indexLabel = computed(() => `${this.formattedImages().length ? this.innerIndex() + 1 : 0}/${this.formattedImages().length}`);

  protected readonly titleText = computed(() => {
    const title = this.title();
    return typeof title === 'string' ? title : '';
  });

  protected readonly showCloseBtn = computed(() => this.closeBtn() !== false);

  protected readonly closeBtnContent = computed(() => {
    const value = this.closeBtn();
    return typeof value === 'boolean' ? undefined : value;
  });

  protected readonly showArrows = computed(
    () => this.navigationArrow() !== false && this.formattedImages().length > 1,
  );

  protected readonly arrowContent = computed(() => {
    const value = this.navigationArrow();
    return typeof value === 'boolean' ? undefined : value;
  });

  protected readonly previewText = PREVIEW_TEXT;

  protected readonly mirrorTip = MIRROR_TIP;

  protected readonly rotateTip = ROTATE_TIP;

  protected readonly originalSizeTip = ORIGINAL_SIZE_TIP;

  protected readonly errorText = ERROR_TEXT;

  protected readonly modelessWidth = MODELESS_DIALOG_WIDTH;

  protected readonly defaultZIndex = DEFAULT_Z_INDEX;

  /** 触发器模板里拿得到的打开方法，箭头函数保证引用稳定。 */
  protected readonly openViewer = (index?: number): void => this.open(index);

  private readonly scaleConfig = computed<ImageScale>(() => {
    const config = { ...DEFAULT_IMAGE_SCALE, ...(this.imageScale() ?? {}) };
    return {
      max: config.max,
      min: config.min,
      step: config.step,
      defaultScale: clampScale(config.defaultScale, config.min, config.max),
    };
  });

  constructor() {
    // Visibility proposals never change a controlled input; effects follow the accepted state.
    effect(() => {
      // Keep visibility transitions driven by the effective state, never by a user proposal.
      const current = this.innerVisible();
      untracked(() => this.transitionVisibility(current));
    });

    // 图片列表变化时重建 `File` 的 object URL
    effect(() => {
      const images = this.formattedImages();
      untracked(() => this.syncFileUrls(images));
    });

    // 缩放配置变化后重置到新的默认比例
    effect(() => {
      this.imageScale();
      untracked(() => this.scale.set(this.scaleConfig().defaultScale));
    });

    // 打开时绑定键盘与触控监听，关闭立即解绑
    effect(cleanup => {
      if (!this.innerVisible()) return;
      const stop = listenOverlayKeys(this.document, event => this.handleKeydown(event));
      untracked(() => this.bindDocumentEvents());
      cleanup(() => { stop(); this.unbindDocumentEvents(); });
    });
    effect(() => {
      const visible = this.innerVisible(), mode = this.mode(), zIndex = this.zIndex(), element = this.overlayRoot();
      untracked(() => {
        const previous = this.stack().findIndex(item => item.key === this.layerKey);
        const records = this.stack().filter(item => item.key !== this.layerKey);
        if (visible && mode === 'modal' && element) records.splice(previous < 0 ? records.length : previous, 0, {
          key: this.layerKey, zIndex: Number.isFinite(zIndex) ? zIndex! : DEFAULT_Z_INDEX,
          element: () => this.overlayRoot()?.nativeElement ?? null,
        });
        this.stack.set(records);
      });
    });
    effect(cleanup => {
      if (!this.innerVisible() || this.isModeless() || !this.effectiveShowOverlay()) return;
      cleanup(untracked(() => lockDialogScroll(this.document, () => this.overlay.scrollStrategies.block())));
    });
    effect(() => {
      this.mode(); this.attach(); this.draggable(); this.isTop(); this.innerVisible();
      untracked(() => { this.dragCleanup?.(); this.pinchDistance = 0; this.clearTransitionTimer(); });
    });
    afterRenderEffect(() => {
      this.attach(); this.mode(); this.overlayRoot(); this.shouldRenderOverlay(); this.innerVisible(); this.zIndex();
      untracked(() => this.syncAttachment());
    });
    afterRenderEffect(() => {
      const visible = this.innerVisible(), mode = this.mode();
      const modal = mode === 'modal' || this.effectiveShowOverlay();
      this.overlayRoot(); this.viewerDialog(); const top = this.isTop();
      untracked(() => {
        const element = this.interactionElement();
        if (!this.destroyed && visible && top && element) {
          const focus = this.pendingFocus || mode !== this.focusMode || modal && !this.focusModal;
          this.focusModal = modal;
          if (focus) {
            this.pendingFocus = false; this.focusMode = mode;
            if (!element.contains(this.document.activeElement)) element.focus({ preventScroll: true });
          }
        }
      });
    });

    // 切换图片时重置加载态与失败态
    effect(() => {
      this.innerIndex();
      this.currentSrc();
      untracked(() => {
        this.dragCleanup?.(); this.clearTransitionTimer(); this.resetAll();
        this.loaded.set(false);
        this.imageFailed.set(false);
      });
    });

    this.destroyRef.onDestroy(() => {
      this.destroyed = true;
      this.clearTimers();
      this.unbindDocumentEvents();
      this.dragCleanup?.();
      this.dragCleanup = null;
      this.stack.update(items => items.filter(item => item.key !== this.layerKey));
      this.restoreFocus();
      this.attachment.dispose();
      for (const url of this.fileUrls.values()) {
        URL.revokeObjectURL(url);
      }
      this.fileUrls.clear();
    });
  }

  /** 打开预览器，可同时指定要显示的图片序号。 */
  open(index?: number): void {
    if (this.destroyed) return;
    if (typeof index === 'number') {
      this.setIndex(index, 'current');
    }
    this.setVisible(true, true);
  }

  /** 关闭预览器。 */
  hide(): void {
    this.setVisible(false, true);
  }

  /** Re-resolve an unchanged attachment selector/resolver after external target replacement. */
  update(): void {
    if (this.destroyed) return;
    this.dragCleanup?.(); this.pinchDistance = 0; this.clearTransitionTimer();
    if (this.isModeless()) this.dialogInstance()?.update();
    else this.syncAttachment();
  }

  private syncAttachment(): void {
    if (this.isModeless()) { this.attachment.dispose(); return; }
    const element = this.overlayRoot()?.nativeElement, parent = element?.parentNode;
    this.attachment.mount(element, this.attach(), false, this.shouldRenderOverlay(), false, this.zIndex() ?? DEFAULT_Z_INDEX);
    if (element && parent !== element.parentNode) {
      this.dragCleanup?.(); this.pinchDistance = 0; this.clearTransitionTimer();
      const trap = this.focusTrap();
      if (trap) {
        const enabled = trap.enabled;
        trap.focusTrap.destroy(); trap.focusTrap = this.focusTrapFactory.create(element); trap.enabled = enabled;
      }
    }
  }

  /** 判断一个取值是不是模板，模板用 `*ngTemplateOutlet` 渲染，其余按文本渲染。 */
  protected asTemplate(value: ImageViewerContent): TemplateRef<unknown> | null {
    return value instanceof TemplateRef ? value : null;
  }

  protected headerBoxClasses(index: number): string {
    return ['t-image-viewer__header-box', index === this.innerIndex() ? 't-is-active' : '']
      .filter(Boolean)
      .join(' ');
  }

  protected handleThumbnailClick(index: number): void {
    if (!this.canInteract()) return;
    this.setIndex(index, 'current');
  }

  protected handleOverlayClick(event: MouseEvent): void {
    if (!this.canInteract() || !this.effectiveShowOverlay() || !this.closeOnOverlay()) {
      return;
    }
    this.closeWith('overlay', event);
  }

  protected handleCloseBtn(event: MouseEvent | KeyboardEvent): void {
    if (!this.showCloseBtn()) return;
    if (event instanceof KeyboardEvent && (event.target !== event.currentTarget || event.repeat || event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault(); event.stopPropagation();
    this.closeWith('close-btn', event);
  }

  /** Native Enter/Space semantics for vendor icon controls; nested template buttons own their activation. */
  protected handleActionKey(event: KeyboardEvent): void {
    if (event.target !== event.currentTarget || event.repeat || event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault(); event.stopPropagation();
    (event.currentTarget as HTMLElement).click();
  }

  protected handleReset(): void { if (this.canInteract()) this.resetAll(); }

  protected handleDialogClose(event: DialogCloseEvent): void {
    this.closeWith(this.resolveDialogTrigger(event.trigger), event.event ?? new MouseEvent('click'));
  }

  protected prevImage(): void {
    if (!this.canInteract()) return;
    this.setIndex(Math.max(0, this.innerIndex() - 1), 'prev');
  }

  protected nextImage(): void {
    if (!this.canInteract()) return;
    this.setIndex(Math.min(this.formattedImages().length - 1, this.innerIndex() + 1), 'next');
  }

  protected toggleExpand(): void {
    if (!this.canInteract()) return;
    this.isExpand.update((value) => !value);
  }

  protected toggleMirror(): void {
    if (!this.canInteract()) return;
    this.mirror.update((value) => (value > 0 ? -1 : 1));
  }

  protected rotateImage(): void {
    if (!this.canInteract()) return;
    this.rotate.update((value) => value + ROTATE_DEG);
  }

  protected zoomIn(): void {
    if (!this.canInteract() || !this.formattedImages().length) return;
    this.scale.set(this.nextScale(1));
  }

  protected zoomOut(): void {
    if (!this.canInteract() || !this.formattedImages().length) return;
    this.scale.set(this.nextScale(-1));
  }

  /** 复位缩放、旋转、镜像与位移。 */
  protected resetAll(): void {
    this.clearTransitionTimer();
    this.mirror.set(MIRROR_DEFAULT);
    this.scale.set(this.scaleConfig().defaultScale);
    this.rotate.set(0);
    this.translate.set({ x: 0, y: 0 });
  }

  protected handleWheel(event: WheelEvent): void {
    if (!this.canInteract() || !this.formattedImages().length) return;
    event.preventDefault();
    const isZoomOut = event.deltaY > 0;
    if (!isZoomOut) {
      this.zoomIn();
      return;
    }

    const container = this.overlayRoot()?.nativeElement;
    const box = this.modalBox()?.nativeElement;
    const oldScale = this.scale();
    const nextScale = this.nextScale(-1);
    if (container && box && nextScale !== oldScale && this.isImageExceedsViewport(container, box)) {
      const ratio = nextScale / oldScale;
      const current = this.translate();
      this.enableTransition();
      this.translate.set({ x: ratio * current.x, y: ratio * current.y });
      this.scale.set(nextScale);
      return;
    }
    this.scale.set(nextScale);
  }

  protected handleImageLoad(): void {
    this.loaded.set(true);
  }

  protected handleDownload(): void {
    if (!this.canInteract() || !this.formattedImages().length || !this.currentImage().download) return;
    const source = this.currentImage().mainImage;
    this.download.emit(source);
    void this.downloadImage(source);
  }

  /** 按下鼠标或手指时开始拖拽，监听挂到 document 上，松开即解绑。 */
  protected startDrag(event: MouseEvent | TouchEvent): void {
    if (!this.canInteract() || this.draggable() === false || 'touches' in event && event.touches.length !== 1) {
      return;
    }
    if ('button' in event && event.button !== 0) {
      return;
    }
    event.stopPropagation();
    if (event.cancelable) event.preventDefault();
    const start = getEventCoords(event);
    if (!start) {
      return;
    }
    const base = this.translate();

    const move = (moveEvent: MouseEvent | TouchEvent): void => {
      if (!this.canInteract()) { cleanup(); return; }
      if ('buttons' in moveEvent && moveEvent.buttons === 0) { cleanup(); return; }
      const coords = getEventCoords(moveEvent);
      if (!coords) {
        return;
      }
      if (moveEvent.cancelable) moveEvent.preventDefault();
      this.translate.set({
        x: base.x + coords.pageX - start.pageX,
        y: base.y + coords.pageY - start.pageY,
      });
    };

    const cleanup = (): void => {
      this.document.removeEventListener('mousemove', move as EventListener);
      this.document.removeEventListener('mouseup', cleanup);
      this.document.removeEventListener('mouseleave', cleanup);
      this.document.removeEventListener('touchmove', move as EventListener);
      this.document.removeEventListener('touchend', cleanup);
      this.document.removeEventListener('touchcancel', cleanup);
      this.dragCleanup = null;
    };

    this.dragCleanup?.();
    this.dragCleanup = cleanup;
    this.document.addEventListener('mousemove', move as EventListener);
    this.document.addEventListener('mouseup', cleanup);
    this.document.addEventListener('mouseleave', cleanup);
    this.document.addEventListener('touchmove', move as EventListener, { passive: false });
    this.document.addEventListener('touchend', cleanup);
    this.document.addEventListener('touchcancel', cleanup);
  }

  /** 关闭来源到关闭事件的映射，供弹窗形态复用。 */
  protected resolveDialogTrigger(trigger: DialogCloseTrigger): ImageViewerCloseTrigger {
    if (trigger === 'overlay') {
      return 'overlay';
    }
    if (trigger === 'esc') {
      return 'esc';
    }
    return 'close-btn';
  }

  private setVisible(visible: boolean, emit: boolean): void {
    if (this.destroyed || visible === this.innerVisible()) {
      return;
    }
    this.visibleState.set(visible);
    if (emit) this.visibleChange.emit(visible);
  }

  private focusMode: ImageViewerMode | null = null;
  private focusModal = false;

  private transitionVisibility(visible: boolean): void {
    if (this.destroyed || visible === this.actualVisible) return;
    this.actualVisible = visible;
    this.clearAnimationTimer();
    this.dragCleanup?.(); this.clearTransitionTimer(); this.pinchDistance = 0;
    if (visible) {
      this.previousFocus = this.document.activeElement as HTMLElement | null;
      this.pendingFocus = true;
      this.animationEnd.set(false);
      this.resetAll();
      this.loaded.set(false);
      this.imageFailed.set(false);
    } else {
      this.pendingFocus = false;
      this.restoreFocus(); this.focusMode = null; this.focusModal = false;
      this.animationTimer = setTimeout(() => this.animationEnd.set(true), CLOSE_ANIMATION_MS);
    }
  }

  private closeWith(trigger: ImageViewerCloseTrigger, event: MouseEvent | KeyboardEvent): void {
    if (!this.canInteract()) return;
    this.close.emit({ trigger, e: event });
    if (!this.destroyed) this.setVisible(false, true);
  }

  private setIndex(index: number, trigger: ImageViewerIndexTrigger): void {
    if (this.destroyed || !this.formattedImages().length) return;
    const next = this.normalizeIndex(index);
    if (next === this.innerIndex()) return;
    this.indexState.set(next);
    this.indexChange.emit({ index: next, trigger });
  }

  private normalizeIndex(value: number): number {
    return Math.max(0, Math.min(this.formattedImages().length - 1, Number.isFinite(value) ? Math.trunc(value) : 0));
  }

  private interactionElement(): HTMLElement | null {
    return this.isModeless() ? this.dialogInstance()?.overlayElement ?? null : this.overlayRoot()?.nativeElement ?? null;
  }

  private canInteract(): boolean { return !this.destroyed && this.innerVisible() && this.isTop(); }

  private restoreFocus(): void {
    const own = this.interactionElement(), active = this.document.activeElement;
    if (active !== this.document.body && active !== this.document.documentElement && !own?.contains(active)) return;
    const available = this.stack().filter(item => item.key !== this.layerKey && item.element() !== own);
    const top = available.filter(item => !item.scope).reduce<DialogLayer | null>((current, item) => !current || item.zIndex >= current.zIndex ? item : current, null);
    const previous = this.previousFocus;
    if (previous?.isConnected && previous.getClientRects().length && !previous.hasAttribute('disabled') && (!top || top.element()?.contains(previous))) previous.focus({ preventScroll: true });
    else top?.element()?.focus({ preventScroll: true });
    this.previousFocus = null;
  }

  private nextScale(direction: 1 | -1): number {
    const { min, max, step } = this.scaleConfig();
    return clampScale(this.scale() + direction * step, min, max);
  }

  private handleKeydown(event: KeyboardEvent): void {
    if (!this.canInteract() || event.defaultPrevented || event.isComposing || event.repeat || event.altKey || event.ctrlKey || event.metaKey || handledDialogKeys.has(event)) return;
    const key = event.key || event.code;
    if (key !== 'Escape' && this.isModeless() && !this.interactionElement()?.contains(event.target as Node)) return;
    if (key !== 'Escape' && (event.target as HTMLElement)?.closest?.('input,textarea,select,[contenteditable=""],[contenteditable="true"],[role="textbox"]')) return;
    if (key === 'Escape' && (this.isModeless() || !this.closeOnEscKeydown())) return;
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Escape'].includes(key)) return;
    handledDialogKeys.add(event); event.preventDefault(); event.stopPropagation();
    switch (key) {
      case 'ArrowLeft':
        this.prevImage();
        break;
      case 'ArrowRight':
        this.nextImage();
        break;
      case 'ArrowUp':
        this.zoomIn();
        break;
      case 'ArrowDown':
        this.zoomOut();
        break;
      case 'Escape':
        if (this.closeOnEscKeydown()) {
          this.closeWith('esc', event);
        }
        break;
      default:
        break;
    }
  }

  private bindDocumentEvents(): void {
    this.document.defaultView?.addEventListener('blur', this.blurHandler);
    this.document.addEventListener('touchstart', this.touchStartHandler, { passive: false });
    this.document.addEventListener('touchmove', this.touchMoveHandler, { passive: false });
    this.document.addEventListener('touchend', this.touchEndHandler);
    this.document.addEventListener('touchcancel', this.touchEndHandler);
  }

  private unbindDocumentEvents(): void {
    this.document.defaultView?.removeEventListener('blur', this.blurHandler);
    this.document.removeEventListener('touchstart', this.touchStartHandler);
    this.document.removeEventListener('touchmove', this.touchMoveHandler);
    this.document.removeEventListener('touchend', this.touchEndHandler);
    this.document.removeEventListener('touchcancel', this.touchEndHandler);
    this.pinchDistance = 0;
  }

  /** 双指捏合缩放，与上游一致：距离变大放大、变小缩小。 */
  private handleTouchStart(event: TouchEvent): void {
    if (!this.canInteract() || !this.interactionElement()?.contains(event.target as Node) || event.touches.length !== 2) {
      return;
    }
    event.preventDefault();
    this.dragCleanup?.();
    const [first, second] = Array.from(event.touches);
    this.pinchDistance = Math.hypot(second.pageX - first.pageX, second.pageY - first.pageY);
  }

  private handleTouchMove(event: TouchEvent): void {
    if (!this.canInteract() || !this.interactionElement()?.contains(event.target as Node) || !this.pinchDistance || event.touches.length !== 2) {
      return;
    }
    event.preventDefault();
    const [first, second] = Array.from(event.touches);
    const distance = Math.hypot(second.pageX - first.pageX, second.pageY - first.pageY);
    if (distance > this.pinchDistance) {
      this.zoomIn();
    } else {
      this.zoomOut();
    }
    this.pinchDistance = distance;
  }

  /** 缩放过渡类，用时长兜底 + `transitionend` 两条路径移除。 */
  private enableTransition(): void {
    const box = this.modalBox()?.nativeElement;
    if (!box) {
      return;
    }
    this.clearTransitionTimer();
    // 读一次布局，确保过渡类加在稳定的初始位置上
    box.getBoundingClientRect();
    box.classList.add('t-image-viewer__modal-box--transitioning');
    this.transitionCleanup = () => {
      box.classList.remove('t-image-viewer__modal-box--transitioning');
      box.removeEventListener('transitionend', onEnd);
    };
    const remove = (): void => this.clearTransitionTimer();
    const onEnd = (event: TransitionEvent): void => {
      if (event.propertyName !== 'transform') {
        return;
      }
      remove();
    };
    box.addEventListener('transitionend', onEnd);
    this.transitionTimer = setTimeout(remove, TRANSITION_FALLBACK_MS);
  }

  private isImageExceedsViewport(container: HTMLElement, box: HTMLElement): boolean {
    const containerRect = container.getBoundingClientRect();
    const boxRect = box.getBoundingClientRect();
    return (
      boxRect.left < containerRect.left ||
      boxRect.right > containerRect.right ||
      boxRect.top < containerRect.top ||
      boxRect.bottom > containerRect.bottom
    );
  }

  private previewUrlOf(value: string | File | undefined): string {
    if (!value) {
      return '';
    }
    if (typeof value === 'string') {
      return value;
    }
    return this.fileUrls.get(value) ?? '';
  }

  /** 重建 `File` 图片的 object URL，已移除的图片及时释放。 */
  private syncFileUrls(images: ImageInfo[]): void {
    const needed = new Set<File>();
    for (const image of images) {
      if (isFile(image.mainImage)) {
        needed.add(image.mainImage);
      }
      if (isFile(image.thumbnail)) {
        needed.add(image.thumbnail);
      }
    }

    for (const [file, url] of [...this.fileUrls]) {
      if (!needed.has(file)) {
        URL.revokeObjectURL(url);
        this.fileUrls.delete(file);
      }
    }
    for (const file of needed) {
      if (!this.fileUrls.has(file)) {
        this.fileUrls.set(file, URL.createObjectURL(file));
      }
    }
    this.urlsVersion.update((version) => version + 1);
  }

  private async downloadImage(source: string | File): Promise<void> {
    if (isFile(source)) {
      this.directDownload(URL.createObjectURL(source), source.name || 'image.png');
      return;
    }
    if (!source) {
      return;
    }
    const name = fileNameOf(source);
    if (isSameOrigin(source)) {
      this.directDownload(source, name);
      return;
    }
    await this.canvasDownload(source, name);
  }

  private directDownload(url: string, name: string): void {
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = name;
    anchor.rel = 'noopener';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  }

  /** 跨域地址直接 `download` 会被忽略，上游的做法是画到 canvas 里再导出。 */
  private canvasDownload(url: string, name: string): Promise<void> {
    return new Promise((resolve) => {
      const image = new Image();
      image.crossOrigin = 'anonymous';
      image.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        canvas.getContext('2d')?.drawImage(image, 0, 0);
        canvas.toBlob((blob) => {
          if (blob) {
            this.directDownload(URL.createObjectURL(blob), name);
          }
          resolve();
        });
      };
      image.onerror = () => resolve();
      image.src = url;
    });
  }

  private clearAnimationTimer(): void {
    if (this.animationTimer !== null) {
      clearTimeout(this.animationTimer);
      this.animationTimer = null;
    }
  }

  private clearTransitionTimer(): void {
    if (this.transitionTimer !== null) {
      clearTimeout(this.transitionTimer);
      this.transitionTimer = null;
    }
    this.transitionCleanup?.(); this.transitionCleanup = null;
  }

  private clearTimers(): void {
    this.clearAnimationTimer();
    this.clearTransitionTimer();
  }
}
