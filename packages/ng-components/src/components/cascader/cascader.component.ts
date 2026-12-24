import { TConfigService, formatConfigText } from '../config-provider/config-provider.service';
import { InitialRender } from '../../_utils/initial-render';
import { useFormReadonly } from '../../_utils/form-readonly';
import { createControllableState } from '../../_utils/controllable-state';
import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, TemplateRef, ViewEncapsulation, afterRenderEffect, booleanAttribute, computed, contentChildren, effect, forwardRef, inject, input, numberAttribute, output, signal, untracked, viewChild } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import type { Content } from '../../_utils/content';
import type { InputOptions } from '../input/input-options';
import { TSelectInput } from '../select-input/select-input.component';
import { TCheckbox } from '../checkbox/checkbox.component';
import type { CheckboxChangeEvent } from '../checkbox/checkbox.types';
import type { SelectInputBlurEvent, SelectInputInputChangeEvent, SelectInputTagChangeEvent, SelectInputTagInputProps, SelectInputTagProps } from '../select-input/select-input.types';
import { mergePopupClassNames } from '../popup/popup.types';
import { TCascaderPanelBottom, TCascaderPanelTop, TCascaderValueDisplay } from './cascader-content.directives';
import { CASCADER_DEFAULT_KEYS, buildCascaderTree, pathLabel, searchLabel } from './cascader-tree';
import type { CascaderBlurEvent, CascaderChangeEvent, CascaderChangeSource, CascaderCheckProps, CascaderCollapsedItemsContext, CascaderColumnContext, CascaderColumnFilter, CascaderFocusEvent, CascaderItemValue, CascaderKeys, CascaderNode, CascaderOption, CascaderOptionContext, CascaderPopupProps, CascaderPopupVisibleChangeEvent, CascaderRemoveEvent, CascaderSelectInputProps, CascaderTemplate, CascaderValue, CascaderValueDisplayContext, CascaderValueMode } from './cascader.types';

let cascaderId = 0;
/** Level navigation and tree checking; SelectInput owns editor, tags and Popup lifecycle. */
@Component({
  selector: 't-cascader', standalone: true, hostDirectives: [InitialRender],
  imports: [NgTemplateOutlet, TSelectInput, TCheckbox], templateUrl: './cascader.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush, encapsulation: ViewEncapsulation.None,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => TCascader), multi: true }],
})
export class TCascader implements ControlValueAccessor {
  protected readonly globalConfig = inject(TConfigService);
  protected readonly resolvedEmpty = computed(() => this.empty() ?? this.globalConfig.config().cascader?.empty ?? '暂无数据');
  protected readonly resolvedLoadingText = computed(() => this.loadingText() ?? this.globalConfig.config().cascader?.loadingText ?? '加载中');
  protected readonly resolvedPlaceholder = computed(() => this.placeholder() ?? this.presentation().placeholder ?? this.globalConfig.config().cascader?.placeholder ?? '请选择');
  protected readonly resolvedLoadFailedText = computed(() => this.globalConfig.config().cascader?.loadFailedText ?? '加载失败，点击重试');
  protected readonly panelAriaLabel = computed(() => this.globalConfig.config().cascader?.optionsAriaLabel ?? '级联选项');
  /** 菜单级数文案，入参为从 0 开始的 level。 */
  protected levelAriaLabel(level: number): string {
    return formatConfigText(this.globalConfig.config().cascader?.levelAriaLabel ?? '第 {level} 级', { level: level + 1 });
  }
  /** @zh 级联选项数据 @en Cascader options @defaultValue [] */
  readonly options = input<CascaderOption[]>([]);
  /** @zh 受控选择值，full 模式使用完整路径数组 @en Controlled value; full mode uses complete paths @defaultValue undefined */
  readonly value = input<CascaderValue | undefined>();
  /** @zh 初始值，只读取一次 @en Initial value read once @defaultValue undefined */
  readonly defaultValue = input<CascaderValue | undefined>();
  /** @zh 字段名映射 @en Option field names @defaultValue {} */
  readonly keys = input<CascaderKeys>({});
  /** @zh 显示完整路径 @en Display the complete path @defaultValue true */
  readonly showAllLevels = input(true, { transform: booleanAttribute });
  /** @zh 可清空 @en Clearable @defaultValue false */
  readonly clearable = input(false, { transform: booleanAttribute });
  /** @zh 禁用 @en Disabled @defaultValue false */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** @zh 弹层挂载、样式、定位及事件白名单 @en Supported popup attachment, appearance, positioning and callbacks @defaultValue undefined */
  readonly popupProps = input<CascaderPopupProps | undefined>();
  /** @zh 尺寸 @en Size @defaultValue 'medium' @values small,medium,large */
  readonly size = input<'small' | 'medium' | 'large'>('medium');
  /** @zh 占位文案 @en Placeholder @defaultValue '请选择' */
  readonly placeholder = input<string | undefined>();
  /** @zh 空内容文字或模板 @en Empty text or template @defaultValue '暂无数据' */
  readonly empty = input<Content>();
  /** @zh 多选 @en Multiple @defaultValue false */
  readonly multiple = input(false, { transform: booleanAttribute });
  /** @zh 父子节点独立勾选 @en Check parents independently @defaultValue false */
  readonly checkStrictly = input(false, { transform: booleanAttribute });
  /** @zh 多选返回值模式 @en Multiple value mode @defaultValue 'onlyLeaf' @values onlyLeaf,parentFirst,all */
  readonly valueMode = input<CascaderValueMode>('onlyLeaf');
  /** @zh 多选叶子上限，0 不限 @en Maximum selected leaves, zero unlimited @defaultValue 0 */
  readonly max = input(0, { transform: numberAttribute });
  /** @zh 可搜索 @en Searchable @defaultValue false */
  readonly filterable = input(false, { transform: booleanAttribute });
  /** @zh 同步或异步过滤，节点含原始 data @en Sync or async filter receiving a node with original data @defaultValue undefined */
  readonly filter = input<((words: string, node: CascaderNode) => boolean | Promise<boolean>) | undefined>();
  /** @zh 选择后保留关键字 @en Keep keyword after selection @defaultValue true */
  readonly reserveKeyword = input(true, { transform: booleanAttribute });
  /** @zh 开启按需加载子项 @en Enable on-demand children loading @defaultValue true */
  readonly lazy = input(true, { transform: booleanAttribute });
  /** @zh 加载子项，节点包含原始 data 与旧选项字段 @en Load children from a node carrying original data and legacy option fields @defaultValue undefined */
  readonly load = input<((node: CascaderNode) => Promise<CascaderOption[]>) | undefined>();
  /** @zh 加载状态 @en Loading @defaultValue false */
  readonly loading = input(false, { transform: booleanAttribute });
  /** @zh 加载内容文字或模板 @en Loading text or template @defaultValue '加载中' */
  readonly loadingText = input<Content>();
  /** @zh 自动聚焦 @en Autofocus @defaultValue false */
  readonly autofocus = input(false, { transform: booleanAttribute });
  /** @zh 无边框 @en Borderless @defaultValue false */
  readonly borderless = input(false, { transform: booleanAttribute });
  /** @zh 只读，继承表单只读 @en Readonly including form context @defaultValue false */
  readonly readonly = input(false, { transform: booleanAttribute });
  /** @zh 复选框配置白名单，勾选态由级联管理 @en Supported Checkbox options; Cascader owns checking state @defaultValue undefined */
  readonly checkProps = input<CascaderCheckProps | undefined>();
  /** @zh 多选折叠数量，0 不折叠 @en Visible tag limit, zero disables collapse @defaultValue 0 */
  readonly minCollapsedNum = input(0);
  /** @zh 折叠标签区域模板 @en Collapsed tag area template @defaultValue undefined */
  readonly collapsedItems = input<TemplateRef<CascaderCollapsedItemsContext> | undefined>();
  /** @zh 列头文字或模板，支持按列过滤 @en Column header text or template with column filtering @defaultValue undefined */
  readonly columnHeader = input<CascaderTemplate<CascaderColumnContext> | undefined>();
  /** @zh 列尾文字或模板 @en Column footer text or template @defaultValue undefined */
  readonly columnFooter = input<CascaderTemplate<CascaderColumnContext> | undefined>();
  /** @zh 选项文字或模板，提供 onChange/onExpand @en Option text or template with onChange/onExpand @defaultValue undefined */
  readonly option = input<CascaderTemplate<CascaderOptionContext> | undefined>();
  /** @zh 输入配置白名单 @en Supported native editor options @defaultValue undefined */
  readonly inputProps = input<InputOptions | undefined>();
  /** @zh 输入展示配置，选择及面板归 Cascader 管理 @en SelectInput presentation options; Cascader owns state and panel @defaultValue undefined */
  readonly selectInputProps = input<CascaderSelectInputProps | undefined>();
  /** @zh 多选输入配置白名单 @en Supported tag editor options @defaultValue undefined */
  readonly tagInputProps = input<SelectInputTagInputProps | undefined>();
  /** @zh 标签样式及关闭配置 @en Tag appearance and close options @defaultValue undefined */
  readonly tagProps = input<SelectInputTagProps | undefined>();
  /** @zh 输入前标签 @en Input label @defaultValue undefined */
  readonly label = input<Content>();
  /** @zh 提示文字或模板 @en Tips text or template @defaultValue undefined */
  readonly tips = input<Content>();
  /** @zh 状态 @en Status @defaultValue 'default' @values default,success,warning,error */
  readonly status = input<'default' | 'success' | 'warning' | 'error'>('default');
  /** @zh 后缀文字或模板 @en Suffix text or template @defaultValue undefined */
  readonly suffix = input<Content>();
  /** @zh 前缀图标文字或模板 @en Prefix icon text or template @defaultValue undefined */
  readonly prefixIcon = input<Content>();
  /** @zh 后缀图标，覆盖默认箭头 @en Suffix icon overriding the default arrow @defaultValue undefined */
  readonly suffixIcon = input<Content>();
  /** @zh 受控面板显隐 @en Controlled popup visibility @defaultValue undefined */
  readonly popupVisible = input<boolean | undefined>();
  /** @zh 子层展开方式，不改变输入区 Popup 触发方式 @en Submenu expansion trigger independent of Popup trigger @defaultValue 'click' @values click,hover */
  readonly trigger = input<'click' | 'hover'>('click');
  /** @zh 输出末级值或完整路径 @en Emit terminal value or full path @defaultValue 'single' @values single,full */
  readonly valueType = input<'single' | 'full'>('single');
  /** @zh 自定义回显，优先于投影模板 @en Custom display overriding projected template @defaultValue undefined */
  readonly valueDisplay = input<CascaderTemplate<CascaderValueDisplayContext> | undefined>();
  /** @zh 面板顶部内容，优先于投影 @en Panel top content overriding projection @defaultValue undefined */
  readonly panelTopContent = input<Content>();
  /** @zh 面板底部内容，优先于投影 @en Panel bottom content overriding projection @defaultValue undefined */
  readonly panelBottomContent = input<Content>();

  /** @zh 选择值提案 @en Selected value proposal */
  readonly valueChange = output<CascaderValue | undefined>();
  /** @zh 选择变化上下文 @en Selection change context */
  readonly change = output<CascaderChangeEvent>();
  /** @zh 显隐提案 @en Visibility proposal */
  readonly popupVisibleChange = output<boolean>();
  /** @zh 显隐上下文 @en Visibility context */
  readonly popupVisibleChangeContext = output<CascaderPopupVisibleChangeEvent>();
  /** @zh 聚焦整个控件 @en Entering the composite focus boundary */
  readonly focus = output<CascaderFocusEvent>();
  /** @zh 离开控件和面板 @en Leaving the editor and own panel */
  readonly blur = output<CascaderBlurEvent>();
  /** @zh 标签移除提案 @en Tag removal proposal */
  readonly remove = output<CascaderRemoveEvent>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly editor = viewChild<TSelectInput>('editor');
  protected readonly panelId = `t-cascader-panel-${++cascaderId}`;
  private readonly state = createControllableState(this.value, () => this.defaultValue());
  private readonly popupState = createControllableState(this.popupVisible, () => false);
  private readonly formReadonly = useFormReadonly(this.readonly);
  private readonly formsDisabled = signal(false);
  protected readonly keyword = signal('');
  private readonly expandedValues = signal<CascaderItemValue[]>([]);
  protected readonly activeValue = signal<CascaderItemValue | null>(null);
  private readonly loadedChildren = signal(new Map<CascaderOption, CascaderOption[]>());
  private readonly loadingOptions = signal(new Set<CascaderOption>());
  private readonly loadedEmpty = signal(new Set<CascaderOption>());
  private readonly loadErrors = signal(new Set<CascaderOption>());
  private readonly columnFilters = signal(new Map<number, CascaderColumnFilter>());
  private readonly filtered = signal<CascaderNode[]>([]);
  protected readonly filtering = signal(false);
  private readonly revision = signal(0);
  private generation = 0;
  private interactionEpoch = 0;
  private destroyed = false;
  private readonly pendingChecks = new Set<CascaderOption>();
  private readonly scrollTimers = new Map<HTMLElement, ReturnType<typeof setTimeout>>();
  private onChange: (value: CascaderValue | undefined) => void = () => {};
  private onTouched: () => void = () => {};
  private readonly valueTemplates = contentChildren(TCascaderValueDisplay);
  private readonly topTemplates = contentChildren(TCascaderPanelTop);
  private readonly bottomTemplates = contentChildren(TCascaderPanelBottom);
  protected readonly displayNode = computed(() => this.valueDisplay() ?? this.valueTemplates()[0]?.template);
  protected readonly topNode = computed(() => this.panelTopContent() ?? this.topTemplates()[0]?.template);
  protected readonly bottomNode = computed(() => this.panelBottomContent() ?? this.bottomTemplates()[0]?.template);
  protected readonly presentation = computed(() => this.selectInputProps() ?? {});
  protected readonly inputOptions = computed(() => ({ ...this.presentation().inputProps, ...this.inputProps() }));
  protected readonly tagInputOptions = computed(() => ({ ...this.presentation().tagInputProps, ...this.tagInputProps() }));
  protected readonly tagOptions = computed(() => ({ ...this.tagInputOptions().tagProps, ...this.presentation().tagProps, ...this.tagProps() }));
  protected readonly mergedDisabled = computed(() => this.disabled() || this.formsDisabled() || !!this.presentation().disabled || !!this.inputOptions().disabled || this.multiple() && (!!this.tagInputOptions().disabled || !!this.tagInputOptions().inputProps?.disabled));
  protected readonly mergedReadonly = computed(() => this.formReadonly() || !!this.presentation().readonly || !!this.inputOptions().readonly || this.multiple() && (!!this.tagInputOptions().readonly || !!this.tagInputOptions().inputProps?.readonly));
  protected readonly popupOptions = computed<CascaderPopupProps>(() => {
    const p = { ...this.presentation().popupProps, ...this.popupProps() };
    return { ...p, overlayClassName: mergePopupClassNames('t-cascader__popup', p.overlayClassName), onVisibleChange: undefined };
  });
  protected readonly open = computed(() => !this.mergedDisabled() && !this.mergedReadonly() && !this.popupOptions().disabled && this.popupState.current());
  protected readonly fieldKeys = computed(() => ({ ...CASCADER_DEFAULT_KEYS, ...this.keys() }));
  protected readonly tree = computed(() => buildCascaderTree(this.options(), this.fieldKeys(), this.loadedChildren()));
  protected readonly isFilterable = computed(() => this.filterable() || !!this.filter());
  protected readonly isFiltering = computed(() => this.isFilterable() && !!this.keyword().trim());
  protected readonly currentValue = this.state.current;
  protected readonly selectedKeys = computed(() => this.decode(this.currentValue()));
  protected readonly selectedTags = computed(() => this.selectedKeys().map(value => {
    const node = this.tree().byValue.get(value);
    return { value, label: node ? this.showAllLevels() ? pathLabel(node) : node.label : String(value) };
  }));
  protected readonly displaySelection = computed(() => this.multiple() ? this.selectedTags() : this.selectedTags()[0]);
  protected readonly selectedOptions = computed(() => this.selectedKeys().map(value => this.tree().byValue.get(value)?.option ?? { [this.fieldKeys().value]: value }));
  protected readonly collapseLimit = computed(() => Number.isFinite(this.minCollapsedNum()) && this.minCollapsedNum() > 0 ? Math.floor(this.minCollapsedNum()) : 0);
  protected readonly sizeValue = computed(() => this.presentation().size ?? this.size());
  private readonly checkedLeaves = computed(() => {
    const result = new Set<CascaderItemValue>();
    for (const key of this.selectedKeys()) {
      const node = this.tree().byValue.get(key);
      if (!node) result.add(key); else for (const leaf of this.tree().leaves.get(node) ?? []) if (!leaf.disabled || leaf === node) result.add(leaf.value);
    }
    return result;
  });
  private readonly rawMenus = computed(() => {
    const menus: { nodes: CascaderNode[]; level: number; owner: CascaderOption | CascaderOption[] }[] = [{ nodes: this.tree().roots, level: 0, owner: this.options() }];
    let parent: CascaderNode | null = null;
    for (const key of this.expandedValues()) {
      const node = this.tree().byValue.get(key);
      if (!node || node.parent !== parent) break;
      parent = node;
      if (node.children.length) menus.push({ nodes: node.children, level: node.level + 1, owner: node.option });
    }
    return menus;
  });
  protected readonly menus = computed(() => {
    const filters = this.columnFilters(), menus = [];
    for (const menu of this.rawMenus()) {
      const filter = filters.get(menu.level);
      const nodes = menu.nodes.filter(node => { try { return typeof filter === 'function' ? filter(node.option, menu.level) : !filter?.trim() || node.label.toLowerCase().includes(filter.trim().toLowerCase()); } catch { return false; } });
      menus.push({ ...menu, nodes, context: this.columnContext(menu.level, menu.nodes, nodes) });
      const expanded = this.expandedValues()[menu.level];
      if (expanded !== undefined && !nodes.some(node => node.value === expanded)) break;
    }
    return menus;
  });
  protected readonly filteredNodes = this.filtered.asReadonly();
  protected readonly visibleNodes = computed(() => this.isFiltering() ? this.filteredNodes() : this.menus().flatMap(menu => menu.nodes));
  protected readonly displayContext = computed<CascaderValueDisplayContext>(() => ({ $implicit: this.currentValue(), value: this.currentValue(), displayValue: this.multiple() ? this.selectedTags().map(o => o.label) : this.selectedTags()[0]?.label, selectedOptions: this.selectedOptions(), onClose: index => this.removeSelectedAt(index) }));
  protected readonly collapsedContext = computed<CascaderCollapsedItemsContext>(() => {
    const values = this.selectedOptions(), limit = this.collapseLimit();
    return { $implicit: values, value: values, collapsedSelectedItems: limit ? values.slice(limit) : [], count: limit ? Math.max(0, values.length - limit) : 0, onClose: ({ index, e }) => { if (limit && Number.isInteger(index) && index >= 0 && index < values.length - limit) this.removeSelectedAt(limit + index, e); } };
  });

  constructor() {
    effect(() => {
      this.options(); this.keys(); this.load(); this.lazy();
      untracked(() => { this.generation++; this.pendingChecks.clear(); this.loadedChildren.set(new Map()); this.loadingOptions.set(new Set()); this.loadedEmpty.set(new Set()); this.loadErrors.set(new Set()); this.columnFilters.set(new Map()); });
    });
    effect(cleanup => {
      const words = this.keyword().trim(), filter = this.filter(), tree = this.tree(), parent = this.checkStrictly() || this.multiple() && this.valueMode() === 'parentFirst';
      const enabled = this.isFiltering(); let live = true; cleanup(() => { live = false; });
      const nodes = tree.nodes.filter(node => parent || !this.isNodeExpandable(node));
      if (!enabled) { this.filtered.set([]); this.filtering.set(false); return; }
      const results = nodes.map(node => { try { return filter ? filter(words, this.callbackNode(node)) : searchLabel(node).toLowerCase().includes(words.toLowerCase()); } catch { return false; } });
      if (!results.some(result => result && typeof (result as Promise<boolean>).then === 'function')) { this.filtered.set(nodes.filter((_, i) => !!results[i])); this.filtering.set(false); return; }
      this.filtered.set([]); this.filtering.set(true);
      void Promise.all(results.map(result => Promise.resolve(result).catch(() => false))).then(matches => { if (live && !this.destroyed) { this.filtered.set(nodes.filter((_, i) => !!matches[i])); this.filtering.set(false); } });
    });
    let previous = false;
    effect(() => {
      const open = this.open();
      untracked(() => {
        if (open && !previous) { const node = this.tree().byValue.get(this.selectedKeys()[0]); this.expandedValues.set(node ? node.pathNodes.filter(item => item.children.length).map(item => item.value) : []); this.columnFilters.set(new Map()); }
        if (!open) { this.interactionEpoch++; this.activeValue.set(null); this.pendingChecks.clear(); this.clearScrollTimers(); if (!this.reserveKeyword()) this.keyword.set(''); }
      }); previous = open;
    });
    effect(() => {
      const nodes = this.visibleNodes(), open = this.open(); this.selectedKeys();
      untracked(() => { if (open && !nodes.some(node => node.value === this.activeValue() && !this.navigationDisabled(node))) this.activeValue.set(nodes.find(node => this.selectedKeys().includes(node.value) && !this.navigationDisabled(node))?.value ?? nodes.find(node => !this.navigationDisabled(node))?.value ?? null); });
    });
    afterRenderEffect(() => {
      this.revision(); this.open(); this.activeValue(); this.currentValue(); this.keyword(); this.menus(); this.filteredNodes(); this.loading(); this.filtering();
      const input = this.host.nativeElement.querySelector('input.t-input__inner');
      if (input) { input.setAttribute('aria-haspopup', 'tree'); input.setAttribute('aria-controls', this.panelId); const active = this.activeValue(), node = active === null ? undefined : this.tree().byValue.get(active); if (this.open() && node && !this.loading() && !this.filtering() && this.visibleNodes().includes(node)) input.setAttribute('aria-activedescendant', this.nodeId(node)); else input.removeAttribute('aria-activedescendant'); }
      untracked(() => { this.editor()?.update(); const node = this.activeValue() === null ? undefined : this.tree().byValue.get(this.activeValue()!); if (this.open() && node) { const row = this.getOverlay()?.querySelector<HTMLElement>('#' + this.nodeId(node)), list = row?.closest<HTMLElement>('.t-cascader__menu'); if (row && list) { if (row.offsetTop < list.scrollTop) list.scrollTop = row.offsetTop; else if (row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = row.offsetTop + row.offsetHeight - list.clientHeight; } } });
    });
    this.destroyRef.onDestroy(() => { this.destroyed = true; this.generation++; this.pendingChecks.clear(); this.clearScrollTimers(); });
  }

  writeValue(value: CascaderValue | null | undefined): void { if (!this.destroyed) this.state.write(value ?? undefined); }
  registerOnChange(fn: typeof this.onChange): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }
  setDisabledState(disabled: boolean): void { this.formsDisabled.set(disabled); }
  focusInput(): void { if (!this.destroyed && !this.mergedDisabled()) this.editor()?.focusInput(); }
  update(): void { if (!this.destroyed) this.editor()?.update(); }
  getOverlay(): HTMLElement | null { return this.editor()?.overlayElement ?? null; }
  protected asTemplate(value: unknown): TemplateRef<unknown> | null { return value instanceof TemplateRef ? value : null; }
  protected nodeId(node: CascaderNode): string { return `${this.panelId}-node-${this.tree().nodes.indexOf(node)}`; }
  private canEdit(): boolean { return !this.destroyed && !this.mergedDisabled() && !this.mergedReadonly(); }
  private isCurrent(node: CascaderNode): boolean { return this.tree().byValue.get(node.value)?.option === node.option; }
  private primitive(value: unknown): value is CascaderItemValue { return typeof value === 'string' || typeof value === 'bigint' || typeof value === 'number' && Number.isFinite(value); }
  private keyOf(value: CascaderValue | undefined): CascaderItemValue | undefined { if (this.primitive(value)) return value; if (Array.isArray(value)) return this.keyOf(value[value.length - 1]); if (value && typeof value === 'object') { const key = value[this.fieldKeys().value]; return this.primitive(key) ? key : undefined; } return undefined; }
  private decode(value: CascaderValue | undefined): CascaderItemValue[] {
    const items = this.multiple() ? Array.isArray(value) ? value : value === undefined ? [] : [value] : [value];
    return [...new Set(items.map(item => this.keyOf(item)).filter((key): key is CascaderItemValue => key !== undefined))];
  }
  private encode(keys: CascaderItemValue[]): CascaderValue | undefined {
    const values: CascaderValue[] = keys.map(key => this.valueType() === 'full' ? this.tree().byValue.get(key)?.pathNodes.map(node => node.value) ?? [key] : key);
    return this.multiple() ? values : values[0];
  }
  private callbackNode(node: CascaderNode): CascaderNode { return Object.assign({}, node.option, node); }
  protected onPopup(context: CascaderPopupVisibleChangeEvent): void { this.requestPopup(context.visible, context); }
  private requestPopup(visible: boolean, context: CascaderPopupVisibleChangeEvent): void {
    if (this.destroyed || visible && (!this.canEdit() || this.popupOptions().disabled) || visible === this.open()) return;
    this.popupState.set(visible); this.popupVisibleChange.emit(visible);
    if (!this.destroyed) this.popupVisibleChangeContext.emit({ ...context, visible });
    if (!this.destroyed) (this.popupProps()?.onVisibleChange ?? this.presentation().popupProps?.onVisibleChange)?.(visible, context);
  }
  protected onInput(context: SelectInputInputChangeEvent): void { if (!this.canEdit()) return; this.keyword.set(context.value); if (!this.open()) this.requestPopup(true, { visible: true, trigger: 'input', e: context.e as KeyboardEvent }); }
  protected onFocus(e: FocusEvent): void { if (!this.destroyed) this.focus.emit({ value: this.currentValue(), e }); }
  protected onBlur(context: SelectInputBlurEvent): void { if (!this.destroyed) { this.onTouched(); if (!this.destroyed) this.blur.emit({ value: this.currentValue(), inputValue: context.inputValue, e: context.e }); } }
  protected onTag(context: SelectInputTagChangeEvent): void { if (context.trigger !== 'clear' && context.index !== undefined) this.removeSelectedAt(context.index, context.e); }
  protected clearValue(e: MouseEvent): void { if (!this.canEdit() || !(this.clearable() || this.presentation().clearable)) return; this.commit([], 'clear', undefined, e); this.requestPopup(false, { visible: false, trigger: 'clear', e }); }
  private commit(keys: CascaderItemValue[], source: CascaderChangeSource, node?: CascaderNode, e?: Event): void {
    if (!this.canEdit()) return;
    const next = [...new Set(keys)], old = this.selectedKeys(); if (next.length === old.length && next.every((key, i) => key === old[i])) return;
    const value = this.encode(next); this.state.set(value); this.onChange(value);
    if (this.destroyed) return; this.valueChange.emit(value);
    if (!this.destroyed) this.change.emit({ value, source, node, option: node?.option, e });
  }
  protected isNodeExpandable(node: CascaderNode): boolean { return !!node.children.length || this.lazy() && !!this.load() && !this.isExplicitLeaf(node) && !this.loadedEmpty().has(node.option); }
  private isExplicitLeaf(node: CascaderNode): boolean { return node.option['leaf'] === true || node.option['isLeaf'] === true; }
  protected isExpanded(node: CascaderNode): boolean { return this.isNodeExpandable(node) && this.expandedValues()[node.level] === node.value; }
  protected isNodeLoading(node: CascaderNode): boolean { return this.loadingOptions().has(node.option); }
  protected isLoadError(node: CascaderNode): boolean { return this.loadErrors().has(node.option); }
  private selectableLeaves(node: CascaderNode): CascaderNode[] { return (this.tree().leaves.get(node) ?? []).filter(item => !item.disabled); }
  protected isOptionChecked(node: CascaderNode): boolean {
    if (!this.multiple() || this.checkStrictly()) return this.selectedKeys().includes(node.value);
    const leaves = node.disabled ? this.tree().leaves.get(node) ?? [] : this.selectableLeaves(node);
    return leaves.length > 0 && leaves.every(leaf => this.checkedLeaves().has(leaf.value));
  }
  protected isOptionIndeterminate(node: CascaderNode): boolean { if (!this.multiple() || this.checkStrictly() || this.isOptionChecked(node)) return false; return this.selectableLeaves(node).some(leaf => this.checkedLeaves().has(leaf.value)); }
  private limit(): number { const max = this.max(); return Number.isFinite(max) && max > 0 ? Math.floor(max) : 0; }
  private navigationDisabled(node: CascaderNode): boolean { return node.disabled || this.loading() || this.filtering(); }
  protected isOptionDisabled(node: CascaderNode): boolean {
    if (!this.canEdit() || this.navigationDisabled(node) || this.multiple() && (this.checkProps()?.disabled || this.checkProps()?.readonly)) return true;
    if (!this.multiple() || this.isOptionChecked(node) || !this.limit()) return false;
    if (this.checkStrictly()) return this.selectedKeys().length >= this.limit();
    const added = this.selectableLeaves(node).filter(leaf => !this.checkedLeaves().has(leaf.value)).length;
    return this.checkedLeaves().size + added > this.limit();
  }
  protected itemClasses(node: CascaderNode): string { return ['t-cascader__item', `t-size-${this.sizeValue() === 'small' ? 's' : this.sizeValue() === 'large' ? 'l' : 'm'}`, this.isNodeExpandable(node) ? 't-cascader__item--with-icon' : 't-cascader__item--leaf', this.isExpanded(node) ? 't-is-expanded' : '', this.isOptionChecked(node) ? 't-is-selected' : '', this.navigationDisabled(node) ? 't-is-disabled' : '', this.activeValue() === node.value ? 't-cascader__item--active' : ''].filter(Boolean).join(' '); }
  protected optionContext(node: CascaderNode, index: number): CascaderOptionContext { return { $implicit: node.option, item: node.option, node, index, onChange: () => this.choose(node), onExpand: () => this.expand(node) }; }
  protected columnContext(level: number, options: CascaderNode[], filtered: CascaderNode[]): CascaderColumnContext { return { $implicit: options.map(n => n.option), panelIndex: level, options: options.map(n => n.option), filteredOptions: filtered.map(n => n.option), onFilter: filter => { if (!this.canEdit()) return; this.columnFilters.update(map => { const next = new Map([...map].filter(([index]) => index <= level)); next.set(level, filter); return next; }); this.expandedValues.update(values => values.slice(0, level + 1)); } }; }
  protected labelParts(node: CascaderNode): { text: string; match: boolean }[] {
    const text = this.isFiltering() ? searchLabel(node) : node.label, word = this.keyword().trim(); if (!this.isFiltering() || !word) return [{ text, match: false }];
    const result = []; let i = 0;
    while (i < text.length) { const found = text.toLowerCase().indexOf(word.toLowerCase(), i); if (found < 0) { result.push({ text: text.slice(i), match: false }); break; } if (found > i) result.push({ text: text.slice(i, found), match: false }); result.push({ text: text.slice(found, found + word.length), match: true }); i = found + word.length; } return result;
  }
  protected pickOption(node: CascaderNode, e?: Event): void {
    if (!this.canEdit() || !this.isCurrent(node) || this.navigationDisabled(node)) return;
    if (e?.type === 'click' && e.target instanceof Element && e.target.closest('button, input, a, t-checkbox')) return;
    this.activeValue.set(node.value);
    if (!this.isFiltering() && this.isNodeExpandable(node)) { this.expand(node); if (this.checkStrictly() && !this.multiple()) this.choose(node, e, false); return; }
    this.choose(node, e);
  }
  protected hoverOption(node: CascaderNode): void { if (!this.canEdit() || !this.isCurrent(node) || this.navigationDisabled(node)) return; this.activeValue.set(node.value); if (this.trigger() === 'hover' && !this.isFiltering() && this.isNodeExpandable(node)) this.expand(node, false); }
  private expand(node: CascaderNode, selectEmpty = true): void {
    if (!this.canEdit() || !this.isCurrent(node) || this.navigationDisabled(node)) return;
    if (!this.isNodeExpandable(node)) return;
    this.expandedValues.set(node.pathNodes.map(n => n.value));
    this.columnFilters.update(filters => new Map([...filters].filter(([index]) => index <= node.level)));
    if (!node.children.length) void this.loadChildren(node, selectEmpty);
  }
  private choose(node: CascaderNode, e?: Event, close = true): void {
    if (!this.isCurrent(node) || this.isOptionDisabled(node)) return;
    if (!this.checkStrictly() && this.isNodeExpandable(node) && !node.children.length) { if (this.multiple()) this.pendingChecks.add(node.option); this.expand(node); return; }
    if (this.multiple()) this.toggleCheck(node, e);
    else { if (!this.checkStrictly() && this.isNodeExpandable(node)) { this.expand(node); return; } this.commit([node.value], 'check', node, e); if (close) this.requestPopup(false, { visible: false, trigger: 'select', e: e as MouseEvent }); }
    if (!this.reserveKeyword()) this.keyword.set('');
  }
  protected onCheck(node: CascaderNode, context: CheckboxChangeEvent): void { this.choose(node, context.event); if (!this.destroyed) this.checkProps()?.onChange?.(context); }
  private toggleCheck(node: CascaderNode, e?: Event): void {
    const checked = this.isOptionChecked(node);
    if (this.checkStrictly()) { const set = new Set(this.selectedKeys()); if (checked) set.delete(node.value); else set.add(node.value); this.commit([...set], checked ? 'uncheck' : 'check', node, e); return; }
    const leaves = new Set(this.checkedLeaves()); for (const leaf of this.selectableLeaves(node)) { if (checked) leaves.delete(leaf.value); else leaves.add(leaf.value); }
    this.commit(this.derive(leaves), checked ? 'uncheck' : 'check', node, e);
  }
  private derive(leaves: Set<CascaderItemValue>): CascaderItemValue[] {
    const result: CascaderItemValue[] = [], mode = this.valueMode();
    const walk = (node: CascaderNode) => {
      if (!node.children.length) { if (leaves.has(node.value)) result.push(node.value); return; }
      const eligible = this.selectableLeaves(node), fully = eligible.length > 0 && eligible.every(leaf => leaves.has(leaf.value));
      if (!node.disabled && fully && mode !== 'onlyLeaf') { result.push(node.value); if (mode === 'parentFirst') { for (const leaf of this.tree().leaves.get(node) ?? []) if (leaf.disabled && leaves.has(leaf.value)) result.push(leaf.value); return; } }
      for (const child of node.children) walk(child);
    };
    this.tree().roots.forEach(walk);
    for (const key of leaves) if (!this.tree().byValue.has(key)) result.push(key);
    return result;
  }
  private removeSelectedAt(index: number, e?: Event): void {
    if (!this.canEdit() || !this.multiple() || !Number.isInteger(index) || index < 0 || this.tagOptions().disabled || this.tagOptions().closable === false) return;
    const key = this.selectedKeys()[index]; if (key === undefined) return;
    const node = this.tree().byValue.get(key), encoded = this.encode([key]); this.remove.emit({ value: this.multiple() && Array.isArray(encoded) ? encoded[0] : key, node, e }); if (this.destroyed) return;
    if (this.checkStrictly() || !node || node.disabled) this.commit(this.selectedKeys().filter(value => value !== key), 'uncheck', node, e);
    else { const leaves = new Set(this.checkedLeaves()); for (const leaf of this.selectableLeaves(node)) leaves.delete(leaf.value); this.commit(this.derive(leaves), 'uncheck', node, e); }
  }
  private async loadChildren(node: CascaderNode, selectEmpty: boolean): Promise<void> {
    const load = this.load(), option = node.option, generation = this.generation, epoch = this.interactionEpoch;
    if (!load || this.loadingOptions().has(option) || this.destroyed) return;
    this.loadingOptions.update(set => new Set(set).add(option)); this.loadErrors.update(set => { const next = new Set(set); next.delete(option); return next; });
    const valid = () => !this.destroyed && generation === this.generation && this.tree().byValue.get(node.value)?.option === option;
    try {
      const children = await load(this.callbackNode(node)); if (!valid()) return;
      if (!Array.isArray(children)) throw Error('Cascader load must resolve an array');
      if (children.length) this.loadedChildren.update(map => new Map(map).set(option, children));
      else this.loadedEmpty.update(set => new Set(set).add(option));
      if (epoch === this.interactionEpoch && this.open() && this.canEdit() && this.expandedValues()[node.level] === node.value && (this.pendingChecks.has(option) || !children.length && selectEmpty)) this.choose(this.tree().byValue.get(node.value)!, undefined);
    } catch { if (valid()) this.loadErrors.update(set => new Set(set).add(option)); }
    finally { if (valid()) { this.pendingChecks.delete(option); this.loadingOptions.update(set => { const next = new Set(set); next.delete(option); return next; }); } }
  }
  protected handleKeydown(e: KeyboardEvent): void {
    if (!this.canEdit() || e.defaultPrevented || e.isComposing || e.keyCode === 229 || e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.target !== this.host.nativeElement.querySelector('input.t-input__inner')) return;
    if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Home', 'End', ' '].includes(e.key)) return;
    if (e.key === ' ' && this.isFilterable()) return;
    if (this.isFiltering() && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) return;
    e.preventDefault(); e.stopPropagation(); if (!this.open()) { this.requestPopup(true, { visible: true, trigger: 'keydown', e }); return; }
    const node = this.activeValue() === null ? undefined : this.tree().byValue.get(this.activeValue()!);
    if (e.key === ' ' && node) { this.choose(node, e); return; }
    if (e.key === 'ArrowRight' && node && !this.isFiltering()) { this.expand(node, false); const child = node.children.find(n => !this.navigationDisabled(n)); if (child) this.activeValue.set(child.value); return; }
    if (e.key === 'ArrowLeft' && node && !this.isFiltering()) { if (node.parent) { this.expandedValues.set(node.parent.pathNodes.slice(0, -1).map(n => n.value)); this.activeValue.set(node.parent.value); } return; }
    const nodes = (this.isFiltering() ? this.filteredNodes() : this.menus().find(menu => menu.level === (node?.level ?? 0))?.nodes ?? []).filter(n => !this.navigationDisabled(n)); if (!nodes.length) return;
    const index = nodes.findIndex(n => n.value === node?.value), next = e.key === 'Home' ? 0 : e.key === 'End' ? nodes.length - 1 : (index + (e.key === 'ArrowUp' ? -1 : 1) + nodes.length) % nodes.length; this.activeValue.set(nodes[next].value);
  }
  protected onEnter(e: KeyboardEvent): void { if (!this.canEdit() || e.defaultPrevented || e.isComposing || e.keyCode === 229 || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return; e.preventDefault(); if (!this.open()) { this.requestPopup(true, { visible: true, trigger: 'keydown', e }); return; } const node = this.activeValue() === null ? undefined : this.tree().byValue.get(this.activeValue()!); if (node) this.pickOption(node, e); }
  private clearScrollTimers(): void { for (const timer of this.scrollTimers.values()) clearTimeout(timer); this.scrollTimers.clear(); }
  protected onMenuScroll(e: Event): void {
    if (this.destroyed || !this.open()) return;
    const element = e.target as HTMLElement; clearTimeout(this.scrollTimers.get(element)); this.scrollTimers.delete(element);
    this.popupOptions().onScroll?.({e});
    if (this.destroyed || !this.open() || element.scrollHeight <= element.clientHeight || Math.abs(element.scrollTop + element.clientHeight - element.scrollHeight) >= 1) return;
    this.scrollTimers.set(element, setTimeout(() => { this.scrollTimers.delete(element); if (!this.destroyed && this.open() && element.isConnected && Math.abs(element.scrollTop + element.clientHeight - element.scrollHeight) < 1) this.popupOptions().onScrollToBottom?.({e}); }, 100));
  }
}
