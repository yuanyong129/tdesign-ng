import { inject as injectGlobalConfig } from '@angular/core';
import { TConfigService, formatConfigText } from '../config-provider/config-provider.service';
import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  effect,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';

import { TButton } from '../button/button.component';
import { TCheckbox } from '../checkbox/checkbox.component';
import { TInput } from '../input/input.component';
import type { InputChangeEvent } from '../input/input.types';
import { TPagination } from '../pagination/pagination.component';
import type { PageInfo } from '../pagination/pagination.types';
import { TTree } from '../tree/tree.component';
import type {
  TransferChangeEvent,
  TransferCheckboxProps,
  TransferCheckedChangeEvent,
  TransferDirection,
  TransferFilter,
  TransferItem,
  TransferItemContext,
  TransferKeys,
  TransferListContent,
  TransferListContext,
  TransferListItem,
  TransferListTemplate,
  TransferListType,
  TransferOperationDirection,
  TransferPageChangeEvent,
  TransferPagination,
  TransferScrollEvent,
  TransferSearchEvent,
  TransferSideOption,
  TransferTargetSort,
  TransferTreeProps,
  TransferValue,
} from './transfer.types';

/** 搜索框缺省占位文字，与上游 `globalConfig.placeholder` 一致。 */
const DEFAULT_SEARCH_PLACEHOLDER = '请输入关键词搜索';

/** 空态缺省文字，与上游 `globalConfig.empty` 一致。 */
const DEFAULT_EMPTY = '暂无数据';

/** 分页触发区域：拖拽排序时超过该比例判定为 top / bottom。 */
const DRAG_EDGE_RATIO = 0.3;

/** `boolean` 属性支持裸写，也支持数组按侧配置。 */
function toBooleanOrArray(value: unknown): TransferSideOption<boolean> {
  const toBoolean = (item: unknown): boolean =>
    item !== null && item !== undefined && item !== false && item !== 'false';

  return Array.isArray(value) ? value.map((item) => toBoolean(item)) : toBoolean(value);
}

/**
 * 穿梭框。在两个列表之间移动数据，右侧即 `targetValue` 的镜像。
 *
 * 用法与 TDesign 一致：
 * ```html
 * <t-transfer [data]="data" [(targetValue)]="targetValue" [search]="true" />
 * <t-transfer [data]="data" [keys]="keys" [pagination]="{ pageSize: 5 }" />
 * <t-transfer [data]="treeData" [tree]="{ defaultExpandAll: true }" />
 * <t-transfer [data]="data" [targetDraggable]="true" />
 * ```
 */
@Component({
  selector: 't-transfer',
  standalone: true,
  imports: [NgTemplateOutlet, TButton, TCheckbox, TInput, TPagination, TTree],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { '[class]': 'classes()' },
  templateUrl: './transfer.component.html',
})
export class TTransfer {
  protected readonly globalConfig = injectGlobalConfig(TConfigService);
  /** @zh 数据源 @en Data source @defaultValue [] */
  readonly data = input<TransferItem[]>([]);

  /** @zh 目标列表的值，受控；配合 `targetValueChange` 支持双向绑定 @en Target values, controlled; pair with `targetValueChange` for two-way binding @defaultValue undefined */
  readonly targetValue = input<TransferValue[] | undefined>(undefined);

  /** @zh 目标列表的初始值，非受控 @en Initial target values, uncontrolled @defaultValue [] */
  readonly defaultTargetValue = input<TransferValue[]>([]);

  /** @zh 移到右侧后新值的排序策略 @en Sorting strategy for new values moved to the right @defaultValue 'original' @values original push unshift */
  readonly targetSort = input<TransferTargetSort>('original');

  /** @zh 操作方向限制，`left` 只能左移、`right` 只能右移 @en Allowed move direction; `left`/`right` restrict to one way @defaultValue 'both' @values both left right */
  readonly direction = input<TransferDirection>('both');

  /** @zh 是否禁用，传数组时依次作用于左右列表 @en Whether disabled; an array maps to the left and right lists @defaultValue false */
  readonly disabled = input<TransferSideOption<boolean>, unknown>(false, { transform: toBooleanOrArray });

  /** @zh 两侧合并的勾选值，受控 @en Checked values of both lists, controlled @defaultValue undefined */
  readonly checked = input<TransferValue[] | undefined>(undefined);

  /** @zh 勾选值的初始值，非受控 @en Initial checked values, uncontrolled @defaultValue [] */
  readonly defaultChecked = input<TransferValue[]>([]);

  /** @zh 左侧勾选值，受控；优先于 `checked` @en Checked values of the left list, controlled; takes precedence over `checked` @defaultValue undefined */
  readonly sourceChecked = input<TransferValue[] | undefined>(undefined);

  /** @zh 右侧勾选值，受控；优先于 `checked` @en Checked values of the right list, controlled; takes precedence over `checked` @defaultValue undefined */
  readonly targetChecked = input<TransferValue[] | undefined>(undefined);

  /** @zh 是否开启两侧搜索框，传数组时按侧开启 @en Whether to show the search box; an array maps to the left and right lists @defaultValue false */
  readonly searchEnabled = input<TransferSideOption<boolean>, unknown>(false, {
    alias: 'search',
    transform: toBooleanOrArray,
  });

  /** @zh 自定义搜索过滤函数 @en Custom search filter @defaultValue undefined */
  readonly filter = input<TransferFilter | undefined>(undefined);

  /** @zh 搜索框占位文字，传数组时按侧设置 @en Search placeholder; an array maps to the left and right lists @defaultValue '' */
  readonly searchPlaceholder = input<string | string[] | undefined>(undefined);

  /** @zh 左右列表标题，依次为左侧、右侧 @en List titles, left then right @defaultValue [] */
  readonly title = input<TransferListContent[]>([]);

  /** @zh 左右列表底部内容，依次为左侧、右侧 @en Footer content, left then right @defaultValue [] */
  readonly footer = input<TransferListContent[]>([]);

  /** @zh 左右列表空态内容，依次为左侧、右侧 @en Empty content, left then right @defaultValue [] */
  readonly empty = input<TransferListContent[]>([]);

  /** @zh 中间操作按钮文字，传数组时依次为左移、右移按钮 @en Text of the operation buttons, left then right @defaultValue [] */
  readonly operation = input<string | string[]>([]);

  /** @zh 自定义列表项内容 @en Custom list item content @defaultValue undefined */
  readonly transferItem = input<TemplateRef<TransferItemContext> | undefined>(undefined);

  /** @zh 是否展示列表头部的全选开关，传数组时按侧设置 @en Whether to show the check-all switch; an array maps to the left and right lists @defaultValue true */
  readonly showCheckAll = input<TransferSideOption<boolean>, unknown>(true, { transform: toBooleanOrArray });

  /** @zh 列表高度，数字按 `px` 处理 @en List height; numbers are treated as `px` @defaultValue undefined */
  readonly height = input<string | number | undefined>(undefined);

  /** @zh 是否只允许从左向右单向移动 @en Whether only left-to-right moving is allowed @defaultValue false */
  readonly oneWay = input(false, { transform: booleanAttribute });

  /**
   * @zh 自定义字段名，默认 label / value / children / disabled，写法与 Select / Tree 的 `keys` 一致。
   * `children` 只在 `tree` 模式下参与嵌套渲染。
   * @en Custom field names; defaults to label / value / children / disabled, same shape as
   * Select / Tree `keys`. `children` is only used by `tree` mode.
   * @defaultValue undefined
   */
  readonly keys = input<TransferKeys | undefined>(undefined);

  /**
   * @zh 逐项复选框配置白名单：只支持 `readonly` / `name` / `title`；
   * `checked` / `indeterminate` / `disabled` / `label` 由穿梭框管理。
   * @en Per-item checkbox whitelist: only `readonly` / `name` / `title`; `checked`,
   * `indeterminate`, `disabled` and `label` are managed by Transfer.
   * @defaultValue undefined
   */
  readonly checkboxProps = input<TransferCheckboxProps | undefined>(undefined);

  /**
   * @zh 列表内分页，对象或按侧数组；只有 `pageSize` / `defaultPageSize` 大于 0 时才真正分页。
   * 页码、每页条数、总数与 `size="small"` / `theme="simple"` 由 Transfer 计算并回写。
   * @en In-list pagination, one object or one per side; only active when `pageSize` /
   * `defaultPageSize` is greater than 0. Page, page size, total and `small` / `simple` are
   * derived by Transfer.
   * @defaultValue undefined
   */
  readonly pagination = input<TransferPagination | TransferPagination[] | undefined>(undefined);

  /**
   * @zh 目标列表是否可拖拽排序（原生 HTML5 DnD，只在普通列表模式生效；树形模式忽略）。
   * 拖拽只重排 `targetValue`，不会改变勾选值。
   * @en Whether the target list can be reordered by dragging (native HTML5 DnD; list mode only,
   * ignored in tree mode). Dragging only reorders `targetValue` and does not change checks.
   * @defaultValue false
   */
  readonly targetDraggable = input(false, { transform: booleanAttribute });

  /**
   * @zh 树形穿梭配置。设置后列表改为树形渲染（嵌套数据 + 展开/折叠 + 父子勾选联动），
   * 勾选值取叶子节点值；分页按根节点切页。
   * @en Tree transfer options. Once set, lists render as trees (nested data, expand/collapse,
   * parent-child check linkage); checked values are leaf values; pagination slices root nodes.
   * @defaultValue undefined
   */
  readonly tree = input<TransferTreeProps | undefined>(undefined);

  /** @zh 移动事件，携带移动前后的状态 @en Move event with the states before and after the move */
  readonly change = output<TransferChangeEvent>();

  /** @zh 目标值变化事件，用于双向绑定 @en Target value change event, used for two-way binding */
  readonly targetValueChange = output<TransferValue[]>();

  /** @zh 勾选变化事件 @en Checked change event */
  readonly checkedChange = output<TransferCheckedChangeEvent>();

  /** @zh 左侧勾选变化事件 @en Left checked change event */
  readonly sourceCheckedChange = output<TransferValue[]>();

  /** @zh 右侧勾选变化事件 @en Right checked change event */
  readonly targetCheckedChange = output<TransferValue[]>();

  /** @zh 搜索事件 @en Search event */
  readonly search = output<TransferSearchEvent>();

  /** @zh 列表滚动事件 @en List scroll event */
  readonly scroll = output<TransferScrollEvent>();

  /** @zh 分页变化事件，负载为 `{ current, previous, pageSize, type }` @en Pagination change event with `{ current, previous, pageSize, type }` */
  readonly pageChange = output<TransferPageChangeEvent>();

  private readonly innerTargetValue = signal<TransferValue[] | null>(null);

  private readonly innerChecked = signal<TransferValue[] | null>(null);

  protected readonly queries = signal<Record<TransferListType, string>>({ source: '', target: '' });

  /** 用户改过页码 / 每页条数后的覆盖值，优先于 `pagination` 配置。 */
  private readonly pageState = signal<
    Record<TransferListType, { current?: number; pageSize?: number }>
  >({ source: {}, target: {} });

  /** 树形模式下的展开值；`null` 表示交给 TTree 的默认展开逻辑。 */
  private readonly innerTreeExpanded = signal<TransferValue[] | null>(null);

  private dragSourceValue: TransferValue | null = null;
  private dragOverValue: TransferValue | null = null;
  private dropPositionValue: 'top' | 'bottom' | 'center' | '' = '';

  constructor() {
    // 对齐上游 1.21.1 的 watch(lastPage)：搜索 / 移动 / 改 pageSize 让总页数变小时，
    // 把内部页码永久夹到最后一页，而不是只在渲染时临时夹取。
    effect(() => {
      const sourceLastPage = this.lastPageAt('source');
      const targetLastPage = this.lastPageAt('target');
      untracked(() => {
        const current = this.pageState();
        const next = { ...current };
        let changed = false;
        for (const [type, lastPage] of [
          ['source', sourceLastPage],
          ['target', targetLastPage],
        ] as const) {
          const page = current[type].current;
          if (page !== undefined && page > lastPage) {
            next[type] = { ...current[type], current: lastPage };
            changed = true;
          }
        }
        if (changed) this.pageState.set(next);
      });
    });
  }

  /** 字段名归一化，默认 label / value / children / disabled。 */
  private readonly fieldKeys = computed<Required<TransferKeys>>(() => ({
    label: this.keys()?.label ?? 'label',
    value: this.keys()?.value ?? 'value',
    children: this.keys()?.children ?? 'children',
    disabled: this.keys()?.disabled ?? 'disabled',
  }));

  /** 当前目标值：受控优先，其次内部状态，最后非受控初值。 */
  protected readonly targetValues = computed<TransferValue[]>(() =>
    this.targetValue() ?? this.innerTargetValue() ?? this.defaultTargetValue(),
  );

  /** 当前勾选值，语义同上。 */
  protected readonly checkedValues = computed<TransferValue[]>(() =>
    this.checked() ?? this.innerChecked() ?? this.defaultChecked(),
  );

  protected readonly disabledOptions = computed(() => this.splitSides(this.disabled()));

  protected readonly searchOptions = computed(() => this.splitSides(this.searchEnabled()));

  protected readonly checkAllOptions = computed(() => this.splitSides(this.showCheckAll()));

  protected readonly isTreeMode = computed(() => !!this.tree());

  private readonly paginationOptions = computed(() =>
    this.splitSides<TransferPagination | undefined>(this.pagination()),
  );

  protected readonly classes = computed(() => {
    const classes = ['t-transfer'];
    const search = this.searchOptions();
    if (search.source || search.target) classes.push('t-transfer__search');
    if (this.hasContent(this.footer())) classes.push('t-transfer__footer');
    if (this.showPagination('source') || this.showPagination('target')) {
      classes.push('t-transfer__pagination');
    }
    if (this.isTreeMode()) classes.push('t-transfer--with-tree');
    return classes.join(' ');
  });

  protected readonly listHeight = computed(() => {
    const height = this.height();
    if (height === undefined || height === null || height === '') return null;
    return typeof height === 'number' ? `${height}px` : height;
  });

  /** 左侧列表的渲染项，按 `data` 顺序排除已移到右侧的值。 */
  protected readonly sourceItems = computed<TransferListItem[]>(() => {
    const targetValues = this.targetValues();
    return this.buildItems(this.data()).filter(
      (item) => !targetValues.some((value) => value === item.value),
    );
  });

  /** 右侧列表的渲染项，按 `targetValue` 顺序排列。 */
  protected readonly targetItems = computed<TransferListItem[]>(() => {
    const items = this.buildItems(this.data());
    return this.targetValues()
      .map((value) => items.find((item) => item.value === value))
      .filter((item): item is TransferListItem => item !== undefined);
  });

  protected readonly filteredSourceItems = computed(() =>
    this.matchItems(this.sourceItems(), 'source'),
  );

  protected readonly filteredTargetItems = computed(() =>
    this.matchItems(this.targetItems(), 'target'),
  );

  /** 左侧树（已移除移到右侧的叶子/子树）。 */
  protected readonly sourceTree = computed<TransferItem[]>(() =>
    this.isTreeMode() ? this.pruneTree(this.data(), this.targetValues()) : [],
  );

  /** 右侧树（只保留已移动的叶子及其祖先路径）。 */
  protected readonly targetTree = computed<TransferItem[]>(() =>
    this.isTreeMode() ? this.pickTree(this.data(), this.targetValues()) : [],
  );

  protected readonly filteredSourceTree = computed(() =>
    this.filterTree(this.sourceTree(), this.queries().source),
  );

  protected readonly filteredTargetTree = computed(() =>
    this.filterTree(this.targetTree(), this.queries().target),
  );

  /** 当前页的普通列表项。 */
  protected readonly pagedSourceItems = computed(() =>
    this.slicePage(this.filteredSourceItems(), 'source'),
  );

  protected readonly pagedTargetItems = computed(() =>
    this.slicePage(this.filteredTargetItems(), 'target'),
  );

  /** 当前页的树根节点。 */
  protected readonly pagedSourceTree = computed(() =>
    this.slicePage(this.filteredSourceTree(), 'source'),
  );

  protected readonly pagedTargetTree = computed(() =>
    this.slicePage(this.filteredTargetTree(), 'target'),
  );

  /** 左侧勾选值，按当前列表裁剪；树形模式只保留当前树里的叶子值。 */
  protected readonly sourceCheckedValues = computed(() => {
    const base = this.sourceChecked() ?? this.checkedValues();
    if (this.isTreeMode()) {
      const leaves = new Set(this.leafValues(this.sourceTree()));
      return base.filter((value) => leaves.has(value));
    }
    return base.filter((value) => this.sourceItems().some((item) => item.value === value));
  });

  /** 右侧勾选值，按当前列表裁剪；树形模式只保留当前树里的叶子值。 */
  protected readonly targetCheckedValues = computed(() => {
    const base = this.targetChecked() ?? this.checkedValues();
    if (this.isTreeMode()) {
      const leaves = new Set(this.leafValues(this.targetTree()));
      return base.filter((value) => leaves.has(value));
    }
    return base.filter((value) => this.targetItems().some((item) => item.value === value));
  });

  protected readonly sourceAllChecked = computed(() => {
    const checked = this.sourceCheckedValues();
    if (checked.length === 0) return false;
    if (this.isTreeMode()) {
      const leaves = this.enabledLeafValues(this.sourceTree());
      return leaves.length > 0 && leaves.every((value) => checked.includes(value));
    }
    const items = this.searchOptions().source
      ? this.filteredSourceItems()
      : this.sourceItems();
    return items.length > 0 && items.every((item) => item.disabled || checked.includes(item.value));
  });

  protected readonly targetAllChecked = computed(() => {
    const checked = this.targetCheckedValues();
    if (checked.length === 0) return false;
    if (this.isTreeMode()) {
      const leaves = this.enabledLeafValues(this.targetTree());
      return leaves.length > 0 && leaves.every((value) => checked.includes(value));
    }
    const items = this.searchOptions().target
      ? this.filteredTargetItems()
      : this.targetItems();
    return items.length > 0 && items.every((item) => item.disabled || checked.includes(item.value));
  });

  protected readonly sourceIndeterminate = computed(
    () => !this.sourceAllChecked() && this.sourceCheckedValues().length > 0,
  );

  protected readonly targetIndeterminate = computed(
    () => !this.targetAllChecked() && this.targetCheckedValues().length > 0,
  );

  /** 左移按钮禁用：左侧列表禁用、方向限制、单向模式或右侧未勾选。 */
  protected readonly leftDisabled = computed(
    () =>
      this.disabledOptions().target ||
      this.direction() === 'right' ||
      this.oneWay() ||
      this.targetCheckedValues().length === 0,
  );

  /** 右移按钮禁用：右侧列表禁用、方向限制或左侧未勾选。 */
  protected readonly rightDisabled = computed(
    () =>
      this.disabledOptions().source ||
      this.direction() === 'left' ||
      this.sourceCheckedValues().length === 0,
  );

  /** 树形模式下传给 TTree 的字段名。 */
  protected readonly treeKeys = computed<Required<TransferKeys>>(() => this.fieldKeys());

  protected readonly treeExpandAll = computed(() => this.tree()?.defaultExpandAll === true);

  /** 受控展开值；未配置时返回 undefined，交给 TTree 用默认展开 / expandAll。 */
  protected readonly treeExpandedInput = computed<TransferValue[] | undefined>(() => {
    const configured = this.tree()?.expanded;
    if (configured) return configured;
    return this.innerTreeExpanded() ?? undefined;
  });

  /** `checkboxProps.readonly` 同时作用于树形模式的复选框。 */
  protected readonly treeCheckProps = computed(() =>
    this.checkboxProps()?.readonly
      ? { readonly: true }
      : undefined,
  );

  /** 目标列表拖拽只在普通列表模式生效。 */
  protected readonly targetDragEnabled = computed(
    () => this.targetDraggable() && !this.isTreeMode(),
  );

  protected splitSides<T>(value: TransferSideOption<T>): { source: T; target: T } {
    if (Array.isArray(value)) {
      const source = value[0];
      return { source, target: value[1] ?? source };
    }
    return { source: value, target: value };
  }

  protected hasContent(list: readonly TransferListContent[]): boolean {
    return list.some((value) => (typeof value === 'string' ? value.length > 0 : !!value));
  }

  protected asListTemplate(value: TransferListContent | undefined): TransferListTemplate | null {
    return value instanceof TemplateRef ? value : null;
  }

  protected formatTitle(type: TransferListType): string {
    const total = this.isTreeMode()
      ? this.leafValues(type === 'source' ? this.sourceTree() : this.targetTree()).length
      : type === 'source'
        ? this.sourceItems().length
        : this.targetItems().length;
    return formatConfigText(this.globalConfig.config().transfer?.title, {
      checked:
        type === 'source' ? this.sourceCheckedValues().length : this.targetCheckedValues().length,
      total,
    });
  }

  protected titleText(type: TransferListType): string {
    const value = this.sideContent(this.title(), type);
    return typeof value === 'string' ? value : '';
  }

  protected titleTemplate(type: TransferListType): TransferListTemplate | null {
    return this.asListTemplate(this.sideContent(this.title(), type));
  }

  protected footerText(type: TransferListType): string {
    const value = this.sideContent(this.footer(), type);
    return typeof value === 'string' ? value : '';
  }

  protected footerTemplate(type: TransferListType): TransferListTemplate | null {
    return this.asListTemplate(this.sideContent(this.footer(), type));
  }

  protected emptyText(type: TransferListType): string {
    const value = this.sideContent(this.empty(), type);
    return typeof value === 'string' && value ? value : this.globalConfig.config().transfer?.empty ?? DEFAULT_EMPTY;
  }

  protected emptyTemplate(type: TransferListType): TransferListTemplate | null {
    return this.asListTemplate(this.sideContent(this.empty(), type));
  }

  protected searchPlaceholderAt(type: TransferListType): string {
    const raw = this.searchPlaceholder();
    const value = Array.isArray(raw) ? raw[type === 'source' ? 0 : 1] : raw;
    return value ?? this.globalConfig.config().transfer?.placeholder ?? DEFAULT_SEARCH_PLACEHOLDER;
  }

  protected ariaLabel(type: TransferListType): string {
    const transfer = this.globalConfig.config().transfer;
    const fallback = type === 'source'
      ? transfer?.sourceList ?? '源列表'
      : transfer?.targetList ?? '目标列表';
    return this.titleText(type) || fallback;
  }

  /** 列表头全选复选框的可访问名。 */
  protected selectAllAria(type: TransferListType): string {
    return type === 'source' ? '全选源列表' : '全选目标列表';
  }

  /** 列表项复选框的可访问名，用条目文本区分每一项。 */
  protected itemAriaLabel(item: TransferListItem): string {
    return item.label ? `选择 ${item.label}` : '选择列表项';
  }

  /** 中间按钮的可访问名：有显式 operation 文案时沿用，否则取 locale 的移动文案。 */
  protected operationAriaLabel(direction: TransferOperationDirection): string {
    const transfer = this.globalConfig.config().transfer;
    const fallback = direction === 'right'
      ? transfer?.moveToRight ?? '移至右侧'
      : transfer?.moveToLeft ?? '移至左侧';
    return this.operationText(direction) || fallback;
  }

  protected listContext(type: TransferListType): TransferListContext {
    return { $implicit: type, type };
  }

  protected itemContext(item: TransferListItem, type: TransferListType): TransferItemContext {
    return { $implicit: item.data, data: item.data, index: item.index, type };
  }

  /** 中间按钮文字：数组依次对应左移、右移，字符串对两侧同时生效。 */
  protected operationText(direction: TransferOperationDirection): string {
    const operation = this.operation();
    if (Array.isArray(operation)) {
      const value = operation[direction === 'right' ? 1 : 0];
      return typeof value === 'string' ? value : '';
    }
    return operation;
  }

  /** 有文字时按钮为矩形，否则为方形图标按钮。 */
  protected buttonShape(direction: TransferOperationDirection): 'rectangle' | 'square' {
    return this.operationText(direction) ? 'rectangle' : 'square';
  }

  protected isItemChecked(item: TransferListItem, type: TransferListType): boolean {
    const checked = type === 'source' ? this.sourceCheckedValues() : this.targetCheckedValues();
    return checked.includes(item.value);
  }

  protected isItemDisabled(item: TransferListItem, type: TransferListType): boolean {
    if (item.disabled) return true;
    if (type === 'source') return this.disabledOptions().source;
    return this.disabledOptions().target || this.oneWay();
  }

  /** 列表（含树形模式）是否有内容，用于空态与全选禁用。 */
  protected sideHasItems(type: TransferListType): boolean {
    return type === 'source' ? this.sourceItems().length > 0 : this.targetItems().length > 0;
  }

  /** 全选开关是否禁用：整侧禁用或没有可勾选项。 */
  protected checkAllDisabled(type: TransferListType): boolean {
    if (this.disabledOptions()[type]) return true;
    if (this.isTreeMode()) {
      const tree = type === 'source' ? this.sourceTree() : this.targetTree();
      return this.enabledLeafValues(tree).length === 0;
    }
    return !this.sideHasItems(type);
  }

  /** 当前页渲染项数量（普通列表）。 */
  protected sideHasPageItems(type: TransferListType): boolean {
    return type === 'source'
      ? this.pagedSourceItems().length > 0
      : this.pagedTargetItems().length > 0;
  }

  /** 当前页树根数量。 */
  protected sideHasPageTree(type: TransferListType): boolean {
    return type === 'source'
      ? this.pagedSourceTree().length > 0
      : this.pagedTargetTree().length > 0;
  }

  protected toggleItem(item: TransferListItem, type: TransferListType): void {
    if (this.checkboxProps()?.readonly) return;
    if (this.isItemDisabled(item, type)) return;

    const current = type === 'source' ? this.sourceCheckedValues() : this.targetCheckedValues();
    const next = current.includes(item.value)
      ? current.filter((value) => value !== item.value)
      : [...current, item.value];
    this.updateChecked(type, next);
  }

  protected toggleAll(type: TransferListType): void {
    const allChecked = type === 'source' ? this.sourceAllChecked() : this.targetAllChecked();
    if (allChecked) {
      this.updateChecked(type, []);
      return;
    }

    if (this.isTreeMode()) {
      const tree = type === 'source' ? this.sourceTree() : this.targetTree();
      this.updateChecked(type, this.enabledLeafValues(tree));
      return;
    }

    const items =
      type === 'source'
        ? this.searchOptions().source
          ? this.filteredSourceItems()
          : this.sourceItems()
        : this.searchOptions().target
          ? this.filteredTargetItems()
          : this.targetItems();
    this.updateChecked(
      type,
      items.filter((item) => !item.disabled).map((item) => item.value),
    );
  }

  /** 树形模式的勾选回调：TTree 默认只回传叶子值。 */
  protected onTreeValueChange(type: TransferListType, values: TransferValue[]): void {
    this.updateChecked(type, values);
  }

  protected onTreeExpanded(values: TransferValue[]): void {
    if (this.tree()?.expanded) return;
    this.innerTreeExpanded.set(values);
  }

  /** 点击列表项：命中复选框时交给复选框自身的 `checkedChange`，避免二次触发。 */
  protected handleItemClick(event: MouseEvent, item: TransferListItem, type: TransferListType): void {
    const target = event.target as HTMLElement | null;
    if (target?.closest('t-checkbox')) return;
    this.toggleItem(item, type);
  }

  /** 列表项键盘操作：空格/回车切换勾选，上下方向键在复选框之间移动焦点。 */
  protected handleItemKeydown(
    event: KeyboardEvent,
    item: TransferListItem,
    type: TransferListType,
  ): void {
    const target = event.target as HTMLElement | null;
    const nativeCheckbox = target?.matches('input[type="checkbox"]') ?? false;
    if (event.key === ' ' || event.key === 'Spacebar') {
      // 焦点在原生复选框上时交给原生 Space 行为（change 会触发 toggleItem），避免二次切换。
      if (nativeCheckbox) return;
      event.preventDefault();
      this.toggleItem(item, type);
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      this.toggleItem(item, type);
      return;
    }

    const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
    if (step === 0) return;

    event.preventDefault();
    const host = event.currentTarget as HTMLElement | null;
    const container = host?.parentElement;
    if (!host || !container) return;

    const inputs = Array.from(
      container.querySelectorAll<HTMLInputElement>(
        '.t-transfer__list-item input[type="checkbox"]:not([disabled])',
      ),
    );
    const current = nativeCheckbox
      ? (target as HTMLInputElement)
      : host.querySelector<HTMLInputElement>('input[type="checkbox"]');
    const currentIndex = current ? inputs.indexOf(current) : -1;
    inputs[currentIndex + step]?.focus();
  }

  protected handleSearch(event: InputChangeEvent, type: TransferListType): void {
    const query = String(event.value ?? '');
    this.queries.update((current) => ({ ...current, [type]: query }));
    this.search.emit({
      query,
      type,
      trigger: 'input',
      e: event.event ?? new Event('input'),
    });
  }

  protected handleSearchEnter(event: KeyboardEvent, type: TransferListType): void {
    this.search.emit({
      query: this.queries()[type],
      type,
      trigger: 'enter',
      e: event,
    });
  }

  protected handleScroll(event: Event, type: TransferListType): void {
    const target = event.target as HTMLElement;
    this.scroll.emit({
      e: event,
      bottomDistance: target.scrollHeight - target.scrollTop - target.clientHeight,
      type,
    });
  }

  // ---------------------------------------------------------------- 分页

  /** 某一侧的 `pagination` 配置。 */
  protected pageConfig(type: TransferListType): TransferPagination | undefined {
    return this.paginationOptions()[type];
  }

  protected pageOption<K extends keyof TransferPagination>(
    type: TransferListType,
    key: K,
  ): TransferPagination[K] {
    return this.pageConfig(type)?.[key];
  }

  /** 每页条数：用户改过的值优先，其次 pageSize / defaultPageSize；0 表示不分页。 */
  protected pageSizeAt(type: TransferListType): number {
    const override = this.pageState()[type].pageSize;
    const config = this.pageConfig(type);
    return override ?? config?.pageSize ?? config?.defaultPageSize ?? 0;
  }

  /** 当前页：用户改过的值优先，其次 current / defaultCurrent，并夹在有效页码内。 */
  protected pageCurrentAt(type: TransferListType): number {
    const override = this.pageState()[type].current;
    const config = this.pageConfig(type);
    const raw = override ?? config?.current ?? config?.defaultCurrent ?? 1;
    const lastPage = this.lastPageAt(type);
    if (lastPage === Infinity) return Math.max(1, raw);
    return Math.min(Math.max(1, raw), lastPage);
  }

  /** 最后一页；未分页 / pageSize <= 0 时与上游一致返回 Infinity。 */
  private lastPageAt(type: TransferListType): number {
    if (!this.pageConfig(type) || !(this.pageSizeAt(type) > 0)) return Infinity;
    return Math.max(1, Math.ceil(this.pageTotal(type) / this.pageSizeAt(type)));
  }

  /** 分页总数：普通列表用过滤后的项数，树形模式用过滤后的根节点数。 */
  protected pageTotal(type: TransferListType): number {
    if (this.isTreeMode()) {
      return type === 'source'
        ? this.filteredSourceTree().length
        : this.filteredTargetTree().length;
    }
    return type === 'source'
      ? this.filteredSourceItems().length
      : this.filteredTargetItems().length;
  }

  protected showPagination(type: TransferListType): boolean {
    return !!this.pageConfig(type) && this.pageSizeAt(type) > 0 && this.pageTotal(type) > 0;
  }

  protected handlePageChange(type: TransferListType, info: PageInfo): void {
    this.pageState.update((state) => ({
      ...state,
      [type]: { current: info.current, pageSize: info.pageSize },
    }));
    this.pageChange.emit({
      current: info.current,
      previous: info.previous,
      pageSize: info.pageSize,
      type,
    });
  }

  // ---------------------------------------------------------------- 拖拽排序

  protected canDragItem(item: TransferListItem, type: TransferListType): boolean {
    return this.targetDragEnabled() && type === 'target' && !this.isItemDisabled(item, type);
  }

  protected handleDragStart(item: TransferListItem, type: TransferListType, event: DragEvent): void {
    if (!this.canDragItem(item, type)) {
      event.preventDefault();
      return;
    }
    event.stopPropagation();
    this.dragSourceValue = item.value;
    this.dragOverValue = null;
    this.dropPositionValue = '';
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      try {
        event.dataTransfer.setData('text/plain', String(item.value));
      } catch {
        // 部分浏览器禁止 setData，忽略即可。
      }
    }
  }

  protected handleDragOver(item: TransferListItem, type: TransferListType, event: DragEvent): void {
    if (!this.targetDragEnabled() || this.dragSourceValue === null) return;
    event.preventDefault();
    event.stopPropagation();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
    const element = event.currentTarget as HTMLElement | null;
    const rect = element?.getBoundingClientRect();
    let position: 'top' | 'bottom' | 'center' = 'center';
    if (rect && rect.height > 0) {
      const offset = event.clientY - rect.top;
      position =
        offset < rect.height * DRAG_EDGE_RATIO
          ? 'top'
          : offset > rect.height * (1 - DRAG_EDGE_RATIO)
            ? 'bottom'
            : 'center';
    }
    this.dragOverValue = item.value;
    this.dropPositionValue = position;
  }

  protected handleDragLeave(item: TransferListItem, event: DragEvent): void {
    if (this.dragOverValue !== item.value) return;
    const next = event.relatedTarget as Node | null;
    const current = event.currentTarget as Node | null;
    if (next && current?.contains(next)) return;
    this.dragOverValue = null;
    this.dropPositionValue = '';
  }

  protected handleDrop(item: TransferListItem, type: TransferListType, event: DragEvent): void {
    const sourceValue = this.dragSourceValue;
    const position = this.dropPositionValue;
    this.resetDragState();
    if (sourceValue === null || sourceValue === item.value || !this.targetDragEnabled()) return;
    event.preventDefault();
    event.stopPropagation();

    const current = [...this.targetValues()];
    const sourceIndex = current.indexOf(sourceValue);
    if (sourceIndex < 0) return;
    current.splice(sourceIndex, 1);
    const targetIndex = current.indexOf(item.value);
    if (targetIndex < 0) return;
    const insertAt = targetIndex + (position === 'bottom' ? 1 : 0);
    current.splice(insertAt, 0, sourceValue);
    this.commitTargetValue(current, [sourceValue, item.value], type);
  }

  protected handleDragEnd(): void {
    this.resetDragState();
  }

  private resetDragState(): void {
    this.dragSourceValue = null;
    this.dragOverValue = null;
    this.dropPositionValue = '';
  }

  // ---------------------------------------------------------------- 移动

  /** 移动勾选项；排序策略与上游 `targetSort` 对齐。 */
  protected transferTo(to: TransferListType): void {
    if (to === 'target' ? this.rightDisabled() : this.leftDisabled()) return;

    const oldTargetValue = [...this.targetValues()];
    const movedValue = to === 'target' ? this.sourceCheckedValues() : this.targetCheckedValues();
    if (movedValue.length === 0) return;

    let next: TransferValue[];
    if (to === 'source') {
      next = oldTargetValue.filter((value) => !movedValue.includes(value));
    } else if (this.targetSort() === 'original') {
      if (this.isTreeMode()) {
        // 树形模式按数据里的叶子顺序回填（对齐上游 getDataValues 的 tree 分支）。
        const union = new Set([...oldTargetValue, ...movedValue]);
        next = this.leafValues(this.data()).filter((value) => union.has(value));
      } else {
        const remainValue = this.data()
          .filter((item) => this.disabledOf(item) && oldTargetValue.includes(this.valueOf(item)))
          .map((item) => this.valueOf(item));
        const included = new Set([...oldTargetValue, ...movedValue]);
        next = this.data()
          .filter((item) => included.has(this.valueOf(item)))
          .filter((item) => !this.disabledOf(item) || remainValue.includes(this.valueOf(item)))
          .map((item) => this.valueOf(item));
      }
    } else if (this.targetSort() === 'unshift') {
      next = [...movedValue, ...oldTargetValue];
    } else {
      next = [...oldTargetValue, ...movedValue];
    }

    this.updateChecked(to === 'target' ? 'source' : 'target', []);
    this.commitTargetValue(next, movedValue, to);
  }

  // ---------------------------------------------------------------- 内部工具

  private valueOf(item: TransferItem): TransferValue {
    return item[this.fieldKeys().value] as TransferValue;
  }

  private labelOf(item: TransferItem): string {
    const label = item[this.fieldKeys().label];
    return label === undefined || label === null ? String(this.valueOf(item)) : String(label);
  }

  private disabledOf(item: TransferItem): boolean {
    return item[this.fieldKeys().disabled] === true;
  }

  private childrenOf(item: TransferItem): TransferItem[] | undefined {
    const children = item[this.fieldKeys().children];
    return Array.isArray(children) ? (children as TransferItem[]) : undefined;
  }

  private buildItems(data: TransferItem[]): TransferListItem[] {
    return data.map((item, index) => ({
      data: item,
      index,
      label: this.labelOf(item),
      value: this.valueOf(item),
      disabled: this.disabledOf(item),
    }));
  }

  private matchItems(items: TransferListItem[], type: TransferListType): TransferListItem[] {
    const query = this.queries()[type].trim();
    if (!query) return items;

    const filter = this.filter();
    if (filter) return items.filter((item) => filter(query, item.data));

    const lower = query.toLowerCase();
    return items.filter((item) => item.label.toLowerCase().includes(lower));
  }

  /** 左侧树：去掉已移到右侧的值（命中父节点时整棵子树一起移除）。 */
  private pruneTree(items: readonly TransferItem[], targetValues: readonly TransferValue[]): TransferItem[] {
    const targetSet = new Set(targetValues);
    const childrenKey = this.fieldKeys().children;
    const result: TransferItem[] = [];
    for (const item of items) {
      if (targetSet.has(this.valueOf(item))) continue;
      const children = this.childrenOf(item);
      if (children?.length) {
        const kept = this.pruneTree(children, targetValues);
        if (kept.length) result.push({ ...item, [childrenKey]: kept });
        continue;
      }
      result.push(item);
    }
    return result;
  }

  /** 右侧树：命中父节点时整棵子树一起保留，否则递归保留命中叶子及其路径。 */
  private pickTree(items: readonly TransferItem[], targetValues: readonly TransferValue[]): TransferItem[] {
    const targetSet = new Set(targetValues);
    const childrenKey = this.fieldKeys().children;
    const result: TransferItem[] = [];
    for (const item of items) {
      if (targetSet.has(this.valueOf(item))) {
        result.push(item);
        continue;
      }
      const children = this.childrenOf(item);
      if (!children?.length) continue;
      const kept = this.pickTree(children, targetValues);
      if (kept.length) result.push({ ...item, [childrenKey]: kept });
    }
    return result;
  }

  /** 树搜索：命中节点或其祖先链保留。 */
  private filterTree(items: readonly TransferItem[], query: string): TransferItem[] {
    const words = query.trim();
    if (!words) return [...items];
    const childrenKey = this.fieldKeys().children;
    const filter = this.filter();
    const matches = (item: TransferItem): boolean =>
      filter ? filter(words, item) : this.labelOf(item).toLowerCase().includes(words.toLowerCase());

    const walk = (list: readonly TransferItem[]): TransferItem[] => {
      const result: TransferItem[] = [];
      for (const item of list) {
        const children = this.childrenOf(item);
        const keptChildren = children?.length ? walk(children) : [];
        if (matches(item) || keptChildren.length) {
          result.push(children?.length ? { ...item, [childrenKey]: keptChildren } : item);
        }
      }
      return result;
    };
    return walk(items);
  }

  /** 树里的全部叶子值。 */
  private leafValues(items: readonly TransferItem[]): TransferValue[] {
    const result: TransferValue[] = [];
    const walk = (list: readonly TransferItem[]): void => {
      for (const item of list) {
        const children = this.childrenOf(item);
        if (children?.length) walk(children);
        else result.push(this.valueOf(item));
      }
    };
    walk(items);
    return result;
  }

  /** 树里可参与勾选的叶子值（排除禁用节点与禁用侧）。 */
  private enabledLeafValues(items: readonly TransferItem[]): TransferValue[] {
    const result: TransferValue[] = [];
    const walk = (list: readonly TransferItem[], disabledParent: boolean): void => {
      for (const item of list) {
        const disabled = disabledParent || this.disabledOf(item);
        const children = this.childrenOf(item);
        if (children?.length) walk(children, disabled);
        else if (!disabled) result.push(this.valueOf(item));
      }
    };
    walk(items, false);
    return result;
  }

  /** 普通列表按当前页切片；树形模式对根节点切片。 */
  private slicePage<T>(items: T[], type: TransferListType): T[] {
    const size = this.pageSizeAt(type);
    if (size <= 0) return items;
    const current = this.pageCurrentAt(type);
    const start = (current - 1) * size;
    return items.slice(start, start + size);
  }

  private sideContent(
    list: readonly TransferListContent[],
    type: TransferListType,
  ): TransferListContent | undefined {
    return list[type === 'source' ? 0 : 1];
  }

  /** 同步勾选值并抛出两侧合并后的事件。 */
  private updateChecked(type: TransferListType, values: TransferValue[]): void {
    const sourceNext = type === 'source' ? values : this.sourceCheckedValues();
    const targetNext = type === 'target' ? values : this.targetCheckedValues();
    const checked = [...sourceNext, ...targetNext];

    if (this.checked() === undefined) this.innerChecked.set(checked);

    this.checkedChange.emit({ checked, sourceChecked: sourceNext, targetChecked: targetNext, type });
    if (type === 'source') {
      this.sourceCheckedChange.emit(sourceNext);
    } else {
      this.targetCheckedChange.emit(targetNext);
    }
  }

  /** 写入目标值并抛出 `targetValueChange` 与 `change`。 */
  private commitTargetValue(
    next: TransferValue[],
    movedValue: TransferValue[],
    type: TransferListType,
  ): void {
    if (this.targetValue() === undefined) this.innerTargetValue.set(next);
    this.targetValueChange.emit(next);

    const byValue = new Map(this.data().map((item) => [this.valueOf(item), item] as const));
    this.change.emit({
      value: next,
      movedKeys: movedValue,
      source: this.isTreeMode()
        ? this.pruneTree(this.data(), next)
        : this.data().filter((item) => !next.includes(this.valueOf(item))),
      target: this.isTreeMode()
        ? this.pickTree(this.data(), next)
        : next
            .map((value) => byValue.get(value))
            .filter((item): item is TransferItem => item !== undefined),
      data: { type, movedValue },
    });
  }
}
