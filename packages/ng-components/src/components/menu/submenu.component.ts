import { InitialRender } from '../../_utils/initial-render';
import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  contentChildren,
  effect,
  forwardRef,
  inject,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { TPopup } from '../popup';
import type { PopupPlacement, PopupVisibleChangeEvent } from '../popup';
import { mergePopupClassNames, mergePopupOptions } from '../popup/popup.types';
import type { PopupOptions } from '../popup/popup.types';
import { createSafeTriangle, getHoverLevel } from './hover-intent';
import { T_MENU, T_MENU_NODE, T_SUBMENU, asTemplate } from './menu.types';
import type { MenuContent, MenuHost, MenuNode, MenuValue, SubmenuHost } from './menu.types';

interface OpenSubmenuBranch {
  close(): void;
  panel(): Element | null;
}

/** 与上游 1.21.1 一致：按父级 ul 记录当前展开的分支，同级只保留一个。 */
const openBranches = new WeakMap<Element, OpenSubmenuBranch>();

/** 本地菜单项 / 子菜单是 Angular 宿主元素而不是 li，这里统一找到最近的可交互节点。 */
function closestMenuNode(target: EventTarget | null): Element | null {
  return target instanceof Element ? target.closest('t-menu-item, t-submenu') : null;
}

/**
 * 子菜单：竖向菜单在内部展开，横向菜单或折叠态用浮层展开。
 * @zh 子菜单 @en Submenu
 */
@Component({
  selector: 't-submenu',
  hostDirectives: [InitialRender],
  standalone: true,
  imports: [NgTemplateOutlet, TPopup],
  templateUrl: './submenu.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    role: 'none',
    '[class]': 'classes()',
    '(mouseenter)': 'handleMouseEnter($event)',
    '(mouseleave)': 'handleMouseLeave($event)',
    '(mousemove)': 'handleMouseMove($event)',
  },
  providers: [
    { provide: T_MENU_NODE, useExisting: forwardRef(() => TSubmenu) },
    { provide: T_SUBMENU, useExisting: forwardRef(() => TSubmenu) },
  ],
})
export class TSubmenu implements MenuNode, SubmenuHost {
  readonly kind = 'submenu' as const;

  /** @zh 子菜单取值，同时是展开状态与选中路径的依据 @en Submenu value @defaultValue undefined */
  readonly value = input<MenuValue | undefined>(undefined);

  /** @zh 子菜单标题 @en Title of the submenu @defaultValue undefined */
  readonly title = input<MenuContent>(undefined);

  /** @zh 子菜单图标 @en Icon of the submenu @defaultValue undefined */
  readonly icon = input<MenuContent>(undefined);

  /** @zh 展开图标，不设置时用内置箭头 @en Expand icon, falls back to the built-in arrow @defaultValue undefined */
  readonly expandIcon = input<MenuContent>(undefined);

  /** @zh 是否禁用 @en Whether the submenu is disabled @defaultValue false */
  readonly disabled = input(false, { transform: booleanAttribute });

  /** @zh 浮层模式的弹层配置，菜单自动定位及显式禁用优先；内联模式不使用 @en Popup options in popup mode; menu placement and explicit disabling take precedence; ignored inline @defaultValue undefined */
  readonly popupProps = input<PopupOptions | undefined>(undefined);

  protected readonly mergedDisabled = computed(() => this.disabled() || (this.popupMode() && !!this.popupProps()?.disabled));
  protected readonly popupOptions = computed(() => mergePopupOptions(
    { trigger: 'hover', delay: [0, 100], showArrow: false }, this.popupProps(),
    { placement: this.popupPlacement(), disabled: this.mergedDisabled() },
  ));

  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly host = inject(T_MENU, { optional: true });
  private readonly parentSubmenu = inject(T_SUBMENU, { optional: true, skipSelf: true });
  private readonly childNodes = contentChildren(T_MENU_NODE);
  private readonly popupVisibleState = signal(false);
  private readonly headerEl = viewChild<ElementRef<HTMLElement>>('header');
  private readonly panelEl = viewChild<ElementRef<HTMLElement>>('panel');
  private readonly spacerEl = viewChild<ElementRef<HTMLElement>>('popupSpacer');
  private readonly safeTriangle = createSafeTriangle(
    this.host ?? this,
    () => this.elementRef.nativeElement,
  );
  private readonly branch: OpenSubmenuBranch = {
    close: () => this.closeBranch(),
    panel: () => this.panelEl()?.nativeElement ?? null,
  };
  private triggerPoint: MouseEvent | undefined;
  private panelPoint: MouseEvent | undefined;
  private pointerOverPanel = false;
  private showTimer: ReturnType<typeof setTimeout> | undefined;
  private hideTimer: ReturnType<typeof setTimeout> | undefined;

  /** 当前子菜单浮层的可见状态；顶层内联子菜单没有可继承的祖先值时是 undefined。 */
  readonly popupVisible = computed<boolean | undefined>(() =>
    this.popupMode() ? this.popupVisibleState() : this.parentSubmenu?.popupVisible(),
  );

  /** 子菜单的触发节点：浮层形态用自身标题，内联形态沿用祖先的触发节点。 */
  readonly popupTrigger = computed<HTMLElement | null>(() =>
    this.popupMode()
      ? this.headerEl()?.nativeElement ?? null
      : this.parentSubmenu?.popupTrigger() ?? null,
  );

  /** 子菜单的直接子节点。 */
  readonly children = computed<readonly MenuNode[]>(() => this.childNodes());

  /** 是否用浮层展开：横向菜单、折叠态、或自身嵌在浮层里。 */
  readonly popupMode = computed(() => {
    if (this.host?.isHead()) return true;
    if (this.host?.effectiveExpandType() === 'popup') return true;
    return this.parentSubmenu?.popupMode() ?? false;
  });

  /** 是否展开：浮层形态看浮层显隐，内联形态看菜单的展开取值。 */
  protected readonly opened = computed(() => {
    if (this.popupMode()) return this.popupVisibleState() && !this.mergedDisabled();
    const value = this.value();
    return value !== undefined && (this.host?.expandedValues() ?? []).includes(value);
  });

  /** 自身或后代是否处于选中路径上。 */
  readonly isActive = computed(() => {
    const active = this.host?.activeValue();
    if (active === undefined) return false;
    if (this.value() === active) return true;
    return this.children().some((node) => node.isActive());
  });

  protected readonly classes = computed(() => {
    const classes = ['t-submenu'];
    if (this.opened()) classes.push('t-is-opened');
    if (this.mergedDisabled()) classes.push('t-is-disabled');
    return classes.join(' ');
  });

  protected readonly headerClasses = computed(() => {
    const classes = ['t-menu__item'];
    if (this.opened()) classes.push('t-is-opened');
    if (this.mergedDisabled()) classes.push('t-is-disabled');
    if (this.isActive()) classes.push('t-is-active');
    return classes.join(' ');
  });

  protected readonly subClasses = computed(() => 't-menu__sub');

  protected readonly popupPlacement = computed<PopupPlacement>(() =>
    this.host?.isHead() ? 'bottom-left' : 'right-top',
  );

  /** 浮层根节点的类名，对应上游 `overlayClassName`。 */
  protected readonly overlayClasses = computed(() => {
    const classes = [`t-menu--${this.host?.theme() ?? 'light'}`];
    if (this.host?.isHead()) classes.push('t-is-head-menu');
    if (this.parentSubmenu) classes.push('t-menu-is-nested');
    return mergePopupClassNames(classes.join(' '), this.popupProps()?.overlayClassName);
  });

  /** 浮层内容类名，对应上游 `overlayInnerClassName`。 */
  protected readonly overlayInnerClasses = computed(() => {
    const classes = ['t-menu__popup', this.host?.isHead() ? 't-is-horizontal' : 't-is-vertical'];
    if (this.opened()) classes.push('t-is-opened');
    return mergePopupClassNames(classes.join(' '), this.popupProps()?.overlayInnerClassName);
  });

  protected readonly spacerClasses = computed(() => {
    const classes = ['t-menu__spacer'];
    if (this.host?.isHead()) {
      classes.push('t-menu__spacer--top');
    } else {
      classes.push('t-menu__spacer--left');
    }
    return classes.join(' ');
  });

  protected readonly panelClasses = computed(() => {
    const classes = ['t-menu__popup-wrapper'];
    if (this.host?.isHead()) classes.push('t-menu__popup-overflow');
    return classes.join(' ');
  });

  /** 生效的展开图标：自身优先，其次取菜单的。 */
  protected readonly effectiveExpandIcon = computed<MenuContent>(
    () => this.expandIcon() ?? this.host?.expandIcon() ?? undefined,
  );

  protected readonly toTemplate = asTemplate;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.closeBranch());

    // 祖先浮层收起时，后代的浮层状态也要一起收起，避免下次打开时残留子级。
    effect(() => {
      const parentVisible = this.parentSubmenu?.popupVisible();
      const mode = this.popupMode();
      untracked(() => {
        if (mode && parentVisible === false) this.closeBranch();
      });
    });

    // 内联 / 浮层形态切换时关闭旧分支（与上游 watch(mode) 对齐）。
    let previousMode = this.popupMode();
    effect(() => {
      const mode = this.popupMode();
      untracked(() => {
        if (mode === previousMode) return;
        previousMode = mode;
        this.closeBranch();
      });
    });
  }

  /** 浮层显隐变化：hover 由本组件的安全三角形逻辑驱动，其余来源（点击 / 外部 / Esc）沿用弹层提案。 */
  protected handlePopupVisible(event: PopupVisibleChangeEvent): void {
    if (event.trigger === 'hover' && this.isHoverTrigger()) return;
    if (event.visible) {
      this.openPopup();
    } else {
      this.closeBranch();
    }
  }

  /** 点击标题：浮层形态切换浮层，内联形态切换菜单的展开取值。 */
  protected toggle(event: Event): void {
    if (this.mergedDisabled()) return;
    event.stopPropagation();
    if (this.popupMode()) {
      if (this.opened()) {
        this.closeBranch();
      } else {
        this.openPopup();
      }
      return;
    }
    this.host?.toggleExpand(this.value());
  }

  /** Enter / 空格 展开收起，方向键进入或退出浮层。 */
  protected handleKeydown(event: KeyboardEvent): void {
    if (this.mergedDisabled()) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.toggle(event);
      return;
    }
    if (!this.popupMode()) return;
    if (event.key === 'ArrowRight' && !this.opened()) {
      event.preventDefault();
      this.openPopup();
    } else if (event.key === 'ArrowLeft' && this.opened()) {
      event.preventDefault();
      this.closeBranch();
    }
  }

  /** 收起浮层，并逐级收起祖先浮层。 */
  closePopup(): void {
    if (!this.popupMode()) return;
    this.closeBranch();
    this.parentSubmenu?.closePopup();
  }

  /** 选中菜单项后延迟收起当前分支，并让祖先也走同一套收起流程。 */
  closeOnSelect(): void {
    if (this.popupMode()) this.scheduleClose();
    this.parentSubmenu?.closeOnSelect();
  }

  /** 指针离开子菜单弹层时，按安全三角形判断是否立刻关闭，否则交给祖先逐级处理。 */
  closeOutside(event?: Event): void {
    const leaving = event?.type === 'mouseleave' || event?.type === 'mouseout';
    const target = leaving ? (event as MouseEvent).relatedTarget : event?.target;
    const spacer = this.spacerEl()?.nativeElement;
    if (spacer?.contains(target as Node | null) || this.elementRef.nativeElement.contains(target as Node | null)) {
      return;
    }
    this.scheduleClose();
    this.parentSubmenu?.closeOutside(event);
  }

  /** 保持当前及祖先弹层展开（取消待执行的关闭定时器）。 */
  keepOpen(): void {
    clearTimeout(this.hideTimer);
    this.hideTimer = undefined;
    this.parentSubmenu?.keepOpen();
  }

  /** 鼠标进入子菜单根节点：按延迟打开浮层，并在同级分支间切换。 */
  protected handleMouseEnter(event: MouseEvent): void {
    if (!this.popupMode() || this.mergedDisabled() || !this.isHoverTrigger()) return;
    if (this.parentSubmenu?.popupVisible() === false) return;

    this.triggerPoint = event;
    if (this.safeTriangle.defer(event, (deferredEvent) => this.handleMouseEnter(deferredEvent))) return;

    this.pointerOverPanel = false;
    this.clearTimers();
    this.keepOpen();
    this.showTimer = setTimeout(() => {
      if (this.parentSubmenu?.popupVisible() === false) return;
      this.openPopup();
    }, 0);
  }

  protected handleMouseMove(event: MouseEvent): void {
    if (!this.popupMode() || !this.isHoverTrigger()) return;
    this.triggerPoint = event;
  }

  /** 鼠标离开触发项：若正在斜向移向子级或父级，则保护当前分支不关闭。 */
  protected handleMouseLeave(event: MouseEvent): void {
    if (!this.popupMode() || !this.isHoverTrigger()) return;
    const next = event.relatedTarget as Node | null;
    if (this.pointerOverPanel || this.spacerEl()?.nativeElement.contains(next)) return;

    if (
      this.opened() &&
      this.safeTriangle.protectOnLeave(
        getHoverLevel(this.elementRef.nativeElement),
        this.triggerNeighbors(),
        this.triggerPoint,
        event,
        (closeEvent) => this.closeOutside(closeEvent),
      )
    ) {
      this.keepOpen();
      return;
    }
    this.scheduleClose();
  }

  /** 鼠标进入弹层：记录当前点并取消可能存在的保护区（已进入子级面板）。 */
  protected handleEnterPopup(event: MouseEvent): void {
    if (!this.isHoverTrigger() || !this.popupVisibleState()) return;
    this.panelPoint = event;
    this.pointerOverPanel = true;
    this.keepOpen();
  }

  protected handlePopupMove(event: MouseEvent): void {
    if (this.isHoverTrigger()) this.panelPoint = event;
  }

  /** 鼠标离开整个弹层：优先用安全三角形判断是否返回父项，否则逐级关闭。 */
  protected handleMouseLeavePopup(event: MouseEvent): void {
    if (!this.isHoverTrigger()) return;
    const next = event.relatedTarget as Node | null;
    const spacer = this.spacerEl()?.nativeElement;
    if (spacer?.contains(next)) return;

    this.pointerOverPanel = false;
    const panel = this.panelEl()?.nativeElement;
    const child = panel ? openBranches.get(panel) : undefined;
    if (child?.panel()?.contains(next)) return;
    if (this.elementRef.nativeElement.contains(next)) return;

    if (
      this.opened() &&
      (this.safeTriangle.protectsChild(spacer, event) ||
        this.safeTriangle.protectOnLeave(
          panel,
          this.panelNeighbors(panel),
          this.panelPoint,
          event,
          (closeEvent) => this.closeOutside(closeEvent),
        ))
    ) {
      this.keepOpen();
      return;
    }
    this.closeOutside(event);
  }

  protected handlePanelEnter(): void {
    if (this.isHoverTrigger()) this.safeTriangle.cancel();
  }

  /** 从弹层里某个菜单项移到同级/祖先时，建立保护区避免误关。 */
  protected handleLeaveLeaf(event: MouseEvent): void {
    if (!this.isHoverTrigger()) return;
    const panel = this.panelEl()?.nativeElement;
    const leaf = closestMenuNode(event.target);
    const next = event.relatedTarget as Node | null;
    if (!panel || !leaf || !panel.contains(next) || getHoverLevel(leaf) !== panel || leaf.contains(next)) return;
    if (!leaf.classList.contains('t-menu__item') || this.safeTriangle.isActive()) return;
    this.safeTriangle.protectOnLeave(
      panel,
      { back: this.headerEl()?.nativeElement ?? null },
      this.panelPoint,
      event,
      (closeEvent) => this.closeOutside(closeEvent),
      leaf,
    );
  }

  private isHoverTrigger(): boolean {
    return (this.popupOptions().trigger ?? 'hover') === 'hover';
  }

  private triggerNeighbors(): { back: Element | null; forward: Element | null } {
    return {
      back: this.parentSubmenu?.popupTrigger() ?? null,
      forward: this.panelEl()?.nativeElement ?? null,
    };
  }

  private panelNeighbors(
    panel: Element | null | undefined,
  ): { back: Element | null; forward: Element | null } {
    return {
      back: this.headerEl()?.nativeElement ?? null,
      forward: panel ? openBranches.get(panel)?.panel() ?? null : null,
    };
  }

  private openPopup(): void {
    const group = getHoverLevel(this.elementRef.nativeElement);
    if (group) {
      const current = openBranches.get(group);
      if (current && current !== this.branch) current.close();
      openBranches.set(group, this.branch);
    }
    this.popupVisibleState.set(true);
  }

  private closeBranch(): void {
    this.pointerOverPanel = false;
    this.clearTimers();
    this.safeTriangle.cancel();
    const group = getHoverLevel(this.elementRef.nativeElement);
    if (group && openBranches.get(group) === this.branch) openBranches.delete(group);
    this.popupVisibleState.set(false);
  }

  private scheduleClose(): void {
    this.clearTimers();
    this.hideTimer = setTimeout(() => this.closeBranch(), 100);
  }

  private clearTimers(): void {
    clearTimeout(this.showTimer);
    clearTimeout(this.hideTimer);
    this.showTimer = undefined;
    this.hideTimer = undefined;
  }
}
