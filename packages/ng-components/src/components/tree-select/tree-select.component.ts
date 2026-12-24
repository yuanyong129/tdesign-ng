import { inject as injectGlobalConfig } from '@angular/core';
import { TConfigService } from '../config-provider/config-provider.service';
import { InitialRender } from '../../_utils/initial-render';
import { useFormReadonly } from '../../_utils/form-readonly';
import { isTemplateContent, type Content } from '../../_utils/content';
import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  contentChildren,
  effect,
  inject,
  input,
  numberAttribute,
  output,
  signal,
  untracked,
} from '@angular/core';
import type { InputOptions } from '../input/input-options';
import { mergePopupClassNames, mergePopupOptions } from '../popup/popup.types';
import { TSelectInput } from '../select-input/select-input.component';
import type {
  SelectInputBlurEvent,
  SelectInputInputChangeEvent,
  SelectInputPopupProps,
  SelectInputPopupVisibleChangeEvent,
  SelectInputTagChangeEvent,
  SelectInputTagProps,
} from '../select-input/select-input.types';
import type { SelectInputProps } from '../select/select.types';
import { TTreeSelectPanelBottom, TTreeSelectPanelTop } from './tree-select-content.directives';
import { TREE_SELECT_DEFAULT_KEYS, buildTreeSelectTree } from './tree-select-tree';
import {
  TreeSelectBlurEvent,
  TreeSelectChangeEvent,
  TreeSelectChangeTrigger,
  TreeSelectCollapsedItemsContext,
  TreeSelectData,
  TreeSelectFocusEvent,
  TreeSelectKeys,
  TreeSelectNode,
  TreeSelectPopupProps,
  TreeSelectRemoveEvent,
  TreeSelectSelectInputProps,
  TreeSelectSingleValue,
  TreeSelectTagProps,
  TreeSelectTreeProps,
  TreeSelectValue,
  TreeSelectValueDisplayContext,
} from './tree-select.types';

const SIZE_SUFFIX: Record<'small' | 'medium' | 'large', string> = {
  small: 's',
  medium: 'm',
  large: 'l',
};

/** 弹层根类名：与上游 tree-select 的 `popupClass` 一致。 */
const POPUP_CLASS = 't-select__dropdown narrow-scrollbar';
/** 标签最大宽度的内置默认值（上游 `<TreeSelect>` 写死 300）。 */
const TAG_MAX_WIDTH = 300;

/** 搜索命中的节点集合。 */
interface FilterState {
  matched: Set<string | number>;
  withMatchedDescendant: Set<string | number>;
}

/**
 * @zh 树选择：用树形结构的数据做单选或多选。
 *
 * 编辑区、标签与弹层复用 `TSelectInput`（与上游 TreeSelect → SelectInput 的组合一致），
 * 本组件负责树面板、选中值推导、搜索、多选上限与全部对外事件。
 *
 * ```html
 * <t-tree-select [data]="data" [value]="value" (change)="value = $event.value" />
 * <t-tree-select [data]="data" [multiple]="true" [treeProps]="{ checkStrictly: true }" />
 * <t-tree-select [data]="data" [(popupVisible)]="visible" [valueDisplay]="display" />
 * ```
 *
 * @en Tree select: single or multiple selection from tree data. The editor, tags and popup
 * reuse `TSelectInput`, matching the upstream TreeSelect → SelectInput composition.
 */
@Component({
  selector: 't-tree-select',
  hostDirectives: [InitialRender],
  standalone: true,
  imports: [NgTemplateOutlet, TSelectInput],
  templateUrl: './tree-select.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class TTreeSelect {
  protected readonly globalConfig = injectGlobalConfig(TConfigService);
  protected readonly resolvedEmpty = computed(() => this.empty() ?? this.globalConfig.config().treeSelect?.empty ?? '暂无数据');
  protected readonly resolvedLoadingText = computed(() => this.loadingText() ?? this.globalConfig.config().treeSelect?.loadingText ?? '加载中');
  protected readonly resolvedPlaceholder = computed(() => this.placeholder() ?? this.presentation().placeholder ?? this.globalConfig.config().treeSelect?.placeholder ?? '请选择');
  protected readonly optionsAriaLabel = computed(() => this.globalConfig.config().treeSelect?.optionsAriaLabel ?? '树选择选项');

  /** 节点展开/收起按钮的可访问名：locale 文案缺省回退「收起 / 展开」。 */
  protected nodeToggleAria(label: string, expanded: boolean): string {
    const treeSelect = this.globalConfig.config().treeSelect;
    const prefix = expanded
      ? treeSelect?.collapseText ?? '收起 '
      : treeSelect?.expandText ?? '展开 ';
    return `${prefix}${label}`;
  }

  /**
   * @zh 树形数据。
   * @en Tree data.
   * @defaultValue []
   */
  readonly data = input<TreeSelectData[]>([]);

  /**
   * @zh 选中值，受控用法。多选时为值数组。
   * @en Selected value in controlled mode; an array in multiple mode.
   */
  readonly value = input<TreeSelectValue | undefined>(undefined);

  /**
   * @zh 默认选中值，非受控用法。
   * @en Default selected value in uncontrolled mode.
   */
  readonly defaultValue = input<TreeSelectValue | undefined>(undefined);

  /**
   * @zh 自定义字段名，默认 label / value / children / disabled。
   * @en Custom field names; defaults to label / value / children / disabled.
   */
  readonly keys = input<TreeSelectKeys>({});

  /**
   * @zh 值的形态：`value` 返回数据项的 value，`object` 返回整个数据项。
   * @en Value form: `value` returns the item value, `object` returns the whole item.
   * @defaultValue 'value'
   * @values value, object
   */
  readonly valueType = input<'value' | 'object'>('value');

  /**
   * @zh 是否多选。
   * @en Whether multiple selection is allowed.
   * @defaultValue false
   */
  readonly multiple = input(false, { transform: booleanAttribute });

  /**
   * @zh 多选上限，0 表示不限制。
   * @en Maximum number of checked nodes; 0 means unlimited.
   * @defaultValue 0
   */
  readonly max = input(0, { transform: numberAttribute });

  /**
   * @zh 多选时最多显示几个标签，其余用 +N 折叠；0 表示全部显示。
   * @en Maximum number of tags to show before collapsing into +N; 0 shows all.
   * @defaultValue 0
   */
  readonly minCollapsedNum = input(0, { transform: numberAttribute });

  /**
   * @zh 透传给内部树的配置，当前支持 checkStrictly / valueMode / expandAll。
   * @en Tree props passed through; checkStrictly / valueMode / expandAll are supported.
   */
  readonly treeProps = input<TreeSelectTreeProps | undefined>(undefined);

  /**
   * @zh 是否可搜索。打开后在输入框里输入关键字，树只保留命中节点及其父级。
   * @en Whether the tree can be searched; only matched nodes and their ancestors are kept.
   * @defaultValue false
   */
  readonly filterable = input(false, { transform: booleanAttribute });

  /**
   * @zh 自定义搜索函数，签名为 `(keyword, data) => boolean`（只支持同步返回）。
   * @en Custom search predicate `(keyword, data) => boolean` (sync only).
   */
  readonly filter = input<((filterWords: string, data: TreeSelectData) => boolean) | undefined>(undefined);

  /**
   * @zh 受控的搜索关键字。
   * @en Controlled search keyword.
   */
  readonly inputValue = input<string | undefined>(undefined);

  /**
   * @zh 默认搜索关键字。
   * @en Default search keyword.
   * @defaultValue undefined
   */
  readonly defaultInputValue = input<string | undefined>(undefined);

  /**
   * @zh 是否可清空。
   * @en Whether the value can be cleared.
   * @defaultValue false
   */
  readonly clearable = input(false, { transform: booleanAttribute });

  /**
   * @zh 是否禁用。
   * @en Whether the tree select is disabled.
   * @defaultValue false
   */
  readonly disabled = input(false, { transform: booleanAttribute });

  /**
   * @zh 输入框尺寸。
   * @en Size of the input.
   * @defaultValue 'medium'
   * @values small, medium, large
   */
  readonly size = input<'small' | 'medium' | 'large'>('medium');

  /**
   * @zh 占位文案。
   * @en Placeholder text.
   * @defaultValue '请选择'
   */
  readonly placeholder = input<string | undefined>(undefined);

  /**
   * @zh 无数据时的提示文案。
   * @en Text shown when there is no data.
   * @defaultValue '暂无数据'
   */
  readonly empty = input<string | undefined>(undefined);

  /**
   * @zh 是否处于加载中。
   * @en Whether the panel is loading.
   * @defaultValue false
   */
  readonly loading = input(false, { transform: booleanAttribute });

  /**
   * @zh 加载中的提示文案。
   * @en Text shown while loading.
   * @defaultValue '加载中'
   */
  readonly loadingText = input<string | undefined>(undefined);

  /**
   * @zh 受控的弹层显隐；不绑定则由组件自己管理，变化时只发提案。
   * @en Controlled popup visibility; self-managed when omitted, changes are proposals only.
   * @defaultValue undefined
   */
  readonly popupVisible = input<boolean | undefined>(undefined);

  /**
   * @zh 是否只读；同时合并最近的表单只读上下文。
   * @en Whether the tree select is readonly; also merges the nearest form readonly context.
   * @defaultValue false
   */
  readonly readonly = input(false, { transform: booleanAttribute });

  /** 显式只读与最近的表单只读取并集。 */
  protected readonly formReadonly = useFormReadonly(this.readonly);

  /**
   * @zh 是否无边框。
   * @en Whether the editor is borderless.
   * @defaultValue false
   */
  readonly borderless = input(false, { transform: booleanAttribute });

  /**
   * @zh 宽度是否随回显内容与输入自适应。
   * @en Whether the editor width follows the selection and input text.
   * @defaultValue false
   */
  readonly autoWidth = input(false, { transform: booleanAttribute });

  /**
   * @zh 输入框后缀内容，字符串或模板。
   * @en Suffix content of the editor, text or template.
   * @defaultValue undefined
   */
  readonly suffix = input<Content>(undefined);

  /**
   * @zh 自定义后缀图标（字符串或模板），优先于内置箭头。
   * @en Custom suffix icon content overriding the built-in arrow.
   * @defaultValue undefined
   */
  readonly suffixIcon = input<Content>(undefined);

  /**
   * @zh 自定义回显内容：字符串或模板；多选时替换整个标签区。
   * @en Custom value display: text or template; replaces the whole tag area in multiple mode.
   * @defaultValue undefined
   */
  readonly valueDisplay = input<string | TemplateRef<TreeSelectValueDisplayContext> | undefined>(undefined);

  /**
   * @zh 多选折叠标签的自定义内容，通常与 minCollapsedNum 一起使用；
   * 配置后整个标签区由该模板渲染（模板上下文提供全部已选项与折叠项），替代内置的 `+N`。
   * @en Custom content for collapsed tags, normally used together with minCollapsedNum.
   * Once set the template renders the whole tag area (its context exposes all and collapsed items)
   * instead of the built-in `+N`.
   * @defaultValue undefined
   */
  readonly collapsedItems = input<TemplateRef<TreeSelectCollapsedItemsContext> | undefined>(undefined);

  /**
   * @zh 标签外观与关闭配置，只接受 TTag 支持的字段；显式配置优先于 selectInputProps.tagProps。
   * @en Tag options limited to fields TTag supports; explicit values win over selectInputProps.tagProps.
   * @defaultValue undefined
   */
  readonly tagProps = input<TreeSelectTagProps | undefined>(undefined);

  /**
   * @zh 原生输入区的白名单配置（name / autocomplete / maxlength / 事件等）。
   * @en Supported native editor options (name / autocomplete / maxlength / callbacks …).
   * @defaultValue undefined
   */
  readonly inputProps = input<InputOptions | undefined>(undefined);

  /**
   * @zh SelectInput 的展示配置；选择、回显、面板与显隐仍由 TreeSelect 管理。
   * @en SelectInput presentation options; TreeSelect keeps selection, display, panel and visibility.
   * @defaultValue undefined
   */
  readonly selectInputProps = input<TreeSelectSelectInputProps | undefined>(undefined);

  /**
   * @zh 弹层白名单配置（定位 / 触发 / 延时 / 类名 / zIndex 等），显式属性优先。
   * @en Popup whitelist options (placement / trigger / delay / class names / zIndex …);
   * explicit inputs win.
   * @defaultValue undefined
   */
  readonly popupProps = input<TreeSelectPopupProps | undefined>(undefined);

  /**
   * @zh 选中值变化时触发。
   * @en Emitted when the selected value changes.
   */
  readonly change = output<TreeSelectChangeEvent>();

  /**
   * @zh 弹层显隐变化，对应上游 onPopupVisibleChange。
   * @en Popup visibility change, mapped from upstream onPopupVisibleChange.
   */
  readonly visibleChange = output<boolean>();

  /**
   * @zh 弹层显隐提案，用于 `[(popupVisible)]`；未受控时组件已自行更新。
   * @en Popup visibility proposal for `[(popupVisible)]`; already applied when uncontrolled.
   */
  readonly popupVisibleChange = output<boolean>();

  /**
   * @zh 搜索关键字变化，对应上游 onSearch。
   * @en Search keyword change, mapped from upstream onSearch.
   */
  readonly search = output<string>();

  /**
   * @zh 清空，携带原始鼠标事件。
   * @en Emitted on clear with the native mouse event.
   */
  readonly clear = output<MouseEvent>();

  /**
   * @zh 移除标签，携带被移除的值、数据项与下标。
   * @en Emitted on tag removal with the removed value, data item and index.
   */
  readonly remove = output<TreeSelectRemoveEvent>();

  /**
   * @zh 聚焦，携带当前值与原生事件；面板内聚焦也算在控件内。
   * @en Focus with the current value and native event; focus inside the panel also counts.
   */
  readonly focus = output<TreeSelectFocusEvent>();

  /**
   * @zh 失焦，携带当前值、输入文本与原生事件。
   * @en Blur with the current value, input text and native event.
   */
  readonly blur = output<TreeSelectBlurEvent>();

  private readonly innerOpen = signal(false);
  private readonly innerValue = signal<TreeSelectValue | undefined>(undefined);
  private readonly innerKeyword = signal<string | undefined>(undefined);
  private readonly expandedValues = signal<Set<string | number>>(new Set());

  private readonly panelTopDirectives = contentChildren(TTreeSelectPanelTop);
  private readonly panelBottomDirectives = contentChildren(TTreeSelectPanelBottom);

  protected readonly panelTopTemplate = computed(() => this.panelTopDirectives()[0]?.template ?? null);
  protected readonly panelBottomTemplate = computed(
    () => this.panelBottomDirectives()[0]?.template ?? null,
  );

  private readonly fieldKeys = computed<Required<TreeSelectKeys>>(() => ({
    ...TREE_SELECT_DEFAULT_KEYS,
    ...this.keys(),
  }));

  /** `data` 展开后的索引，展开 / 选中 / 多选推导都基于它。 */
  protected readonly tree = computed(() => buildTreeSelectTree(this.data(), this.fieldKeys()));

  /** `selectInputProps` 的展示配置；选择、回显、面板与显隐仍由本组件管理。 */
  protected readonly presentation = computed<SelectInputProps>(() => this.selectInputProps() ?? {});

  /** 尺寸：`selectInputProps.size` 优先，其次才是显式 `size`。 */
  protected readonly effectiveSize = computed<'small' | 'medium' | 'large'>(() => this.presentation().size ?? this.size());

  /** 原生输入区配置：显式 `inputProps` 覆盖 `selectInputProps.inputProps`。 */
  protected readonly mergedInputProps = computed<InputOptions | undefined>(() => {
    const passthrough = this.presentation().inputProps;
    const explicit = this.inputProps();
    if (!passthrough && !explicit) return undefined;
    return { ...passthrough, ...explicit };
  });

  /** 标签配置：显式 `tagProps` > `selectInputProps.tagProps` > `tagInputProps.tagProps` > 内置 `maxWidth: 300`。 */
  protected readonly mergedTagProps = computed<SelectInputTagProps>(() => ({
    maxWidth: TAG_MAX_WIDTH,
    ...this.presentation().tagInputProps?.tagProps,
    ...this.presentation().tagProps,
    ...this.tagProps(),
  }));

  protected readonly mergedDisabled = computed(
    () =>
      this.disabled() ||
      !!this.presentation().disabled ||
      !!this.mergedInputProps()?.disabled ||
      (this.multiple() &&
        (!!this.presentation().tagInputProps?.disabled ||
          !!this.presentation().tagInputProps?.inputProps?.disabled)),
  );

  protected readonly mergedReadonly = computed(
    () =>
      this.formReadonly() ||
      !!this.presentation().readonly ||
      !!this.mergedInputProps()?.readonly ||
      (this.multiple() &&
        (!!this.presentation().tagInputProps?.readonly ||
          !!this.presentation().tagInputProps?.inputProps?.readonly)),
  );

  /**
   * 弹层配置：`selectInputProps.popupProps` 先铺底，再叠显式 `popupProps`；
   * 类名始终保留 tree-select 的 `t-select__dropdown narrow-scrollbar`。
   */
  protected readonly popupOptions = computed<SelectInputPopupProps>(() => {
    const merged = mergePopupOptions(this.presentation().popupProps, this.popupProps());
    return {
      ...merged,
      placement: merged.placement ?? 'bottom-left',
      overlayClassName: mergePopupClassNames(POPUP_CLASS, merged.overlayClassName),
    };
  });

  protected readonly isFilterable = computed(() => this.filterable() || !!this.filter());

  /** 实际展开状态：受控时以输入为准，且禁用 / 只读一律视为收起。 */
  protected readonly open = computed(
    () => !this.mergedDisabled() && !this.mergedReadonly() && (this.popupVisible() ?? this.innerOpen()),
  );

  protected readonly keyword = computed(() => {
    const controlled = this.inputValue();
    if (controlled !== undefined) return controlled;
    const inner = this.innerKeyword();
    if (inner !== undefined) return inner;
    return this.defaultInputValue() ?? '';
  });

  protected readonly isFiltering = computed(
    () => this.isFilterable() && this.open() && this.keyword().trim().length > 0,
  );

  protected readonly checkStrictly = computed(() => this.treeProps()?.checkStrictly === true);

  protected readonly valueMode = computed(() => this.treeProps()?.valueMode ?? 'onlyLeaf');

  private readonly currentValue = computed<TreeSelectValue | undefined>(() => {
    if (this.value() !== undefined) return this.value();
    if (this.innerValue() !== undefined) return this.innerValue();
    return this.defaultValue();
  });

  /** 多选值统一成数组。 */
  private readonly multipleValues = computed<TreeSelectSingleValue[]>(() => {
    const value = this.currentValue();
    if (Array.isArray(value)) return value;
    return value === undefined || value === null || value === '' ? [] : [value];
  });

  /** 多选值对应的节点 key（valueType=object 时取数据项的 value 字段）。 */
  private readonly selectedKeys = computed<Array<string | number>>(() =>
    this.multipleValues()
      .map((value) => this.valueKeyOf(value))
      .filter((key): key is string | number => key !== undefined),
  );

  /** 单选值对应的节点。 */
  private readonly selectedNode = computed<TreeSelectNode | null>(() => {
    if (this.multiple()) return null;
    const key = this.valueKeyOf(this.currentValue());
    if (key === undefined || key === null || key === '') return null;
    return this.tree().byValue.get(key) ?? null;
  });

  /** 交给 `TSelectInput` 的回显数据项：保持数据项身份，并补上统一的 label / value 字段。 */
  private readonly displayItems = computed<TreeSelectData[]>(() => {
    const tree = this.tree();
    return this.selectedKeys().map((key) => {
      const node = tree.byValue.get(key);
      return node ? { ...node.data, label: node.label, value: node.value } : { label: String(key), value: key };
    });
  });

  protected readonly displaySelection = computed<TreeSelectData | TreeSelectData[] | undefined>(() => {
    const items = this.displayItems();
    return this.multiple() ? items : items[0];
  });

  protected readonly displayContext = computed<TreeSelectValueDisplayContext>(() => {
    const items = this.displayItems();
    const shown = this.multiple() ? items : items[0];
    return { $implicit: shown, value: shown, onClose: (index) => this.removeAt(index) };
  });

  protected readonly collapseLimit = computed(() => {
    const value = this.minCollapsedNum();
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  });

  protected readonly collapsedContext = computed<TreeSelectCollapsedItemsContext>(() => {
    const items = this.displayItems();
    const limit = this.collapseLimit();
    const collapsed = limit > 0 ? items.slice(limit) : [];
    return {
      $implicit: items,
      value: items,
      collapsedSelectedItems: collapsed,
      count: collapsed.length,
      onClose: (context) => {
        if (!Number.isInteger(context.index)) return;
        if (context.index < 0 || context.index >= collapsed.length) return;
        this.removeAt(limit + context.index, context.e);
      },
    };
  });

  /** 多选：当前勾选的节点 key 集合（父子不关联模式）。 */
  private readonly checkedNodeSet = computed(() => new Set(this.selectedKeys()));

  /** 多选：当前勾选的叶子节点集合，父子关联模式下由它推导勾选态与值。 */
  private readonly checkedLeafSet = computed(() => {
    const tree = this.tree();
    const set = new Set<string | number>();
    for (const key of this.selectedKeys()) {
      const node = tree.byValue.get(key);
      if (!node) continue;
      for (const leaf of tree.leaves.get(node) ?? []) set.add(leaf.value);
    }
    return set;
  });

  /** 搜索命中的节点，以及「有命中后代」的祖先节点。 */
  private readonly filterState = computed<FilterState | null>(() => {
    if (!this.isFiltering()) return null;
    const keyword = this.keyword().trim();
    const filter = this.filter();
    const matched = new Set<string | number>();
    const withMatchedDescendant = new Set<string | number>();

    const test = (node: TreeSelectNode): boolean =>
      filter ? filter(keyword, node.data) : node.label.toLowerCase().includes(keyword.toLowerCase());

    const walk = (node: TreeSelectNode): boolean => {
      const self = test(node);
      if (self) matched.add(node.value);
      let childMatched = false;
      for (const child of node.children) {
        if (walk(child)) childMatched = true;
      }
      if (childMatched) withMatchedDescendant.add(node.value);
      return self || childMatched;
    };

    for (const root of this.tree().roots) walk(root);
    return { matched, withMatchedDescendant };
  });

  /** 当前可见的节点：普通模式按展开状态、搜索模式只保留命中节点与祖先。 */
  protected readonly flatNodes = computed<TreeSelectNode[]>(() => {
    const result: TreeSelectNode[] = [];
    const state = this.filterState();

    if (state) {
      const walk = (nodes: TreeSelectNode[]): void => {
        for (const node of nodes) {
          const matched = state.matched.has(node.value);
          const hasMatchedChild = state.withMatchedDescendant.has(node.value);
          if (!matched && !hasMatchedChild) continue;
          result.push(node);
          if (hasMatchedChild) walk(node.children);
        }
      };
      walk(this.tree().roots);
      return result;
    }

    const expanded = this.expandedValues();
    const walk = (nodes: TreeSelectNode[]): void => {
      for (const node of nodes) {
        result.push(node);
        if (node.children.length && expanded.has(node.value)) walk(node.children);
      }
    };
    walk(this.tree().roots);
    return result;
  });

  protected readonly arrowClasses = computed(() => {
    const classes = ['t-fake-arrow'];
    if (this.open()) classes.push('t-fake-arrow--active', 't-fake-arrow--highlight');
    if (this.mergedDisabled()) classes.push('t-fake-arrow--disable');
    return classes.join(' ');
  });

  protected readonly panelSizeClass = computed(
    () => `t-select__dropdown-inner--size-${SIZE_SUFFIX[this.effectiveSize()]}`,
  );

  protected readonly treeClasses = computed(() =>
    [
      't-tree',
      't-tree--hoverable',
      't-tree--transition',
      this.multiple() ? 't-tree--checkable' : '',
      this.mergedDisabled() ? 't-is-disabled' : '',
    ]
      .filter(Boolean)
      .join(' '),
  );

  /** 与上游一致：面板展开且单选已有选中项时，占位文案显示该节点标题。 */
  protected readonly placeholderText = computed(() => {
    if (this.multiple()) return this.resolvedPlaceholder();
    const label = this.displayItems()[0]?.['label'];
    if (this.open() && label) return String(label);
    return this.resolvedPlaceholder();
  });

  constructor() {
    // 禁用 / 只读时收起，并忘掉内部展开状态，避免解除后自己又弹开。
    effect(() => {
      if (!this.mergedDisabled() && !this.mergedReadonly()) return;
      untracked(() => this.innerOpen.set(false));
    });

    // 展开面板时把已选节点的父级展开（含受控 popupVisible 直接打开的场景）。
    effect(() => {
      if (!this.open()) return;
      untracked(() => this.expandParentsOfSelected());
    });

    // expandAll 打开时展开所有父节点；数据变化后重新展开
    effect(() => {
      const expandAll = this.treeProps()?.expandAll === true;
      const tree = this.tree();
      if (!expandAll) return;
      untracked(() => {
        const next = new Set<string | number>();
        for (const node of tree.nodes) {
          if (node.children.length) next.add(node.value);
        }
        this.expandedValues.set(next);
      });
    });
  }

  protected isExpanded(node: TreeSelectNode): boolean {
    if (this.isFiltering() && this.filterState()?.withMatchedDescendant.has(node.value)) return true;
    return this.expandedValues().has(node.value);
  }

  protected isActive(node: TreeSelectNode): boolean {
    return !this.multiple() && this.selectedNode() === node;
  }

  protected isChecked(node: TreeSelectNode): boolean {
    if (!this.multiple()) return false;
    if (this.checkStrictly()) return this.checkedNodeSet().has(node.value);

    const leaves = this.tree().leaves.get(node) ?? [];
    const set = this.checkedLeafSet();
    return leaves.length > 0 && leaves.every((leaf) => set.has(leaf.value));
  }

  protected isIndeterminate(node: TreeSelectNode): boolean {
    if (!this.multiple() || this.checkStrictly() || !node.children.length) return false;
    const leaves = this.tree().leaves.get(node) ?? [];
    if (!leaves.length) return false;
    const set = this.checkedLeafSet();
    const checked = leaves.filter((leaf) => set.has(leaf.value)).length;
    return checked > 0 && checked < leaves.length;
  }

  protected isNodeDisabled(node: TreeSelectNode): boolean {
    return this.mergedDisabled() || node.disabled;
  }

  /** 搜索结果里只用于展示路径的祖先节点（不可勾选）。 */
  protected isFilterLocked(node: TreeSelectNode): boolean {
    const state = this.filterState();
    return !!state && !state.matched.has(node.value) && state.withMatchedDescendant.has(node.value);
  }

  protected isCheckboxDisabled(node: TreeSelectNode): boolean {
    if (this.isNodeDisabled(node) || this.isFilterLocked(node)) return true;
    const max = this.max();
    if (!this.multiple() || max <= 0 || this.isChecked(node)) return false;

    if (this.checkStrictly()) return this.selectedKeys().length >= max;
    const leaves = this.tree().leaves.get(node) ?? [node];
    const current = this.checkedLeafSet();
    const added = leaves.filter((leaf) => !current.has(leaf.value)).length;
    return current.size + added > max;
  }

  protected itemClasses(node: TreeSelectNode): string {
    const classes = ['t-tree__item'];
    if (this.isExpanded(node)) classes.push('t-tree__item--open');
    if (this.isActive(node)) classes.push('t-is-active');
    if (this.isNodeDisabled(node)) classes.push('t-is-disabled');

    const state = this.filterState();
    if (state) {
      if (state.matched.has(node.value)) classes.push('t-tree__item--matched');
      else if (state.withMatchedDescendant.has(node.value)) classes.push('t-tree__item--locked');
    }

    classes.push('t-tree__item--visible');
    return classes.join(' ');
  }

  protected labelClasses(node: TreeSelectNode): string {
    return ['t-tree__label', this.isActive(node) ? 't-is-active' : ''].filter(Boolean).join(' ');
  }

  protected checkboxLabelClasses(node: TreeSelectNode): string {
    return [
      't-checkbox',
      't-tree__label',
      this.isChecked(node) ? 't-is-checked' : '',
      this.isIndeterminate(node) ? 't-is-indeterminate' : '',
      this.isCheckboxDisabled(node) ? 't-is-disabled' : '',
    ]
      .filter(Boolean)
      .join(' ');
  }

  protected asTemplate(value: unknown): TemplateRef<unknown> | null {
    return isTemplateContent(value) ? value : null;
  }

  /** 弹层显隐来自 `TSelectInput`（点击 / 键盘 / 外部点击）。 */
  protected onPopup(event: SelectInputPopupVisibleChangeEvent): void {
    this.requestPopup(event.visible);
  }

  protected onInput(event: SelectInputInputChangeEvent): void {
    if (!this.isFilterable() || this.mergedDisabled() || this.mergedReadonly()) return;
    if (event.trigger === 'input' || event.trigger === 'clear') {
      if (this.inputValue() === undefined) this.innerKeyword.set(event.value);
    }
    if (event.trigger !== 'input') return;
    this.search.emit(event.value);
    if (!this.open()) this.requestPopup(true);
  }

  /** 当前值、数据项与下标交给调用方；之后按同一规则移除。 */
  protected onTagChange(event: SelectInputTagChangeEvent): void {
    if (event.trigger === 'clear' || !this.multiple()) return;
    if (this.mergedDisabled() || this.mergedReadonly()) return;
    const index = event.index;
    if (index === undefined || !Number.isInteger(index) || index < 0) return;
    const key = this.selectedKeys()[index];
    if (key === undefined) return;
    const node = this.tree().byValue.get(key);
    this.remove.emit({ value: node?.data ?? key, data: node?.data ?? null, index, e: event.e });
    this.removeValue(key, event.trigger === 'backspace' ? 'backspace' : 'tag-remove', event.e);
  }

  protected onClear(event: MouseEvent): void {
    if (this.mergedDisabled() || this.mergedReadonly()) return;
    this.clear.emit(event);
    const value: TreeSelectValue | undefined = this.multiple()
      ? []
      : this.valueType() === 'object'
        ? undefined
        : '';
    if (this.value() === undefined) this.innerValue.set(value);
    this.change.emit({ value, data: null, trigger: 'clear', e: event });
  }

  protected onFocus(event: FocusEvent): void {
    this.focus.emit({ value: this.currentValue(), e: event });
  }

  protected onBlur(event: SelectInputBlurEvent): void {
    this.blur.emit({ value: this.currentValue(), e: event.e, inputValue: event.inputValue });
  }

  protected selectNode(node: TreeSelectNode, event: Event): void {
    event.stopPropagation();
    if (this.multiple() || this.isNodeDisabled(node)) return;

    const value: TreeSelectValue = this.valueType() === 'object' ? node.data : node.value;
    if (this.value() === undefined) this.innerValue.set(value);
    this.change.emit({ value, data: node.data, trigger: 'check', e: event });
    this.requestPopup(false);
  }

  protected handleCheckboxClick(node: TreeSelectNode, event: MouseEvent): void {
    // 勾选态完全由 value 决定：阻止原生 checkbox 切换，避免受控值没更新时视觉与数据不一致
    event.preventDefault();
    event.stopPropagation();
    this.toggleCheck(node, event);
  }

  protected toggleExpand(node: TreeSelectNode, event: Event): void {
    event.stopPropagation();
    if (this.isNodeDisabled(node) || !node.children.length) return;

    const next = new Set(this.expandedValues());
    if (next.has(node.value)) next.delete(node.value);
    else next.add(node.value);
    this.expandedValues.set(next);
  }

  /** 统一的显隐提案入口：受控只发提案，非受控同步内部状态。 */
  private requestPopup(visible: boolean): void {
    if (this.mergedDisabled() || this.mergedReadonly()) return;
    if (visible === this.open()) return;

    if (this.popupVisible() === undefined) this.innerOpen.set(visible);
    if (visible && this.inputValue() === undefined) this.innerKeyword.set('');
    this.visibleChange.emit(visible);
    this.popupVisibleChange.emit(visible);
  }

  /** 打开面板时把已选节点的所有父级展开。 */
  private expandParentsOfSelected(): void {
    const tree = this.tree();
    const next = new Set(this.expandedValues());
    const nodes = this.multiple()
      ? this.selectedKeys()
          .map((key) => tree.byValue.get(key))
          .filter((node): node is TreeSelectNode => !!node)
      : this.selectedNode()
        ? [this.selectedNode() as TreeSelectNode]
        : [];

    for (const node of nodes) {
      for (const ancestor of node.pathNodes.slice(0, -1)) next.add(ancestor.value);
    }
    this.expandedValues.set(next);
  }

  private toggleCheck(node: TreeSelectNode, event?: MouseEvent): void {
    if (this.isCheckboxDisabled(node)) return;

    if (this.checkStrictly()) {
      const keys = [...this.selectedKeys()];
      const index = keys.indexOf(node.value);
      if (index >= 0) keys.splice(index, 1);
      else keys.push(node.value);
      this.commitMultiple(keys, index >= 0 ? 'uncheck' : 'check', node, event);
      return;
    }

    const leaves = new Set(this.checkedLeafSet());
    const nodeLeaves = this.tree().leaves.get(node) ?? [node];
    const checked = nodeLeaves.every((leaf) => leaves.has(leaf.value));

    if (!checked) {
      const max = this.max();
      const added = nodeLeaves.filter((leaf) => !leaves.has(leaf.value)).length;
      if (max > 0 && leaves.size + added > max) return;
      for (const leaf of nodeLeaves) leaves.add(leaf.value);
    } else {
      for (const leaf of nodeLeaves) leaves.delete(leaf.value);
    }

    this.commitMultiple(
      this.deriveKeysFromLeaves(leaves),
      checked ? 'uncheck' : 'check',
      node,
      event,
    );
  }

  private commitMultiple(
    keys: Array<string | number>,
    trigger: TreeSelectChangeTrigger,
    node?: TreeSelectNode,
    event?: Event,
  ): void {
    const uniqueKeys = [...new Set(keys)];
    const value = this.toEmittedValues(uniqueKeys);
    if (this.value() === undefined) this.innerValue.set(value);
    this.change.emit({ value, data: node?.data ?? null, trigger, e: event });
  }

  private toEmittedValues(keys: Array<string | number>): TreeSelectSingleValue[] {
    if (this.valueType() === 'object') {
      const tree = this.tree();
      return keys.map((key) => tree.byValue.get(key)?.data ?? key);
    }
    return keys;
  }

  /** 移除选中值里的某一项（标签关闭、折叠项关闭、外部回显关闭共用）。 */
  private removeAt(index: number, event?: MouseEvent): void {
    if (!this.multiple() || !Number.isInteger(index) || index < 0) return;
    if (this.mergedDisabled() || this.mergedReadonly()) return;
    const key = this.selectedKeys()[index];
    if (key === undefined) return;
    const node = this.tree().byValue.get(key);
    this.remove.emit({ value: node?.data ?? key, data: node?.data ?? null, index, e: event });
    this.removeValue(key, 'tag-remove', event);
  }

  private removeValue(
    key: string | number,
    trigger: TreeSelectChangeTrigger,
    event?: MouseEvent | KeyboardEvent,
  ): void {
    if (this.mergedDisabled() || this.mergedReadonly()) return;

    const node = this.tree().byValue.get(key);
    let nextKeys: Array<string | number>;

    if (this.checkStrictly() || !node) {
      nextKeys = this.selectedKeys().filter((item) => item !== key);
    } else {
      const leaves = new Set(this.checkedLeafSet());
      for (const leaf of this.tree().leaves.get(node) ?? []) leaves.delete(leaf.value);
      nextKeys = this.deriveKeysFromLeaves(leaves);
    }
    this.commitMultiple(nextKeys, trigger, node, event);
  }

  /** 由叶子勾选集合按 valueMode 推导对外暴露的 key。 */
  private deriveKeysFromLeaves(leaves: Set<string | number>): Array<string | number> {
    const tree = this.tree();
    const mode = this.valueMode();
    const result: Array<string | number> = [];

    const walk = (node: TreeSelectNode): void => {
      if (!node.children.length) {
        if (leaves.has(node.value)) result.push(node.value);
        return;
      }
      const nodeLeaves = tree.leaves.get(node) ?? [];
      const fully = nodeLeaves.length > 0 && nodeLeaves.every((leaf) => leaves.has(leaf.value));
      if (fully && mode === 'parentFirst') {
        result.push(node.value);
        return;
      }
      if (fully && mode === 'all') {
        this.collectSubtree(node, result);
        return;
      }
      for (const child of node.children) walk(child);
    };

    for (const root of tree.roots) walk(root);
    return result;
  }

  private collectSubtree(node: TreeSelectNode, out: Array<string | number>): void {
    out.push(node.value);
    for (const child of node.children) this.collectSubtree(child, out);
  }

  /** valueType=object 时把数据项换算回节点 key。 */
  private valueKeyOf(value: TreeSelectValue | undefined): string | number | undefined {
    if (value === undefined || value === null || value === '') return undefined;
    if (Array.isArray(value)) return undefined;
    if (typeof value === 'object') {
      return value[this.fieldKeys().value] as string | number | undefined;
    }
    return value;
  }
}
