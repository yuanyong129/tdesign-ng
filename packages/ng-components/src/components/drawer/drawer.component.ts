import { inject as injectGlobalConfig } from '@angular/core';
import { TConfigService } from '../config-provider/config-provider.service';
import { A11yModule, CdkTrapFocus, FocusTrapFactory } from '@angular/cdk/a11y';
import { Overlay, OverlayContainer } from '@angular/cdk/overlay';
import { DOCUMENT, NgTemplateOutlet } from '@angular/common';
import { createControllableState } from '../../_utils/controllable-state';
import { isTemplateContent } from '../../_utils/content';
import { dialogStack, handledDialogKeys, lockDialogScroll, listenOverlayKeys, type DialogLayer } from '../../_utils/dialog-stack';
import { OverlayAttachment } from '../../_utils/overlay-attachment';
import { DrawerResize } from './drawer-resize';
import { DrawerPush } from './drawer-push';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
  afterRenderEffect,
  TemplateRef,
} from '@angular/core';
import { Directive, contentChild } from '@angular/core';
import { TButtonModule } from '../button/button.module';

/** 标记底部操作区的内容，存在时不再渲染默认按钮。 */
@Directive({ selector: '[tDrawerFooter]', standalone: true })
export class TDrawerFooterSlot {}
import {
  DRAWER_MODES,
  DRAWER_PLACEMENTS,
  DrawerCloseEvent,
  DrawerCloseTrigger,
  DrawerMode,
  DrawerPlacement,
  DrawerContent,
  DrawerActionButton,
  DrawerButtonOptions,
  DrawerAttachNode,
  DrawerSizeDragLimit,
  DrawerSizeDragContext,
} from './drawer.types';

let drawerId = 0;

/**
 * 抽屉。
 *
 * ```html
 * <t-drawer [(visible)]="visible" header="标题" placement="right" body="内容" />
 * ```
 */
@Component({
  selector: 't-drawer',
  standalone: true,
  imports: [A11yModule, TButtonModule, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './drawer.component.html',
})
export class TDrawer {
  protected readonly globalConfig = injectGlobalConfig(TConfigService);
  protected readonly globalLocale = computed(() => this.globalConfig.config());
  private readonly overlay = inject(Overlay);
  private readonly overlayContainer = inject(OverlayContainer);
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly attachment = new OverlayAttachment(this.document, this.host.nativeElement, 'drawer', 1500);
  private readonly resize = new DrawerResize();
  private readonly push = new DrawerPush();
  protected readonly resized = signal<number | null>(null);
  private readonly focusTrapFactory = inject(FocusTrapFactory);
  protected readonly localTarget = signal<HTMLElement | null>(null);
  private readonly attachmentReady = signal(false);
  private readonly stack = dialogStack(this.document);
  private readonly layerKey = {};
  private destroyed = false;
  private actualVisible = false;
  private previousFocus: HTMLElement | null = null;
  private pendingFocus = false;
  private readonly renderTick = signal(0);
  protected readonly titleId = `t-drawer-title-${++drawerId}`;

  /** @zh 受控显隐，未设置时由实例方法管理，初始关闭 @en Controlled visibility; omitted for instance-managed visibility, initially closed @defaultValue undefined */
  readonly visible = input<boolean | undefined, unknown>(undefined, { transform: value => value === undefined ? undefined : booleanAttribute(value) });

  /** @zh 标题文本或模板，false 隐藏标题并保留独立关闭入口 @en Header text/template; false hides the title while keeping the independent close control @defaultValue '' */
  readonly header = input<boolean | DrawerContent>('');

  /** @zh 正文文本或模板，显式内容优先于投影 @en Body text/template, explicit content takes precedence over projection @defaultValue undefined */
  readonly body = input<DrawerContent>();

  /** @zh true 使用投影或默认底部，false 隐藏，文本或模板覆盖投影 @en True uses projected/default footer; false hides it; text/template overrides projection @defaultValue true */
  readonly footer = input<boolean | DrawerContent>(true);

  /** @zh 关闭入口，支持默认图标、隐藏、文本或模板 @en Close control: default icon, hidden, text or template @defaultValue true */
  readonly closeBtn = input<boolean | DrawerContent>(true);

  /** @zh 确认文本、按钮配置或完整替换模板，null 隐藏 @en Confirm text/options/replacement template; null hides it @defaultValue '确定' */
  readonly confirmBtn = input<DrawerActionButton | undefined>(undefined);

  /** @zh 取消文本、按钮配置或完整替换模板，null 隐藏 @en Cancel text/options/replacement template; null hides it @defaultValue '取消' */
  readonly cancelBtn = input<DrawerActionButton | undefined>(undefined);

  /** @zh 是否允许按 Esc 关闭 @en Whether the drawer closes on Escape @defaultValue true */
  readonly closeOnEscKeydown = input(true, { transform: booleanAttribute });

  /** @zh 是否允许点击遮罩关闭 @en Whether the drawer closes on overlay click @defaultValue true */
  readonly closeOnOverlayClick = input(true, { transform: booleanAttribute });

  /** @zh 是否显示遮罩 @en Whether to show the overlay mask @defaultValue true */
  readonly showOverlay = input(true, { transform: booleanAttribute });

  /** @zh 出现方向 @en The placement of the drawer @defaultValue 'right' @values left, right, top, bottom */
  readonly placement = input<DrawerPlacement>('right');

  /** @zh 抽屉尺寸，左右方向为宽度、上下方向为高度 @en Drawer size, width for left/right and height for top/bottom @defaultValue '27.5%' */
  readonly size = input<string>('27.5%');

  /** @zh 允许拖动边缘调整尺寸，支持像素 min/max，默认限制为 8px 至可视区域 @en Resize from the edge with optional pixel min/max limits @defaultValue false */
  readonly sizeDraggable = input<boolean | DrawerSizeDragLimit>(false);

  /** @zh 拖动过程中持续输出像素尺寸；键盘调整亦通知 @en Emits pixel size continuously while resizing, including keyboard adjustments */
  readonly sizeDragEnd = output<DrawerSizeDragContext>();

  /** @zh overlay 覆盖显示，push 按面板尺寸推移挂载目标或原位父节点 @en Overlay covers content; push shifts the attachment target or original parent by panel size @defaultValue 'overlay' @values overlay, push */
  readonly mode = input<DrawerMode>('overlay');

  /** @zh 挂载节点、选择器或函数，未设置或无效时保留原位 @en Attachment element, selector or resolver; omitted/invalid targets keep the original location @defaultValue undefined */
  readonly attach = input<DrawerAttachNode>(undefined);

  /** @zh 在有效非 body 挂载区域内显示，不锁整页滚动 @en Display within a valid non-body attachment without locking page scroll @defaultValue false */
  readonly showInAttachedElement = input(false, { transform: booleanAttribute });

  /** @zh 关闭时是否销毁内容 @en Whether to destroy the content on close @defaultValue false */
  readonly destroyOnClose = input(false, { transform: booleanAttribute });

  /** @zh 是否懒渲染，首次打开前不创建 DOM @en Whether to render lazily until first open @defaultValue false */
  readonly lazy = input(false, { transform: booleanAttribute });

  /** @zh 是否禁止背景滚动 @en Whether to prevent scrolling the page behind @defaultValue true */
  readonly preventScrollThrough = input(true, { transform: booleanAttribute });

  /** @zh 层级 @en The z-index of the drawer @defaultValue undefined */
  readonly zIndex = input<number | undefined>();

  /** @zh 抽屉元素的附加类名 @en Extra class names of the drawer element @defaultValue null */
  readonly drawerClassName = input<string | string[] | Record<string, boolean> | null>(null);

  /** @zh 显示状态变化，用于双向绑定 @en Visible change event, used for two-way binding */
  readonly visibleChange = output<boolean>();

  /** @zh 关闭事件，携带关闭来源 @en Close event with the trigger source */
  readonly close = output<DrawerCloseEvent>();

  /** @zh 点击确认 @en Confirm event */
  readonly confirm = output<MouseEvent>();

  /** @zh 点击取消 @en Cancel event */
  readonly cancel = output<MouseEvent>();

  /** @zh 点击遮罩 @en Overlay click event */
  readonly overlayClick = output<MouseEvent>();
  /** @zh 关闭入口激活 @en Close control activated */
  readonly closeBtnClick = output<MouseEvent | KeyboardEvent>();
  /** @zh 启用 Esc 关闭时顶层抽屉收到 Escape @en Top drawer receives Escape while Escape closing is enabled */
  readonly escKeydown = output<KeyboardEvent>();
  /** @zh 实际打开前通知，非拦截器 @en Notification before actual opening, not a guard */
  readonly beforeOpen = output<void>();
  /** @zh 实际关闭前通知，非拦截器 @en Notification before actual closing, not a guard */
  readonly beforeClose = output<void>();

  private readonly state = createControllableState(this.visible, () => false);
  protected readonly innerVisible = this.state.current;
  private readonly hasOpened = signal(false);
  private readonly ctx = viewChild<ElementRef<HTMLElement>>('ctx');
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  private readonly focusTrap = viewChild(CdkTrapFocus);

  private readonly footerSlot = contentChild(TDrawerFooterSlot);

  protected readonly placements = DRAWER_PLACEMENTS;
  protected readonly modes = DRAWER_MODES;

  protected readonly showHeader = computed(() => this.header() !== false || this.closeBtn());
  protected readonly isTemplateContent = isTemplateContent;
  protected readonly topLayer = computed(() => {
    const global = this.stack().filter(item => !item.scope);
    const layers = global.length ? global : this.stack().filter(item => !!this.localTarget() && item.scope === this.localTarget());
    return layers.reduce<DialogLayer | null>((top, item) => !top || item.zIndex >= top.zIndex ? item : top, null);
  });
  protected readonly isTop = computed(() => this.topLayer()?.key === this.layerKey);
  protected readonly trapFocus = computed(() => this.innerVisible() && this.isTop());

  protected readonly headerText = computed(() => typeof this.header() === 'boolean' ? undefined : this.header() as DrawerContent);
  protected readonly customClose = computed(() => typeof this.closeBtn() === 'boolean' ? undefined : this.closeBtn() as DrawerContent);
  protected readonly customFooter = computed(() => typeof this.footer() === 'boolean' ? undefined : this.footer() as DrawerContent);
  protected readonly hasFooter = computed(() => !!this.footer());
  protected readonly resolvedConfirmBtn = computed(() => this.confirmBtn() === undefined ? this.globalLocale().drawer?.confirm : this.confirmBtn());
  protected readonly resolvedCancelBtn = computed(() => this.cancelBtn() === undefined ? this.globalLocale().drawer?.cancel : this.cancelBtn());

  protected readonly confirmOptions = computed(() => this.buttonOptions(this.resolvedConfirmBtn()));
  protected readonly cancelOptions = computed(() => this.buttonOptions(this.resolvedCancelBtn()));
  protected readonly confirmTemplate = computed(() => isTemplateContent(this.resolvedConfirmBtn()) ? this.resolvedConfirmBtn() as TemplateRef<unknown> : null);
  protected readonly cancelTemplate = computed(() => isTemplateContent(this.resolvedCancelBtn()) ? this.resolvedCancelBtn() as TemplateRef<unknown> : null);
  protected readonly templateContext = {
    confirm: (event: MouseEvent) => this.handleConfirm(event),
    cancel: (event: MouseEvent) => this.handleCancel(event),
    close: (event: MouseEvent | KeyboardEvent) => this.handleCloseBtn(event),
  };

  /** 有自定义底部内容时，不再渲染默认的取消/确定按钮。 */
  protected readonly showDefaultButtons = computed(() => this.footer() === true && !this.footerSlot());

  protected readonly showCancel = computed(() => this.resolvedCancelBtn() !== null);

  protected readonly showConfirm = computed(() => this.resolvedConfirmBtn() !== null);

  protected readonly cancelText = computed(() => typeof this.resolvedCancelBtn() === 'string' ? this.resolvedCancelBtn() as string : this.cancelOptions().content ?? '取消');

  protected readonly confirmText = computed(() => typeof this.resolvedConfirmBtn() === 'string' ? this.resolvedConfirmBtn() as string : this.confirmOptions().content ?? '确定');

  protected readonly shouldRender = computed(() => (!this.lazy() || this.hasOpened() || this.innerVisible()) && (!this.destroyOnClose() || this.innerVisible()));

  protected readonly showMask = computed(() => this.showOverlay());

  protected readonly drawerClasses = computed(() =>
    [
      't-drawer',
      `t-drawer--${this.placement()}`,
      this.mode() === 'push' ? 't-drawer--push' : '',
      this.localTarget() ? 't-drawer--attach' : '',
      this.innerVisible() ? 't-drawer--open' : '',
      this.showMask() ? '' : 't-drawer--without-mask',
    ]
      .filter(Boolean)
      .join(' '),
  );

  /** 1.21.1 起 drawerClassName 作用于内部内容包装节点，与 Dialog 等一致。 */
  protected readonly wrapperClasses = computed(() =>
    [
      't-drawer__content-wrapper',
      `t-drawer__content-wrapper--${this.placement()}`,
      ...this.classList(this.drawerClassName()),
    ]
      .filter(Boolean)
      .join(' '),
  );

  /** 左右方向设宽度，上下方向设高度，另一方向撑满。 */
  protected readonly wrapperStyle = computed(() => {
    const raw = this.size();
    const named: Record<string, string> = { small: '300px', medium: '500px', large: '760px' };
    const size = this.resized() !== null ? `${this.resized()}px` : (named[raw] ?? (raw.trim() && Number.isFinite(Number(raw)) ? `${raw}px` : raw));
    const horizontal = this.placement() === 'left' || this.placement() === 'right';
    return horizontal ? { width: size, height: '100%' } : { height: size, width: '100%' };
  });

  constructor() {
    effect(() => {
      this.size(); this.placement();
      untracked(() => { this.resize.cancel(); this.resized.set(null); });
    });
    effect(() => {
      this.sizeDraggable(); this.innerVisible(); this.isTop(); (this.attach() !== undefined ? this.attach() : this.globalConfig.attach('drawer')); this.showInAttachedElement(); this.mode(); this.panel();
      untracked(() => this.resize.cancel());
    });
    effect(() => {
      const visible = this.innerVisible();
      untracked(() => this.transition(visible));
    });
    effect(() => {
      (this.attach() !== undefined ? this.attach() : this.globalConfig.attach('drawer')); this.mode(); this.showInAttachedElement(); this.innerVisible(); this.ctx();
      untracked(() => this.attachmentReady.set(false));
    });
    effect(() => {
      const visible = this.innerVisible(), zIndex = this.zIndex(), scope = this.localTarget(), ready = this.attachmentReady();
      if (visible && !ready) return;
      untracked(() => {
        const records = this.stack().filter(item => item.key !== this.layerKey);
        const previous = this.stack().findIndex(item => item.key === this.layerKey);
        if (visible) records.splice(previous < 0 ? records.length : previous, 0, {
          key: this.layerKey, zIndex: Number.isFinite(zIndex) ? zIndex! : 1500,
          scope,
          element: () => this.ctx()?.nativeElement ?? null,
        });
        this.stack.set(records);
      });
    });
    effect(cleanup => {
      if (!this.innerVisible() || !this.attachmentReady() || this.localTarget() || !this.preventScrollThrough()) return;
      // Drawer 不创建 OverlayRef；先访问一次 OverlayContainer，让 CDK 注入
      // `.cdk-global-scrollblock` 的结构样式，否则 BlockScrollStrategy 只加类名不生效。
      this.overlayContainer.getContainerElement();
      const release = untracked(() => lockDialogScroll(this.document, () => this.overlay.scrollStrategies.block()));
      cleanup(release);
    });
    effect(cleanup => {
      if (!this.innerVisible()) return;
      cleanup(listenOverlayKeys(this.document, event => this.handleKeydown(event)));
    });
    afterRenderEffect(() => {
      if (this.innerVisible() && this.globalConfig.animationEnabled('fade')) this.ctx()?.nativeElement.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 150 });
    });

    afterRenderEffect(() => {
      (this.attach() !== undefined ? this.attach() : this.globalConfig.attach('drawer')); this.mode(); this.showInAttachedElement(); this.innerVisible(); this.ctx(); this.zIndex();
      untracked(() => this.syncAttachment());
    });
    afterRenderEffect(() => {
      this.mode(); this.innerVisible(); this.panel(); this.placement(); this.wrapperStyle(); this.attachmentReady();
      untracked(() => this.syncPush());
    });
    afterRenderEffect(() => {
      this.renderTick();
      const element = this.ctx()?.nativeElement, visible = this.innerVisible(), top = this.isTop();
      const ready = this.attachmentReady(), local = this.localTarget();
      untracked(() => {
        if (this.destroyed || visible !== this.actualVisible || !this.pendingFocus) return;
        if (visible && (!ready || !element)) return;
        if (visible && (!this.stack().some(item => item.key === this.layerKey && item.scope === local)
          || element!.classList.contains('t-drawer--attach') !== !!local)) {
          this.renderTick.update(value => value + 1); return;
        }
        this.pendingFocus = false;
        if (visible && top && element && !element.contains(this.document.activeElement)) element.focus({ preventScroll: true });
        else if (!visible) this.restoreFocus();
      });
    });
    this.destroyRef.onDestroy(() => {
      this.destroyed = true; this.pendingFocus = false;
      this.resize.cancel();
      this.push.dispose();
      this.stack.update(items => items.filter(item => item.key !== this.layerKey));
      this.restoreFocus();
      this.attachment.dispose();
    });
  }

  /** 打开抽屉。 */
  show(): void {
    this.propose(true);
  }

  /** 关闭抽屉。 */
  hide(): void {
    this.propose(false);
  }

  /** 根据当前状态切换。 */
  toggle(): void {
    this.propose(!this.innerVisible());
  }

  /** Re-resolve an unchanged selector/resolver after external replacement or removal. */
  update(): void { if (!this.destroyed) { this.resize.cancel(); this.syncAttachment(); } }

  private syncAttachment(): void {
    const element = this.ctx()?.nativeElement, previousParent = element?.parentNode;
    this.localTarget.set(this.attachment.mount(element, (this.attach() !== undefined ? this.attach() : this.globalConfig.attach('drawer')), this.showInAttachedElement(), this.innerVisible(), false, this.zIndex()));
    this.attachmentReady.set(true);
    const trap = this.focusTrap();
    if (element && previousParent !== element.parentNode && trap) {
      this.resize.cancel();
      const enabled = trap.enabled;
      trap.focusTrap.destroy(); trap.focusTrap = this.focusTrapFactory.create(element); trap.enabled = enabled;
    }
    this.syncPush();
  }

  private syncPush(): void {
    if (this.destroyed || !this.innerVisible() || this.mode() !== 'push') { this.push.dispose(); return; }
    this.push.sync(this.attachment.targetElement ?? this.host.nativeElement.parentElement, this.panel()?.nativeElement, this.placement());
  }

  protected handleResize(event: PointerEvent): void {
    const frame = this.ctx()?.nativeElement, panel = this.panel()?.nativeElement;
    if (!this.canInteract() || !frame || !panel) return;
    this.resize.start(event, frame, panel, this.placement(), this.sizeDraggable(), size => this.resized.set(size), context => this.applyResize(context));
  }

  protected resizeMetrics(): DrawerSizeDragLimit & { size: number } {
    const frame = this.ctx()?.nativeElement, panel = this.panel()?.nativeElement;
    const horizontal = this.placement() === 'left' || this.placement() === 'right';
    return {
      ...(frame ? this.resize.bounds(frame, this.placement(), this.sizeDraggable()) : { min: 0, max: 0 }),
      size: this.resized() ?? (panel ? horizontal ? panel.offsetWidth : panel.offsetHeight : 0),
    };
  }

  protected handleResizeKey(event: KeyboardEvent): void {
    if (!this.canInteract() || !this.sizeDraggable() || event.isComposing) return;
    const frame = this.ctx()?.nativeElement, panel = this.panel()?.nativeElement;
    if (!frame || !panel) return;
    const horizontal = this.placement() === 'left' || this.placement() === 'right';
    const negative = horizontal ? 'ArrowLeft' : 'ArrowUp', positive = horizontal ? 'ArrowRight' : 'ArrowDown';
    if (![negative, positive, 'Home', 'End'].includes(event.key)) return;
    event.preventDefault(); event.stopPropagation(); this.resize.cancel();
    const { min, max } = this.resize.bounds(frame, this.placement(), this.sizeDraggable());
    const size = horizontal ? panel.offsetWidth : panel.offsetHeight;
    const direction = this.placement() === 'right' || this.placement() === 'bottom' ? -1 : 1;
    const next = event.key === 'Home' ? min : event.key === 'End' ? max : size + (event.key === positive ? 1 : -1) * direction * (event.shiftKey ? 10 : 1);
    this.applyResize({ e: event, size: Math.min(max, Math.max(min, next)) });
  }

  private applyResize(context: DrawerSizeDragContext): void {
    if (!this.canInteract() || !this.sizeDraggable()) { this.resize.cancel(); return; }
    this.resized.set(context.size);
    this.sizeDragEnd.emit(context);
  }

  protected handleMaskClick(event: MouseEvent): void {
    if (!this.canInteract() || !this.showMask()) return;
    this.overlayClick.emit(event);
    if (this.destroyed || !this.closeOnOverlayClick()) return;
    this.requestClose('overlay', event);
  }

  protected handleCloseBtn(event: MouseEvent | KeyboardEvent): void {
    if (!this.canInteract()) return;
    if (event instanceof KeyboardEvent && (event.target !== event.currentTarget || event.repeat || event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault(); event.stopPropagation();
    this.closeBtnClick.emit(event);
    if (this.destroyed) return;
    this.requestClose('close-btn', event);
  }

  protected handleCancel(event: MouseEvent): void {
    if (!this.canInteract() || this.cancelBtn() === null || this.cancelOptions().disabled || this.cancelOptions().loading) return;
    const onClick = this.cancelOptions().onClick;
    if (onClick) { onClick({ e: event }); return; }
    this.cancel.emit(event);
    if (!this.destroyed) this.requestClose('cancel', event);
  }

  protected handleConfirm(event: MouseEvent): void {
    if (!this.canInteract() || this.confirmBtn() === null || this.confirmOptions().disabled || this.confirmOptions().loading) return;
    const onClick = this.confirmOptions().onClick;
    if (onClick) { onClick({ e: event }); return; }
    this.confirm.emit(event);
  }

  protected handleKeydown(event: KeyboardEvent): void {
    if (this.localTarget() && (event.target as HTMLElement).closest?.('.t-drawer,.t-dialog__ctx') !== this.ctx()?.nativeElement) return;
    if (!this.canInteract() || !this.closeOnEscKeydown() || event.defaultPrevented || event.isComposing || event.repeat
      || handledDialogKeys.has(event) || event.key !== 'Escape' && event.code !== 'Escape') return;
    handledDialogKeys.add(event);
    this.escKeydown.emit(event);
    if (this.destroyed) return;
    event.preventDefault(); event.stopPropagation(); this.requestClose('esc', event);
  }

  private requestClose(trigger: DrawerCloseTrigger, event?: MouseEvent | KeyboardEvent): void {
    if (this.destroyed) return;
    this.close.emit({ trigger, event });
    if (!this.destroyed) this.propose(false);
  }

  private canInteract(): boolean { return !this.destroyed && this.innerVisible() && this.attachmentReady() && this.isTop(); }

  private propose(visible: boolean): void {
    if (this.destroyed || visible === this.innerVisible()) return;
    this.state.set(visible); this.visibleChange.emit(visible);
  }

  private transition(visible: boolean): void {
    if (this.destroyed || visible === this.actualVisible) return;
    this.actualVisible = visible; this.pendingFocus = true;
    this.renderTick.update(value => value + 1);
    if (visible) {
      this.previousFocus = this.document.activeElement as HTMLElement | null;
      this.hasOpened.set(true); this.beforeOpen.emit();
    } else this.beforeClose.emit();
  }

  private restoreFocus(): void {
    const element = this.ctx()?.nativeElement, active = this.document.activeElement;
    if (active !== this.document.body && active !== this.document.documentElement && (!element || !element.contains(active))) return;
    const available = this.stack().filter(item => item.key !== this.layerKey);
    const global = available.filter(item => !item.scope);
    const layers = global.length ? global : available.filter(item => !!this.localTarget() && item.scope === this.localTarget());
    const top = layers
      .reduce<DialogLayer | null>((current, item) => !current || item.zIndex >= current.zIndex ? item : current, null);
    const previous = this.previousFocus;
    if (previous?.isConnected && previous.getClientRects().length && !previous.hasAttribute('disabled') && (!top || top.element()?.contains(previous))) previous.focus({ preventScroll: true });
    else top?.element()?.focus({ preventScroll: true });
    this.previousFocus = null;
  }

  private classList(value: string | string[] | Record<string, boolean> | null): string[] {
    if (!value) return [];
    if (typeof value === 'string') return value.split(/\s+/).filter(Boolean);
    if (Array.isArray(value)) return value.filter(Boolean);
    return Object.keys(value).filter((key) => value[key]);
  }

  private buttonOptions(value: DrawerActionButton): DrawerButtonOptions {
    return value && typeof value === 'object' && !isTemplateContent(value) ? value : {};
  }
}
