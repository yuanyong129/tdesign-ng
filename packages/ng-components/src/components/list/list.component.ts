import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { TLoading } from '../loading';
import { TListItemTemplate } from './list-item-template.directive';
import {
  LIST_DEFAULT_BUFFER_SIZE,
  LIST_DEFAULT_ROW_HEIGHT,
  LIST_VIRTUAL_DEFAULT_HEIGHT,
  visibleRange,
} from './list-virtual';
import {
  LIST_LAYOUTS,
  LIST_SIZES,
  ListLayout,
  ListLoadMoreEvent,
  ListScrollEvent,
  ListScrollOptions,
  ListSize,
} from './list.types';

const SIZE_CLASS: Record<ListSize, string> = {
  small: 't-size-s',
  medium: 't-size-m',
  large: 't-size-l',
};

function toCssSize(value: string | number | undefined): string | null {
  if (value === undefined || value === null || value === '') return null;
  return typeof value === 'number' ? `${value}px` : value;
}

/**
 * @zh 列表
 * @en List
 */
@Component({
  selector: 't-list',
  standalone: true,
  imports: [TLoading, NgTemplateOutlet],
  templateUrl: './list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class TList<T = unknown> {
  /** @zh 列表头部内容 @en List header */
  readonly header = input<string | undefined>(undefined);

  /** @zh 列表底部内容 @en List footer */
  readonly footer = input<string | undefined>(undefined);

  /** @zh 操作区排列方式，vertical 时操作区另起一行 @en Action layout @defaultValue 'horizontal' @values horizontal, vertical */
  readonly layout = input<ListLayout>('horizontal');

  /** @zh 列表尺寸 @en List size @defaultValue 'medium' @values small, medium, large */
  readonly size = input<ListSize>('medium');

  /** @zh 是否显示分划线 @en Show split line @defaultValue false */
  readonly split = input(false, { transform: booleanAttribute });

  /** @zh 是否显示斑马纹 @en Show stripe background @defaultValue false */
  readonly stripe = input(false, { transform: booleanAttribute });

  /** @zh 异步加载状态，loading 显示加载图标，load-more 显示「加载更多」 @en Async loading state @values loading, load-more */
  readonly asyncLoading = input<string | undefined>(undefined);

  /**
   * @zh 虚拟滚动配置。`type: 'virtual'` 且传了 `items` 时启用固定行高窗口化；
   * `rowHeight` 默认 46（vendor 列表行高），`bufferSize` 默认 10。
   * 上游的 `lazy` / `threshold` / `fixedRows` 暂未实现。
   * @en Virtual scroll options. Windowed rendering is enabled when `type` is `'virtual'` and
   * `items` is provided; `rowHeight` defaults to 46 (vendor row height) and `bufferSize` to 10.
   * Upstream `lazy` / `threshold` / `fixedRows` are not implemented yet.
   * @defaultValue undefined
   */
  readonly scroll = input<ListScrollOptions | undefined>(undefined);

  /**
   * @zh 数据驱动模式的数据源。传了该输入后，列表按数据渲染，行模板用 `[tListItem]` 提供；
   * 不传时保持原有的 `<t-list-item>` 内容投影模式。
   * @en Data for the data-driven mode. When provided, rows are rendered from data via the
   * `[tListItem]` template; when omitted, the original `<t-list-item>` projection mode is kept.
   * @defaultValue undefined
   */
  readonly items = input<readonly T[] | undefined>(undefined);

  /**
   * @zh 列表滚动容器高度，数字按 px 处理。虚拟滚动未设置 `height` / `maxHeight` 时兜底 300px。
   * @en Height of the scroll container; numbers are treated as px. Virtual scroll falls back to
   * 300px when neither `height` nor `maxHeight` is set.
   * @defaultValue undefined
   */
  readonly height = input<string | number | undefined>(undefined);

  /**
   * @zh 列表滚动容器最大高度，数字按 px 处理。
   * @en Max height of the scroll container; numbers are treated as px.
   * @defaultValue undefined
   */
  readonly maxHeight = input<string | number | undefined>(undefined);

  /** @zh 点击加载更多时触发 @en Emitted when the load-more area is clicked */
  readonly loadMore = output<ListLoadMoreEvent>();

  /** @zh 列表滚动时触发 @en Emitted when the list scrolls */
  readonly scrollChange = output<ListScrollEvent>();

  protected readonly layouts = LIST_LAYOUTS;
  protected readonly sizes = LIST_SIZES;

  /** 数据模式的行模板；未提供时数据项直接按文本渲染。 */
  protected readonly itemTemplate = contentChild(TListItemTemplate);

  private readonly root = viewChild<ElementRef<HTMLElement>>('root');
  private readonly scrollTop = signal(0);
  private readonly viewportHeight = signal(0);
  private readonly destroyRef = inject(DestroyRef);

  /** @zh 是否处于「加载更多」状态 @en Whether the list is in load-more state */
  protected readonly isLoadMore = computed(() => this.asyncLoading() === 'load-more');

  /** @zh 是否处于「加载中」状态 @en Whether the list is loading */
  protected readonly isLoading = computed(() => this.asyncLoading() === 'loading');

  /** @zh 是否启用数据模式 @en Whether the data-driven mode is active */
  protected readonly isDataMode = computed(() => Array.isArray(this.items()));

  /** @zh 是否启用虚拟滚动 @en Whether virtual scrolling is active */
  protected readonly isVirtual = computed(
    () => this.isDataMode() && this.scroll()?.type === 'virtual',
  );

  /** @zh 归一化后的固定行高 @en Normalized fixed row height */
  protected readonly rowHeight = computed(() => {
    const value = this.scroll()?.rowHeight;
    return Number.isFinite(value) && (value as number) > 0
      ? (value as number)
      : LIST_DEFAULT_ROW_HEIGHT;
  });

  /** @zh 归一化后的 buffer 行数 @en Normalized buffer size */
  protected readonly bufferSize = computed(() => {
    const value = this.scroll()?.bufferSize;
    return Number.isFinite(value) ? Math.max(0, Math.floor(value as number)) : LIST_DEFAULT_BUFFER_SIZE;
  });

  /** @zh 虚拟窗口区间 @en Virtual window range */
  protected readonly range = computed(() =>
    visibleRange(
      this.items()?.length ?? 0,
      this.rowHeight(),
      this.scrollTop(),
      this.viewportHeight(),
      this.bufferSize(),
    ),
  );

  /** @zh 当前渲染的数据项 @en Data items rendered in the current window */
  protected readonly visibleItems = computed(() => {
    if (!this.isVirtual()) return this.items() ?? [];
    const range = this.range();
    return (this.items() ?? []).slice(range.start, range.end);
  });

  /** @zh 虚拟列表的 translateY 样式 @en Translate style of the virtual list */
  protected readonly translateStyle = computed(() => `translateY(${this.range().offset}px)`);

  /** @zh 容器高度样式 @en Container height style */
  protected readonly heightStyle = computed(
    () =>
      toCssSize(this.height()) ??
      (this.isVirtual() && !this.maxHeight() ? `${LIST_VIRTUAL_DEFAULT_HEIGHT}px` : null),
  );

  /** @zh 容器最大高度样式 @en Container max-height style */
  protected readonly maxHeightStyle = computed(() => toCssSize(this.maxHeight()));

  /** @zh 列表根节点类名 @en List root classes */
  protected readonly classes = computed(() =>
    [
      't-list',
      SIZE_CLASS[this.size()],
      this.split() ? 't-list--split' : '',
      this.stripe() ? 't-list--stripe' : '',
      this.layout() === 'vertical' ? 't-list--vertical-action' : '',
    ]
      .filter(Boolean)
      .join(' '),
  );

  /** @zh 加载区类名 @en Loading area classes */
  protected readonly loadingClasses = computed(() => {
    const state = this.asyncLoading();
    return state === 'loading' || state === 'load-more' ? `t-list__load t-list__load--${state}` : 't-list__load';
  });

  /** @zh 加载区是否显示自定义文案 @en Whether the loading area shows custom text */
  protected readonly hasCustomLoadingText = computed(() => {
    const state = this.asyncLoading();
    return !!state && state !== 'loading' && state !== 'load-more';
  });

  constructor() {
    afterNextRender(() => {
      const element = this.root()?.nativeElement;
      if (!element) return;
      this.measureViewport(element);
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(() => this.measureViewport(element));
      observer.observe(element);
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  protected handleLoadMore(event: MouseEvent): void {
    const state = this.asyncLoading();
    if (typeof state === 'string' && state !== 'load-more') {
      return;
    }
    this.loadMore.emit({ originalEvent: event });
  }

  protected handleScroll(event: Event): void {
    const element = event.target as HTMLElement;
    if (this.isVirtual()) this.scrollTop.set(element.scrollTop);
    this.scrollChange.emit({
      originalEvent: event,
      scrollTop: element.scrollTop,
      scrollBottom: element.scrollHeight - element.clientHeight - element.scrollTop,
    });
  }

  private measureViewport(element: HTMLElement): void {
    const height = element.clientHeight;
    if (height !== this.viewportHeight()) this.viewportHeight.set(height);
  }
}
