import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  numberAttribute,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import {
  calcBarMetrics,
  keydownScrollDelta,
  normalizeContainerStyle,
  normalizeScrollToTarget,
  sameBarState,
  scrollEdgeTarget,
  wheelDistance,
} from './scrollbar-utils';
import type {
  PositionEdge,
  PositionValues,
  ScrollToFn,
  ScrollToTarget,
  ScrollbarAxis,
  ScrollbarBarState,
  ScrollbarContainer,
  ScrollbarVisibility,
  ScrollbarScrollEvent,
  ScrollbarStep,
} from './scrollbar.types';

/**
 * 滚动条：包裹任意内容，隐藏原生滚动条并绘制可拖拽的滑块（官方 1.21.0 新增组件，基线 1.21.1）。
 *
 * 结构与行为按上游 `es/scrollbar/scrollbar.mjs`：根 `.t-scrollbar` > `.t-scrollbar__wrap`（原生滚动、滚轮 / 键盘按
 * `step` 步进）> `.t-scrollbar__view` > `<ng-content>`；滑块按 `min(clientSize, max(thumbMinSize, clientSize² / scrollSize))`
 * 计算尺寸并按滚动比例位移。
 */
@Component({
  selector: 't-scrollbar',
  standalone: true,
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './scrollbar.component.html',
})
export class TScrollbar {
  /**
   * @zh 是否在悬停轨道 / 拖拽时把轨道从 8px 加宽到 12px
   * @en Whether the track expands from 8px to 12px while hovered or dragging
   * @defaultValue true
   */
  readonly autoExpand = input(true, { transform: booleanAttribute });

  /**
   * @zh 只给 container.maxHeight / maxWidth 时，根节点 height 是否取 auto（false 时取 maxHeight 值）
   * @en When only container.maxHeight / maxWidth is set, whether the root height falls back to auto (otherwise maxHeight)
   * @defaultValue true
   */
  readonly autoresize = input(true, { transform: booleanAttribute });

  /**
   * @zh 容器尺寸：height / maxHeight / width / maxWidth，数字按 px 处理
   * @en Container size: height / maxHeight / width / maxWidth; numbers are treated as px
   * @defaultValue undefined
   */
  readonly container = input<ScrollbarContainer | undefined>(undefined);

  /**
   * @zh 禁用滚动：根节点加 `t-scrollbar--disabled`（vendor 让 wrap overflow hidden），不渲染滑块、不响应拖拽 / 滚轮 / 键盘
   * @en Disable scrolling: the root gets `t-scrollbar--disabled` (wrap overflow hidden), no bars are rendered and
   * drag / wheel / keyboard are ignored
   * @defaultValue false
   */
  readonly disabled = input(false, { transform: booleanAttribute });

  /**
   * @zh 键盘 / 滚轮步进（px）：传了对应轴数值时该轴的滚轮与方向键按 step 步进，Ctrl + 滚轮不拦截
   * @en Keyboard / wheel step in px: when the axis value is a number, wheel and arrow keys step by it; Ctrl + wheel is not intercepted
   * @defaultValue undefined
   */
  readonly step = input<ScrollbarStep | undefined>(undefined);

  /**
   * @zh 滚动容器（`.t-scrollbar__wrap`）的 tabindex；传入后可用方向键按 step 滚动。
   * 未传时：当前有溢出且未禁用会自动回退为 `0`（本库 a11y 约定：可滚动区域必须可聚焦；上游默认不设），无溢出时不加。
   * @en tabindex of the scroll wrap; arrow keys scroll by step once provided. When omitted, it falls back to `0`
   * while the content overflows and is not disabled (this library's a11y rule for scrollable regions; upstream
   * does not set one by default), and is omitted when there is no overflow.
   * @defaultValue undefined
   */
  readonly tabindex = input<string | number | undefined>(undefined);

  /**
   * @zh 滑块最小尺寸（px）：内容再长滑块也不会小于该值（不超过可视区尺寸）
   * @en Minimum thumb size in px; the thumb never gets smaller than this (capped by the client size)
   * @defaultValue 20
   */
  readonly thumbMinSize = input(20, { transform: numberAttribute });

  /**
   * @zh 视图层（`.t-scrollbar__view`）附加类名
   * @en Extra class name for the view layer (`.t-scrollbar__view`)
   * @defaultValue ''
   */
  readonly viewClassName = input('');

  /**
   * @zh 滑块可见性：always 常显、hover 悬停或拖拽时显示、hide 隐藏（不渲染滑块）
   * @en Bar visibility: always, hover (shown on hover / dragging), or hide (bars not rendered)
   * @defaultValue 'hover' @values always, hover, hide
   */
  readonly visibility = input<ScrollbarVisibility>('hover');

  /**
   * @zh 滚动容器（`.t-scrollbar__wrap`）附加类名
   * @en Extra class name for the wrap layer (`.t-scrollbar__wrap`)
   * @defaultValue ''
   */
  readonly wrapClassName = input('');

  /** @zh 滚动时发出，载荷为当前 scrollTop / scrollLeft @en Emitted on scroll with the current scrollTop / scrollLeft */
  readonly scroll = output<ScrollbarScrollEvent>();

  private readonly wrapRef = viewChild<ElementRef<HTMLElement>>('wrap');
  private readonly viewRef = viewChild<ElementRef<HTMLElement>>('view');

  protected readonly hovered = signal(false);
  protected readonly dragging = signal<ScrollbarAxis | null>(null);

  protected readonly barState = signal<ScrollbarBarState>({
    verticalVisible: false,
    verticalSize: 0,
    verticalOffset: 0,
    horizontalVisible: false,
    horizontalSize: 0,
    horizontalOffset: 0,
  });

  /** 滑块可见：非禁用、visibility 不是 hide，且 always / 悬停 / 拖拽中。 */
  protected readonly barsVisible = computed(
    () =>
      !this.disabled() &&
      this.visibility() !== 'hide' &&
      (this.visibility() === 'always' || this.hovered() || !!this.dragging()),
  );

  protected readonly rootClasses = computed(() =>
    [
      't-scrollbar',
      this.autoExpand() ? 't-scrollbar--auto-expand' : '',
      this.barsVisible() ? 't-scrollbar--bars-visible' : '',
      this.dragging() ? 't-scrollbar--dragging' : '',
      this.disabled() ? 't-scrollbar--disabled' : '',
    ]
      .filter(Boolean)
      .join(' '),
  );

  protected readonly wrapClasses = computed(() =>
    ['t-scrollbar__wrap', this.wrapClassName()].filter(Boolean).join(' '),
  );

  // a11y fallback：上游默认不设 tabindex，但本库约定可滚动容器必须键盘可聚焦——
  // 未显式传 tabindex、未 disabled 且当前有溢出（垂直或水平）时回退为 0；无溢出时不加，传了就用传入值。
  protected readonly wrapTabindex = computed<string | number | null>(() => {
    const provided = this.tabindex();
    if (provided !== undefined && provided !== null) return provided;
    if (this.disabled()) return null;
    const state = this.barState();
    return state.verticalVisible || state.horizontalVisible ? 0 : null;
  });

  protected readonly viewClasses = computed(() =>
    ['t-scrollbar__view', this.viewClassName()].filter(Boolean).join(' '),
  );

  private readonly containerStyles = computed(() =>
    normalizeContainerStyle(this.container(), this.autoresize()),
  );

  protected readonly rootStyle = computed(() => this.containerStyles().root);

  protected readonly wrapStyle = computed(() => this.containerStyles().wrap);

  private readonly resizeObserver = (() => {
    let observer: ResizeObserver | undefined;
    return {
      setup: (): void => {
        if (typeof ResizeObserver === 'undefined') return;
        const wrap = this.wrapRef()?.nativeElement;
        const view = this.viewRef()?.nativeElement;
        if (!wrap) return;
        observer?.disconnect();
        observer = new ResizeObserver(() => this.update());
        observer.observe(wrap);
        if (view) observer.observe(view);
        this.update();
      },
      disconnect: (): void => {
        observer?.disconnect();
        observer = undefined;
      },
    };
  })();

  private dragStart = 0;
  private dragScrollStart = 0;
  private dragRatio = 1;

  constructor() {
    // 初始化与 thumbMinSize / container / autoresize 变化后重新计算滑块（对应上游 onMounted + watch flush: 'post'）。
    afterRenderEffect(() => {
      this.thumbMinSize();
      const container = this.container();
      container?.height;
      container?.maxHeight;
      container?.width;
      container?.maxWidth;
      this.autoresize();
      untracked(() => this.update());
    });

    afterNextRender(() => this.resizeObserver.setup());

    inject(DestroyRef).onDestroy(() => {
      this.resizeObserver.disconnect();
      this.unbindDrag();
    });
  }

  /** 按当前 wrap 的尺寸与滚动位置重算两个轴向的滑块。 */
  private update(): void {
    const wrap = this.wrapRef()?.nativeElement;
    if (!wrap) return;
    const thumbMinSize = this.thumbMinSize();
    const vertical = calcBarMetrics(wrap.clientHeight, wrap.scrollHeight, wrap.scrollTop, thumbMinSize);
    const horizontal = calcBarMetrics(wrap.clientWidth, wrap.scrollWidth, wrap.scrollLeft, thumbMinSize);
    const next: ScrollbarBarState = {
      verticalVisible: vertical.visible,
      verticalSize: vertical.size,
      verticalOffset: vertical.offset,
      horizontalVisible: horizontal.visible,
      horizontalSize: horizontal.size,
      horizontalOffset: horizontal.offset,
    };
    if (!sameBarState(this.barState(), next)) this.barState.set(next);
  }

  protected showBar(axis: ScrollbarAxis): boolean {
    const state = this.barState();
    const visible = axis === 'vertical' ? state.verticalVisible : state.horizontalVisible;
    return visible && !this.disabled() && this.visibility() !== 'hide';
  }

  protected handleScroll(): void {
    const wrap = this.wrapRef()?.nativeElement;
    if (!wrap) return;
    this.update();
    this.scroll.emit({ scrollTop: wrap.scrollTop, scrollLeft: wrap.scrollLeft });
  }

  private axisMetrics(axis: ScrollbarAxis, wrap: HTMLElement): { clientSize: number; thumbSize: number; thumbOffset: number } {
    const vertical = axis === 'vertical';
    const state = this.barState();
    return {
      clientSize: vertical ? wrap.clientHeight : wrap.clientWidth,
      thumbSize: vertical ? state.verticalSize : state.horizontalSize,
      thumbOffset: vertical ? state.verticalOffset : state.horizontalOffset,
    };
  }

  /** 拖拽 thumb：记录起点与比例，document 上监听 mousemove / mouseup。 */
  protected handleThumbMousedown(event: MouseEvent, axis: ScrollbarAxis): void {
    const wrap = this.wrapRef()?.nativeElement;
    if (this.disabled() || !wrap) return;
    event.preventDefault();
    event.stopPropagation();
    const { clientSize, thumbSize } = this.axisMetrics(axis, wrap);
    const maxScroll = (axis === 'vertical' ? wrap.scrollHeight : wrap.scrollWidth) - clientSize;
    const maxOffset = clientSize - thumbSize;
    this.dragging.set(axis);
    this.dragStart = axis === 'vertical' ? event.clientY : event.clientX;
    this.dragScrollStart = axis === 'vertical' ? wrap.scrollTop : wrap.scrollLeft;
    this.dragRatio = maxOffset > 0 && maxScroll > 0 ? maxScroll / maxOffset : 1;
    document.addEventListener('mousemove', this.handleDragMouseMove);
    document.addEventListener('mouseup', this.unbindDrag);
  }

  private readonly handleDragMouseMove = (event: MouseEvent): void => {
    const axis = this.dragging();
    if (!axis) return;
    const wrap = this.wrapRef()?.nativeElement;
    if (!wrap) return;
    const pointer = axis === 'vertical' ? event.clientY : event.clientX;
    const next = this.dragScrollStart + (pointer - this.dragStart) * this.dragRatio;
    if (axis === 'vertical') wrap.scrollTop = next;
    else wrap.scrollLeft = next;
  };

  private readonly unbindDrag = (): void => {
    this.dragging.set(null);
    if (typeof document === 'undefined') return;
    document.removeEventListener('mousemove', this.handleDragMouseMove);
    document.removeEventListener('mouseup', this.unbindDrag);
  };

  /** 点击轨道（不是 thumb）：向点击位置的相反方向翻一屏（±clientSize）。 */
  protected handleBarMousedown(event: MouseEvent, axis: ScrollbarAxis): void {
    const wrap = this.wrapRef()?.nativeElement;
    if (this.disabled() || !wrap || event.target !== event.currentTarget) return;
    event.preventDefault();
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const { clientSize, thumbOffset } = this.axisMetrics(axis, wrap);
    const pointer = axis === 'vertical' ? event.clientY - rect.top : event.clientX - rect.left;
    const distance = pointer < thumbOffset ? -clientSize : clientSize;
    wrap.scrollBy(axis === 'vertical' ? { top: distance } : { left: distance });
  }

  /** 滚轮：只有传了 step 且对应轴是 number、且该轴有滚动量时才拦截（Ctrl + 滚轮不拦截）。 */
  protected handleWheel(event: WheelEvent): void {
    const wrap = this.wrapRef()?.nativeElement;
    const step = this.step();
    if (this.disabled() || !wrap || !step || event.ctrlKey) return;
    const { x, y } = step;
    if (!((typeof x === 'number' && event.deltaX) || (typeof y === 'number' && event.deltaY))) return;
    const left = wheelDistance(event.deltaX, x, wrap.clientWidth, event.deltaMode);
    const top = wheelDistance(event.deltaY, y, wrap.clientHeight, event.deltaMode);
    event.preventDefault();
    if (left || top) wrap.scrollBy({ left, top });
  }

  /** 方向键：按 step 步进并 preventDefault；焦点来自 wrap 的 tabindex。 */
  protected handleKeydown(event: KeyboardEvent): void {
    const wrap = this.wrapRef()?.nativeElement;
    if (this.disabled() || !wrap || !this.step()) return;
    const delta = keydownScrollDelta(event.key, this.step());
    if (!delta) return;
    event.preventDefault();
    if (delta.left || delta.top) wrap.scrollBy(delta);
  }

  /** 滚动行为：系统偏好减少动效或无 window（SSR）时为 auto，否则 smooth。 */
  private getBehavior(): ScrollBehavior {
    if (typeof window === 'undefined') return 'auto';
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  }

  /**
   * 滚动到指定位置：`scrollTo(x, y)` 或 `scrollTo({ top?, left?, behavior? })`。
   * 行为默认取 `getBehavior()`（尊重 prefers-reduced-motion），对象里显式传 behavior 时以对象为准。
   */
  readonly scrollTo: ScrollToFn = ((x: number | ScrollToTarget, y?: number): void => {
    const wrap = this.wrapRef()?.nativeElement;
    if (!wrap) return;
    const target = normalizeScrollToTarget(x, y);
    wrap.scrollTo({ behavior: this.getBehavior(), ...target });
  }) as ScrollToFn;

  /** 滚动到四边之一；行为取 `getBehavior()`。 */
  readonly scrollToEdge = (position: PositionEdge): void => {
    const wrap = this.wrapRef()?.nativeElement;
    if (!wrap) return;
    wrap.scrollTo({ ...scrollEdgeTarget(position, wrap.scrollWidth, wrap.scrollHeight), behavior: this.getBehavior() });
  };

  /** 当前 8 个数值：滑块偏移两项 + scroll / client 各四项（wrap 不存在时按 0）。 */
  readonly getValues = (): PositionValues => {
    const wrap = this.wrapRef()?.nativeElement;
    const state = this.barState();
    return {
      left: state.horizontalOffset,
      top: state.verticalOffset,
      scrollLeft: wrap?.scrollLeft ?? 0,
      scrollTop: wrap?.scrollTop ?? 0,
      scrollWidth: wrap?.scrollWidth ?? 0,
      scrollHeight: wrap?.scrollHeight ?? 0,
      clientWidth: wrap?.clientWidth ?? 0,
      clientHeight: wrap?.clientHeight ?? 0,
    };
  };
}
