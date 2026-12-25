import { DOCUMENT, NgStyle, NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  TemplateRef,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChildren,
  forwardRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { isTemplateContent } from '../../_utils/content';
import { TSplitPanel } from './split-panel.component';
import {
  fitSplitSizes,
  getDefaultSplitSizes,
  isSplitDividerResizable,
  resizeSplitSizes,
} from './split-utils';
import type { SplitPanelSizing } from './split-utils';
import {
  SPLIT_PARENT,
  type SplitDirection,
  type SplitDraggerIcon,
  type SplitPanelSize,
  type SplitParent,
  type SplitStyle,
} from './split.types';

interface SplitBar {
  index: number;
  position: number;
  value: number;
}

/**
 * @zh 分割面板
 * @en Split
 *
 * 官方 1.21.0 新增组件（基线 1.21.1）。
 */
@Component({
  selector: 't-split',
  standalone: true,
  imports: [NgStyle, NgTemplateOutlet],
  templateUrl: './split.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [{ provide: SPLIT_PARENT, useExisting: forwardRef(() => TSplit) }],
  host: {
    '[class]': 'classes()',
    '[attr.data-dragging]': 'draggingIndex() >= 0 ? "" : null',
  },
})
export class TSplit implements SplitParent {
  /** @zh 排列方向 @en Direction @defaultValue 'horizontal' @values horizontal, vertical */
  readonly direction = input<SplitDirection>('horizontal');

  /** @zh 拖拽条图标，支持字符串或模板 @en Dragger icon, string or template @defaultValue undefined */
  readonly draggerIcon = input<SplitDraggerIcon>(undefined);

  /** @zh 是否延迟更新尺寸：拖拽过程中只移动拖拽条，松开后才更新面板尺寸 @en Whether to defer panel size updates until drag ends @defaultValue false */
  readonly lazy = input(false, { transform: booleanAttribute });

  /** @zh 面板全局最小/最大尺寸（px），面板自身 min/max 优先 @en Global panel min/max size (px); panel-level min/max wins @defaultValue undefined */
  readonly panelSize = input<SplitPanelSize | undefined>(undefined);

  /** @zh 拖拽条附加类名 @en Extra class name for the split bar @defaultValue '' */
  readonly splitClassName = input<string>('');

  /** @zh 拖拽条尺寸（px） @en Split bar size (px) @defaultValue 6 */
  readonly splitSize = input<number>(6);

  /** @zh 拖拽条内联样式 @en Inline style for the split bar @defaultValue undefined */
  readonly splitStyle = input<SplitStyle | undefined>(undefined);

  /** @zh 拖拽开始时触发，载荷为当前尺寸数组 @en Emitted when resizing starts, with the current sizes */
  readonly resizeStart = output<number[]>();

  /** @zh 拖拽过程中触发，载荷为最新尺寸数组 @en Emitted while resizing, with the latest sizes */
  readonly resize = output<number[]>();

  /** @zh 拖拽结束时触发，载荷为最终尺寸数组 @en Emitted when resizing ends, with the final sizes */
  readonly resizeEnd = output<number[]>();

  protected readonly panels = contentChildren(TSplitPanel);
  protected readonly sizes = signal<number[]>([]);
  protected readonly draggingIndex = signal(-1);
  private readonly previewSizes = signal<number[]>([]);
  protected readonly isVertical = computed(() => this.direction() === 'vertical');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  private initialized = false;
  private lastDirection: SplitDirection | null = null;
  private lastSplitSize: number | null = null;
  private lastPanelCount = -1;
  private lastAvailableSize = 0;
  private resizeObserverReady = false;
  private dragStartPoint = 0;
  private dragLastPoint = 0;
  private dragStartSizes: number[] = [];
  private bodyCursor = '';
  private bodyUserSelect = '';
  private hasDragListeners = false;

  /** @zh 根节点类名 @en Root classes */
  protected readonly classes = computed(() => `t-split t-split--${this.direction()}`);

  /** @zh 当前可渲染的分隔条（面板数量大于 1 且尺寸已初始化时） @en Visible dividers */
  protected readonly bars = computed<SplitBar[]>(() => {
    const panels = this.panels();
    const sizes = this.sizes();
    if (panels.length < 2 || sizes.length !== panels.length) return [];
    const bars: SplitBar[] = [];
    let position = 0;
    for (let index = 0; index < panels.length - 1; index++) {
      position += sizes[index] ?? 0;
      bars.push({ index, position, value: Math.round(sizes[index] ?? 0) });
    }
    return bars;
  });

  constructor() {
    afterNextRender(() => {
      this.initializeSizes();
      this.initialized = true;
      this.lastDirection = this.direction();
      this.lastSplitSize = this.splitSize();
      this.lastPanelCount = this.panels().length;

      const view = this.document.defaultView;
      if (!view || typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(() => this.handleContainerResize());
      observer.observe(this.host.nativeElement);
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
    this.destroyRef.onDestroy(() => this.removeDragListeners());
    afterRenderEffect(() => {
      const direction = this.direction();
      const splitSize = this.splitSize();
      const panelCount = this.panels().length;
      if (!this.initialized) return;
      if (
        direction !== this.lastDirection ||
        splitSize !== this.lastSplitSize ||
        panelCount !== this.lastPanelCount
      ) {
        this.lastDirection = direction;
        this.lastSplitSize = splitSize;
        this.lastPanelCount = panelCount;
        this.initializeSizes();
      }
    });
  }

  /** 当前尺寸数组（与上游实例方法 getSizes 一致，返回副本）。 */
  getSizes(): number[] {
    return [...this.sizes()];
  }

  /** 重置为各面板 defaultSize / 等分（与上游 reset 一致）。 */
  reset(): void {
    const panels = this.panelSizing();
    this.sizes.set(
      fitSplitSizes(
        getDefaultSplitSizes(panels),
        panels,
        this.getAvailableSize(),
        this.panelSize(),
      ),
    );
  }

  /** 设置各面板尺寸，支持 px / 百分比 / 'auto'，缺省项按 auto 处理。 */
  setSizes(sizes: (number | string | 'auto')[]): void {
    const panels = this.panelSizing();
    const normalized = panels.map((_, index) => sizes[index] ?? 'auto');
    const available = this.getAvailableSize();
    this.sizes.set(fitSplitSizes(normalized, panels, available, this.panelSize()));
    this.lastAvailableSize = available;
  }

  /** 返回面板当前 flex 值，供 TSplitPanel 宿主绑定。 */
  panelFlex(panel: unknown): string {
    const index = this.panels().indexOf(panel as TSplitPanel);
    const size = index >= 0 ? this.sizes()[index] : undefined;
    return size === undefined ? '1 1 0' : `0 0 ${size}px`;
  }

  protected draggerTemplate(): TemplateRef<unknown> | null {
    const icon = this.draggerIcon();
    return isTemplateContent(icon) ? icon : null;
  }

  protected draggerText(): string {
    const icon = this.draggerIcon();
    return typeof icon === 'string' ? icon : '';
  }

  protected isDividerResizable(index: number): boolean {
    return isSplitDividerResizable(this.panelSizing(), index);
  }

  protected barInnerClasses(index: number): string {
    return [
      't-split__bar-inner',
      this.splitClassName(),
      this.isDividerResizable(index) ? '' : 't-split__bar-inner--disabled',
    ]
      .filter(Boolean)
      .join(' ');
  }

  protected barInnerStyle(): Record<string, string | number> {
    const style: Record<string, string | number> = { ...(this.splitStyle() ?? {}) };
    const size = Math.max(0, this.splitSize());
    if (this.isVertical()) style['height'] = `${size}px`;
    else style['width'] = `${size}px`;
    return style;
  }

  protected barStyle(index: number, position: number): Record<string, string | number> {
    const style: Record<string, string | number> = {
      position: 'absolute',
      zIndex: 1,
      ...(this.isVertical()
        ? { top: `${position}px`, left: '0', width: '100%', height: '0' }
        : { left: `${position}px`, top: '0', width: '0', height: '100%' }),
    };
    if (this.lazy() && this.draggingIndex() === index) {
      const offset = (this.previewSizes()[index] ?? 0) - (this.sizes()[index] ?? 0);
      if (offset) {
        style['transform'] = this.isVertical()
          ? `translateY(${offset}px)`
          : `translateX(${offset}px)`;
      }
    }
    return style;
  }

  protected handleDragStart(index: number, event: MouseEvent | TouchEvent): void {
    if (
      !this.isDividerResizable(index) ||
      this.draggingIndex() >= 0 ||
      ('button' in event && event.button !== 0)
    ) {
      return;
    }
    event.preventDefault();
    this.draggingIndex.set(index);
    this.dragStartPoint = this.getEventPoint(event, this.isVertical());
    this.dragLastPoint = this.dragStartPoint;
    this.dragStartSizes = [...this.sizes()];
    this.previewSizes.set([...this.sizes()]);
    this.resizeStart.emit([...this.sizes()]);

    this.document.addEventListener('mousemove', this.handleDragMove);
    this.document.addEventListener('mouseup', this.handleDragEnd);
    this.document.addEventListener('touchmove', this.handleDragMove, { passive: false });
    this.document.addEventListener('touchend', this.handleDragEnd);
    this.document.addEventListener('touchcancel', this.handleDragEnd);
    this.hasDragListeners = true;
    this.bodyCursor = this.document.body.style.cursor;
    this.bodyUserSelect = this.document.body.style.userSelect;
    this.document.body.style.cursor = this.isVertical() ? 'row-resize' : 'col-resize';
    this.document.body.style.userSelect = 'none';
  }

  protected handleKeydown(index: number, event: KeyboardEvent): void {
    const decreaseKey = this.isVertical() ? 'ArrowUp' : 'ArrowLeft';
    const increaseKey = this.isVertical() ? 'ArrowDown' : 'ArrowRight';
    if (![decreaseKey, increaseKey].includes(event.key) || !this.isDividerResizable(index)) {
      return;
    }
    event.preventDefault();
    const offset = event.key === increaseKey ? 10 : -10;
    const currentSizes = [...this.sizes()];
    this.resizeStart.emit(currentSizes);
    const nextSizes = this.getResizedSizes(index, offset, currentSizes);
    this.sizes.set(nextSizes);
    this.resize.emit([...nextSizes]);
    this.resizeEnd.emit([...nextSizes]);
  }

  private readonly handleDragMove = (event: Event): void => {
    if (this.draggingIndex() < 0) return;
    if (event.cancelable) event.preventDefault();
    this.dragLastPoint = this.getEventPoint(event, this.isVertical());
    const offset = this.dragLastPoint - this.dragStartPoint;
    const nextSizes = this.getResizedSizes(this.draggingIndex(), offset, this.dragStartSizes);
    if (this.lazy()) this.previewSizes.set(nextSizes);
    else this.sizes.set(nextSizes);
    this.resize.emit([...nextSizes]);
  };

  private readonly handleDragEnd = (): void => {
    if (this.draggingIndex() < 0) return;
    const finalSizes = this.lazy() ? this.previewSizes() : this.sizes();
    if (this.lazy()) this.sizes.set([...finalSizes]);
    this.draggingIndex.set(-1);
    this.previewSizes.set([]);
    this.removeDragListeners();
    this.resizeEnd.emit([...finalSizes]);
  };

  private readonly handleContainerResize = (): void => {
    const panels = this.panels();
    const available = this.getAvailableSize();
    if (!panels.length || !available) return;

    if (!this.resizeObserverReady || this.sizes().length !== panels.length || !this.lastAvailableSize) {
      this.resizeObserverReady = true;
      this.initializeSizes();
      return;
    }
    if (Math.abs(available - this.lastAvailableSize) < 0.5) return;

    const ratio = available / this.lastAvailableSize;
    const sizing = this.panelSizing();
    const currentSizes = this.sizes();
    this.sizes.set(
      fitSplitSizes(
        currentSizes.map((size) => size * ratio),
        sizing,
        available,
        this.panelSize(),
      ),
    );
    if (this.draggingIndex() >= 0) {
      if (this.lazy()) {
        this.previewSizes.set(
          fitSplitSizes(
            this.previewSizes().map((size) => size * ratio),
            sizing,
            available,
            this.panelSize(),
          ),
        );
      }
      this.dragStartSizes = [...(this.lazy() ? this.previewSizes() : this.sizes())];
      this.dragStartPoint = this.dragLastPoint;
    }
    this.lastAvailableSize = available;
  };

  private removeDragListeners(): void {
    if (!this.hasDragListeners) return;
    this.document.removeEventListener('mousemove', this.handleDragMove);
    this.document.removeEventListener('mouseup', this.handleDragEnd);
    this.document.removeEventListener('touchmove', this.handleDragMove);
    this.document.removeEventListener('touchend', this.handleDragEnd);
    this.document.removeEventListener('touchcancel', this.handleDragEnd);
    this.document.body.style.cursor = this.bodyCursor;
    this.document.body.style.userSelect = this.bodyUserSelect;
    this.hasDragListeners = false;
  }

  private initializeSizes(): void {
    const panels = this.panelSizing();
    const available = this.getAvailableSize();
    this.sizes.set(
      fitSplitSizes(getDefaultSplitSizes(panels), panels, available, this.panelSize()),
    );
    this.lastAvailableSize = available;
    this.resizeObserverReady = available > 0;
  }

  private panelSizing(): SplitPanelSizing[] {
    return this.panels().map((panel) => ({
      defaultSize: panel.defaultSize(),
      min: panel.min(),
      max: panel.max(),
      resizable: panel.resizable(),
    }));
  }

  private getResizedSizes(index: number, offset: number, sourceSizes: number[]): number[] {
    return resizeSplitSizes(
      sourceSizes,
      index,
      offset,
      this.panelSizing(),
      this.getAvailableSize(),
      this.panelSize(),
    );
  }

  private getEventPoint(event: Event, vertical: boolean): number {
    const touchEvent = event as TouchEvent;
    const point = 'touches' in event
      ? touchEvent.touches[0] ?? touchEvent.changedTouches[0]
      : (event as MouseEvent);
    return vertical ? point?.clientY ?? 0 : point?.clientX ?? 0;
  }

  private getAvailableSize(): number {
    const container = this.host.nativeElement;
    if (!container) return 0;
    const vertical = this.isVertical();
    const clientSize = vertical ? container.clientHeight : container.clientWidth;
    if (clientSize) return clientSize;
    const rect = container.getBoundingClientRect();
    const rectSize = vertical ? rect.height : rect.width;
    const style = this.document.defaultView?.getComputedStyle(container);
    if (!style) return rectSize;
    const insets = vertical
      ? [style.paddingTop, style.paddingBottom, style.borderTopWidth, style.borderBottomWidth]
      : [style.paddingLeft, style.paddingRight, style.borderLeftWidth, style.borderRightWidth];
    const insetSize = insets.reduce((sum, value) => sum + (Number.parseFloat(value) || 0), 0);
    return Math.max(0, rectSize - insetSize);
  }
}
