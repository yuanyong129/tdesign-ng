import { TConfigService } from '../config-provider/config-provider.service';
import { InitialRender } from '../../_utils/initial-render';
import { useFormReadonly } from '../../_utils/form-readonly';
import { createControllableState } from '../../_utils/controllable-state';
import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, TemplateRef, ViewEncapsulation, afterRenderEffect, booleanAttribute, computed, effect, forwardRef, inject, input, output, signal, untracked, viewChild } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { TSelectInput } from '../select-input/select-input.component';
import type { InputOptions } from '../input/input-options';
import type { Content } from '../../_utils/content';
import type { SelectInputInputChangeEvent, SelectInputPopupVisibleChangeEvent, SelectInputTagChangeEvent, SelectInputTagInputProps, SelectInputTagProps } from '../select-input/select-input.types';
import { mergePopupClassNames } from '../popup/popup.types';
import { SelectChangeEvent, SelectCollapsedItemsContext, SelectEnterEvent, SelectInputProps, SelectKeys, SelectMultipleValue, SelectOption, SelectOptionInput, SelectOptionObj, SelectPopupProps, SelectPrimitive, SelectRemoveEvent, SelectScroll, SelectSingleValue, SelectSize, SelectStatus, SelectValue, SelectValueChangeTrigger, SelectValueDisplayContext, isSelectOptionGroup } from './select.types';

interface OptionView extends SelectOptionObj { raw: SelectOption; id: number; }
type Row = { id: string; option?: OptionView; label?: string; divider?: boolean; create?: boolean; };
let selectId = 0;
const primitive = (value: unknown): value is SelectPrimitive => ['string', 'number', 'boolean', 'bigint'].includes(typeof value);

/** Selection and option navigation; SelectInput owns the editor and Popup lifecycle. */
@Component({
  selector: 't-select', standalone: true, hostDirectives: [InitialRender],
  imports: [TSelectInput, NgTemplateOutlet], templateUrl: './select.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush, encapsulation: ViewEncapsulation.None,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => TSelect), multi: true }],
})
export class TSelect implements ControlValueAccessor {
  protected readonly globalConfig = inject(TConfigService);
  protected readonly resolvedEmpty = computed(() => this.empty() ?? this.globalConfig.config().select?.empty ?? '暂无数据');
  protected readonly resolvedLoadingText = computed(() => this.loadingText() ?? this.globalConfig.config().select?.loadingText ?? '加载中');
  protected readonly resolvedPlaceholder = computed(() => this.placeholder() ?? this.presentation().placeholder ?? this.globalConfig.config().select?.placeholder ?? '请选择');
  /** @zh 已选值，显式绑定只发提案 @en Controlled selected value; actions emit proposals @defaultValue undefined */
  readonly value = input<SelectSingleValue | SelectMultipleValue | undefined>();
  /** @zh 初始选择值，只读取一次 @en Initial selected value, read once @defaultValue undefined */
  readonly defaultValue = input<SelectSingleValue | SelectMultipleValue | undefined>();
  /** @zh 选项列表，支持原始值、对象与分组 @en Primitive, object and grouped options @defaultValue [] */
  readonly options = input<SelectOptionInput[]>([]);
  /** @zh 多选 @en Multiple selection @defaultValue false */
  readonly multiple = input(false, { transform: booleanAttribute });
  /** @zh 可搜索 @en Searchable editor @defaultValue false */
  readonly filterable = input(false, { transform: booleanAttribute });
  /** @zh 自定义同步或异步过滤，返回 false 隐藏 @en Synchronous or asynchronous option filter @defaultValue undefined */
  readonly filter = input<((words: string, option: SelectOption) => boolean | Promise<boolean>) | undefined>();
  /** @zh 可清空 @en Clearable @defaultValue false */
  readonly clearable = input(false, { transform: booleanAttribute });
  /** @zh 可创建新选项 @en Allow creating options @defaultValue false */
  readonly creatable = input(false, { transform: booleanAttribute });
  /** @zh 禁用 @en Disabled @defaultValue false */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** @zh 只读 @en Readonly @defaultValue false */
  readonly readonly = input(false, { transform: booleanAttribute });
  protected readonly formReadonly = useFormReadonly(this.readonly);
  /** @zh 加载中 @en Loading @defaultValue false */
  readonly loading = input(false, { transform: booleanAttribute });
  /** @zh 加载提示文字或模板 @en Loading text or template @defaultValue '加载中' */
  readonly loadingText = input<Content>();
  /** @zh 空内容文字或模板 @en Empty text or template @defaultValue '暂无数据' */
  readonly empty = input<Content>();
  /** @zh 占位文字 @en Placeholder @defaultValue undefined */
  readonly placeholder = input<string | undefined>();
  /** @zh 尺寸 @en Size @defaultValue 'medium' @values small,medium,large */
  readonly size = input<SelectSize>('medium');
  /** @zh 状态 @en Status @defaultValue 'default' @values default,success,warning,error */
  readonly status = input<SelectStatus>('default');
  /** @zh 提示文字或模板 @en Tips text or template @defaultValue undefined */
  readonly tips = input<Content>();
  /** @zh 标签文字或模板 @en Label text or template @defaultValue undefined */
  readonly label = input<Content>();
  /** @zh 显示箭头 @en Show arrow @defaultValue true */
  readonly showArrow = input(true, { transform: booleanAttribute });
  /** @zh 无边框 @en Borderless @defaultValue false */
  readonly borderless = input(false, { transform: booleanAttribute });
  /** @zh 自动聚焦 @en Autofocus @defaultValue false */
  readonly autofocus = input(false, { transform: booleanAttribute });
  /** @zh 多选最大数量，非负有限值下取整 @en Maximum selected count, nonnegative finite integer @defaultValue undefined */
  readonly max = input<number | undefined>();
  /** @zh 宽度随回显及输入自适应 @en Fit editor and selection width @defaultValue false */
  readonly autoWidth = input(false, { transform: booleanAttribute });
  /** @zh 受控搜索词 @en Controlled search text @defaultValue undefined */
  readonly inputValue = input<string | undefined>();
  /** @zh 初始搜索词，只读取一次 @en Initial search text, read once @defaultValue '' */
  readonly defaultInputValue = input('');
  /** @zh 受控面板显隐 @en Controlled popup visibility @defaultValue undefined */
  readonly popupVisible = input<boolean | undefined>();
  /** @zh 初始展开状态，只读取一次 @en Initial visibility, read once @defaultValue false */
  readonly defaultPopupVisible = input(false, { transform: booleanAttribute });
  /** @zh 保留搜索词 @en Preserve search text when closing or selecting @defaultValue false */
  readonly reserveKeyword = input(false, { transform: booleanAttribute });
  /** @zh 字段映射，value/label 支持取值函数 @en Field mapping; value and label support resolvers @defaultValue undefined */
  readonly keys = input<SelectKeys | undefined>();
  /** @zh 输出原始值或完整选项对象 @en Emit primitive values or original option objects @defaultValue 'value' @values value,object */
  readonly valueType = input<'value' | 'object'>('value');
  /** @zh 多选超过此数量折叠，0 不折叠 @en Collapse selected tags beyond this count, zero disables @defaultValue 0 */
  readonly minCollapsedNum = input(0);
  /** @zh 折叠项模板，携带原选项和关闭回调 @en Collapsed items template with original options and removal callback @defaultValue undefined */
  readonly collapsedItems = input<TemplateRef<SelectCollapsedItemsContext> | undefined>();
  /** @zh 自定义回显文字或模板 @en Selection display text or template @defaultValue undefined */
  readonly valueDisplay = input<string | TemplateRef<SelectValueDisplayContext> | undefined>();
  /** @zh 面板顶部文字或模板 @en Panel top text or template @defaultValue undefined */
  readonly panelTopContent = input<Content>();
  /** @zh 面板底部文字或模板 @en Panel bottom text or template @defaultValue undefined */
  readonly panelBottomContent = input<Content>();
  /** @zh 输入白名单配置，与 SelectInput 一致 @en Supported native editor options, shared with SelectInput @defaultValue undefined */
  readonly inputProps = input<InputOptions | undefined>();
  /** @zh 标签输入白名单配置 @en Supported tag editor options @defaultValue undefined */
  readonly tagInputProps = input<SelectInputTagInputProps | undefined>();
  /** @zh 标签样式与关闭配置 @en Tag appearance and close options @defaultValue undefined */
  readonly tagProps = input<SelectInputTagProps | undefined>();
  /** @zh SelectInput 展示配置，选择、文本、内容及显隐由 Select 管理 @en SelectInput presentation options; Select owns selection, text, panel and visibility @defaultValue undefined */
  readonly selectInputProps = input<SelectInputProps | undefined>();
  /** @zh 弹层挂载、定位、样式及回调白名单 @en Supported popup attachment, positioning, styles and callbacks @defaultValue undefined */
  readonly popupProps = input<SelectPopupProps | undefined>();
  /** @zh 后缀图标文字或模板，优先于默认箭头 @en Suffix icon text or template overriding the default arrow @defaultValue undefined */
  readonly suffixIcon = input<Content>();
  /** @zh 懒加载或固定/实测行高的虚拟滚动 @en Lazy rendering or virtual scrolling with fixed or measured row heights @defaultValue undefined */
  readonly scroll = input<SelectScroll | undefined>();

  /** @zh 选择值提案 @en Selected value proposal */
  readonly valueChange = output<SelectSingleValue | SelectMultipleValue>();
  /** @zh 选择变化及原选项上下文 @en Selection change with original options */
  readonly change = output<SelectChangeEvent>();
  /** @zh 面板显隐提案，用于双向绑定 @en Popup visibility proposal for two-way binding */
  readonly popupVisibleChange = output<boolean>();
  /** @zh 显隐提案的原始触发上下文 @en Popup proposal with original trigger context */
  readonly popupVisibleChangeContext = output<SelectInputPopupVisibleChangeEvent>();
  /** @zh 创建选项，调用方可更新 options @en Create option notification; caller may update options */
  readonly create = output<string>();
  /** @zh 清空原始鼠标事件 @en Native clear mouse event */
  readonly clear = output<MouseEvent>();
  /** @zh 移除标签及原始选项 @en Removed tag with original option */
  readonly remove = output<SelectRemoveEvent>();
  /** @zh 用户搜索词 @en User search text */
  readonly search = output<string>();
  /** @zh 输入词变化及来源 @en Search text change with trigger context */
  readonly inputChange = output<SelectInputInputChangeEvent>();
  /** @zh 回车携带搜索词、选择值及原事件 @en Enter with search text, selection and native event */
  readonly enter = output<SelectEnterEvent>();
  /** @zh 原生聚焦事件 @en Native focus event */
  readonly focus = output<FocusEvent>();
  /** @zh 原生失焦事件 @en Native blur event */
  readonly blur = output<FocusEvent>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly editor = viewChild<TSelectInput>('editor');
  private readonly viewport = viewChild<ElementRef<HTMLElement>>('viewport');
  protected readonly listId = `t-select-list-${++selectId}`;
  private readonly state = createControllableState(this.value, () => this.defaultValue() ?? (this.multiple() ? [] : null));
  private readonly queryState = createControllableState(this.inputValue, () => this.defaultInputValue());
  private readonly popupState = createControllableState(this.popupVisible, () => this.defaultPopupVisible());
  private readonly disabledByForms = signal(false);
  protected readonly query = this.queryState.current;
  protected readonly activeValue = signal<SelectPrimitive | null>(null);
  private readonly extraOptions = signal<SelectOption[]>([]);
  private readonly createdMetadata = new WeakMap<object, { key: string; label: string }>();
  private readonly filtered = signal<OptionView[] | null>(null);
  protected readonly filtering = signal(false);
  private filterRevision = 0;
  private destroyed = false;
  private scrollTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly renderRevision = signal(0);
  private onChange: (value: SelectSingleValue | SelectMultipleValue) => void = () => {};
  private onTouched: () => void = () => {};
  private readonly scrollTop = signal(0);
  private readonly viewportHeight = signal(300);
  private readonly lazyCount = signal(40);
  private readonly heights = signal<Map<string, number>>(new Map());

  protected readonly presentation = computed(() => this.selectInputProps() ?? {});
  protected readonly mergedInputProps = computed(() => ({ ...this.presentation().inputProps, ...this.inputProps() }));
  protected readonly mergedTagInputProps = computed(() => ({ ...this.presentation().tagInputProps, ...this.tagInputProps() }));
  protected readonly mergedTagProps = computed(() => ({ ...this.mergedTagInputProps().tagProps, ...this.presentation().tagProps, ...this.tagProps() }));
  protected readonly mergedDisabled = computed(() => this.disabled() || this.disabledByForms() || !!this.presentation().disabled || !!this.mergedInputProps().disabled || this.multiple() && (!!this.mergedTagInputProps().disabled || !!this.mergedTagInputProps().inputProps?.disabled));
  protected readonly mergedReadonly = computed(() => this.formReadonly() || !!this.presentation().readonly || !!this.mergedInputProps().readonly || this.multiple() && (!!this.mergedTagInputProps().readonly || !!this.mergedTagInputProps().inputProps?.readonly));
  protected readonly popupOptions = computed<SelectPopupProps>(() => {
    const p = { ...this.presentation().popupProps, ...this.popupProps() };
    return { ...p, overlayClassName: mergePopupClassNames('t-select__dropdown', p.overlayClassName), onVisibleChange: undefined };
  });
  protected readonly isOpen = computed(() => !this.mergedDisabled() && !this.mergedReadonly() && !this.popupOptions().disabled && this.popupState.current());
  protected readonly effectiveSize = computed(() => this.presentation().size ?? this.size());
  protected readonly allowInput = computed(() => this.filterable() || this.creatable() || typeof this.filter() === 'function');
  protected readonly effectiveCollapse = computed(() => Number.isFinite(this.minCollapsedNum()) && this.minCollapsedNum() > 0 ? Math.floor(this.minCollapsedNum()) : 0);
  protected readonly current = computed<SelectSingleValue | SelectMultipleValue>(() => this.multiple() ? this.toArray(this.state.current()) : this.toArray(this.state.current())[0] ?? null);
  protected readonly selectedValues = computed(() => this.toArray(this.current()).map(value => this.keyOf(value)).filter((key): key is SelectPrimitive => key !== undefined));
  protected readonly groups = computed(() => {
    let id = 0;
    const seen = new Set<SelectPrimitive>();
    const normalize = (raw: SelectOption): OptionView | null => {
      const key = this.keyOf(raw);
      if (key === undefined || seen.has(key)) return null;
      seen.add(key);
      const object = typeof raw === 'object' && raw !== null ? raw : undefined;
      return { ...(object ?? {}), raw, id: id++, value: key, label: this.labelOf(raw, key), disabled: !!(object as Record<string, unknown> | undefined)?.[this.keys()?.disabled ?? 'disabled'] };
    };
    const groups: { label: string | null; divider?: boolean; options: OptionView[] }[] = [];
    for (const item of [...this.options(), ...this.extraOptions()]) {
      if (isSelectOptionGroup(item)) {
        groups.push({ label: item.label ?? item.group, divider: item.divider, options: item.children.map(normalize).filter((o): o is OptionView => !!o) });
      } else {
        let group = groups[groups.length - 1];
        if (!group || group.label !== null) { group = { label: null, options: [] }; groups.push(group); }
        const option = normalize(item); if (option) group.options.push(option);
      }
    }
    return groups;
  });
  protected readonly allOptions = computed(() => this.groups().flatMap(group => group.options));
  protected readonly optionIndex = computed(() => new Map(this.allOptions().map(option => [option.value, option])));
  protected readonly selectedOptions = computed<OptionView[]>(() => this.toArray(this.current()).map((value, id) => {
    const key = this.keyOf(value);
    return this.optionIndex().get(key!) ?? { value: key ?? '', raw: value, id: -id - 1, label: this.labelOf(value, key) };
  }));
  protected readonly displaySelection = computed(() => {
    const options = this.selectedOptions().map(option => ({ label: option.label ?? '', value: option.value }));
    return this.multiple() ? options : options[0];
  });
  protected readonly visibleGroups = computed(() => {
    const accepted = this.filtered();
    if (accepted === null) return this.groups();
    const keys = new Set(accepted.map(option => option.value));
    return this.groups().map(group => ({ ...group, options: group.options.filter(option => keys.has(option.value)) })).filter(group => group.options.length);
  });
  protected readonly navigableOptions = computed(() => this.visibleGroups().flatMap(group => group.options).filter(option => !this.optionDisabled(option)));
  protected readonly createLabel = computed(() => {
    const words = this.query().trim();
    if (!this.creatable() || !words || this.loading() || this.filtering() || this.allOptions().some(option => option.label?.toLowerCase() === words.toLowerCase() || String(option.value) === words)) return null;
    return words;
  });
  protected readonly rows = computed<Row[]>(() => {
    const rows: Row[] = [];
    for (const [index, group] of this.visibleGroups().entries()) {
      if (group.label !== null) rows.push({ id: `group-${index}`, label: group.label, divider: group.divider });
      for (const option of group.options) rows.push({ id: `option-${option.id}`, option });
    }
    if (this.createLabel()) rows.push({ id: 'create', create: true, label: this.createLabel()! });
    return rows;
  });
  protected readonly rowHeight = computed(() => Number.isFinite(this.scroll()?.rowHeight) && this.scroll()!.rowHeight! > 0 ? this.scroll()!.rowHeight! : this.effectiveSize() === 'small' ? 24 : this.effectiveSize() === 'large' ? 40 : 32);
  protected readonly buffer = computed(() => this.nonnegative(this.scroll()?.bufferSize, 10));
  protected readonly virtual = computed(() => this.scroll()?.type === 'virtual' && this.rows().length >= this.nonnegative(this.scroll()?.threshold, 100));
  protected readonly lazy = computed(() => this.scroll()?.type === 'lazy' && this.rows().length >= this.nonnegative(this.scroll()?.threshold, 100));
  protected readonly offsets = computed(() => {
    const result = [0], measured = this.heights();
    for (const row of this.rows()) result.push(result[result.length - 1] + (this.scroll()?.isFixedRowHeight === false ? measured.get(row.id) ?? this.rowHeight() : this.rowHeight()));
    return result;
  });
  protected readonly window = computed(() => {
    const rows = this.rows();
    if (this.lazy()) return { rows: rows.slice(0, this.lazyCount()), start: 0, before: 0, after: 0 };
    if (!this.virtual()) return { rows, start: 0, before: 0, after: 0 };
    const offsets = this.offsets(), top = this.scrollTop();
    let lo = 0, hi = rows.length;
    while (lo < hi) { const mid = (lo + hi) >>> 1; if (offsets[mid + 1] <= top) lo = mid + 1; else hi = mid; }
    const start = Math.max(0, lo - this.buffer());
    let end = lo; while (end < rows.length && offsets[end] < top + this.viewportHeight()) end++;
    end = Math.min(rows.length, end + this.buffer());
    return { rows: rows.slice(start, end), start, before: offsets[start], after: offsets[rows.length] - offsets[end] };
  });
  protected readonly displayContext = computed<SelectValueDisplayContext>(() => ({
    $implicit: this.current(), value: this.current(), displayValue: this.multiple() ? this.selectedOptions().map(o => o.label ?? '') : this.selectedOptions()[0]?.label ?? '',
    onClose: index => this.removeAt(index),
  }));
  protected readonly collapsedContext = computed<SelectCollapsedItemsContext>(() => {
    const options = this.selectedOptions().map(option => option.raw), count = this.effectiveCollapse();
    return { $implicit: options, value: options, collapsedSelectedItems: count ? options.slice(count) : [], count: count ? Math.max(0, options.length - count) : 0,
      onClose: context => { if (Number.isInteger(context.index) && context.index >= 0 && context.index < options.length - count) this.removeAt(count + context.index, context.e); } };
  });
  protected asTemplate(value: unknown): TemplateRef<unknown> | null { return value instanceof TemplateRef ? value : null; }
  protected readonly activeId = computed(() => {
    if (!this.isOpen()) return null;
    if (this.activeValue() === null && this.createLabel()) return this.listId + '-create';
    const option = this.optionIndex().get(this.activeValue()!); return option ? this.listId + '-' + option.id : null;
  });

  constructor() {
    effect(cleanup => {
      const options = this.allOptions(), words = this.query(), filter = this.filter(), enabled = this.allowInput();
      const revision = ++this.filterRevision; let active = true; cleanup(() => { active = false; });
      if (!enabled || !words || !filter) {
        const text = words.trim().toLowerCase();
        this.filtered.set(enabled && text ? options.filter(option => (option.label ?? '').toLowerCase().includes(text)) : null);
        this.filtering.set(false); return;
      }
      const results = options.map(option => { try { return filter(words, option.raw); } catch { return false; } });
      if (!results.some(result => result && typeof (result as Promise<boolean>).then === 'function')) {
        this.filtered.set(options.filter((_, i) => !!results[i])); this.filtering.set(false); return;
      }
      this.filtered.set([]); this.filtering.set(true);
      void Promise.all(results.map(result => Promise.resolve(result).catch(() => false))).then(matches => {
        if (this.destroyed || !active || revision !== this.filterRevision) return;
        this.filtered.set(options.filter((_, i) => !!matches[i])); this.filtering.set(false);
      });
    });
    effect(() => {
      this.rows(); this.scroll(); this.effectiveSize();
      untracked(() => { this.scrollTop.set(0); this.lazyCount.set(Math.max(40, this.buffer() * 2)); this.heights.set(new Map()); if (this.viewport()) this.viewport()!.nativeElement.scrollTop = 0; });
    });
    effect(() => {
      const options = this.navigableOptions(), open = this.isOpen();
      untracked(() => {
        if (!open) { this.activeValue.set(null); return; }
        if (!options.some(option => option.value === this.activeValue())) this.activeValue.set(options.find(option => this.selectedValues().includes(option.value))?.value ?? options[0]?.value ?? null);
      });
    });
    let previous = false;
    effect(() => {
      const open = this.isOpen();
      if (!open) clearTimeout(this.scrollTimer);
      untracked(() => { if (previous && !open && !this.reserveKeyword() && this.query()) this.commitQuery('', { value: '', trigger: 'change' }); });
      previous = open;
    });
    afterRenderEffect(() => {
      this.renderRevision(); this.current(); this.query(); this.isOpen(); this.activeId();
      const node = this.host.nativeElement.querySelector<HTMLInputElement>('input.t-input__inner');
      if (node) { node.setAttribute('aria-haspopup', 'listbox'); node.setAttribute('aria-controls', this.listId); if (this.activeId()) node.setAttribute('aria-activedescendant', this.activeId()!); else node.removeAttribute('aria-activedescendant'); }
      untracked(() => this.editor()?.update());
    });
    afterRenderEffect(() => {
      this.activeId(); this.rows(); this.viewport(); this.isOpen();
      untracked(() => { if (this.isOpen()) this.scrollToActive(); });
    });
    afterRenderEffect(cleanup => {
      this.window(); const viewport = this.viewport()?.nativeElement;
      if (!viewport || !this.isOpen()) return;
      untracked(() => this.viewportHeight.set(viewport.clientHeight || 300));
      const Observer = this.host.nativeElement.ownerDocument.defaultView?.ResizeObserver;
      if (!Observer || !this.virtual() || this.scroll()?.isFixedRowHeight !== false) return;
      const observer = new Observer(entries => {
        const next = new Map(this.heights()); let changed = false;
        for (const entry of entries) {
          const id = (entry.target as HTMLElement).dataset['row'], height = entry.borderBoxSize?.[0]?.blockSize;
          if (id && height > 0 && Math.abs((next.get(id) ?? 0) - height) > .5) { next.set(id, height); changed = true; }
        }
        if (changed && !this.destroyed) this.heights.set(next);
      });
      viewport.querySelectorAll<HTMLElement>('[data-row]').forEach(row => observer.observe(row)); cleanup(() => observer.disconnect());
    });
    this.destroyRef.onDestroy(() => { this.destroyed = true; this.filterRevision++; clearTimeout(this.scrollTimer); });
  }

  writeValue(value: SelectSingleValue | SelectMultipleValue | undefined): void { if (!this.destroyed) this.state.write(value ?? (this.multiple() ? [] : null)); }
  registerOnChange(fn: typeof this.onChange): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }
  setDisabledState(value: boolean): void { this.disabledByForms.set(value); }
  focusSelect(): void { if (!this.destroyed && !this.mergedDisabled()) this.editor()?.focusInput(); }
  update(): void { if (!this.destroyed) this.editor()?.update(); }
  getOverlay(): HTMLElement | null { return this.editor()?.overlayElement ?? null; }
  protected handleWrapperClick(event: MouseEvent): void { if (this.canEdit()) { this.requestPopup(!this.isOpen(), { visible: !this.isOpen(), trigger: 'click', e: event }); this.focusSelect(); } }
  protected handleInput(event: Event): void { if (this.canEdit() && this.allowInput()) this.commitQuery((event.target as HTMLInputElement).value, { value: (event.target as HTMLInputElement).value, trigger: 'input', e: event }); }
  protected onInput(event: SelectInputInputChangeEvent): void {
    if (!this.canEdit()) return;
    this.commitQuery(event.value, event);
    if (event.trigger === 'input' && !this.isOpen()) this.requestPopup(true, { visible: true, trigger: 'input' });
  }
  protected onPopup(event: SelectInputPopupVisibleChangeEvent): void { this.requestPopup(event.visible, event); }
  private requestPopup(visible: boolean, context: SelectInputPopupVisibleChangeEvent): void {
    if (this.destroyed || visible && (!this.canEdit() || this.popupOptions().disabled) || visible === this.isOpen()) return;
    this.popupState.set(visible); this.popupVisibleChange.emit(visible);
    if (!this.destroyed) this.popupVisibleChangeContext.emit({ ...context, visible });
    if (!this.destroyed) (this.popupProps()?.onVisibleChange ?? this.presentation().popupProps?.onVisibleChange)?.(visible, context);
  }
  private commitQuery(value: string, context: SelectInputInputChangeEvent): void {
    if (this.destroyed || value === this.query()) { this.renderRevision.update(n => n + 1); return; }
    this.queryState.set(value); this.inputChange.emit({ ...context, value });
    if (!this.destroyed && context.trigger === 'input') this.search.emit(value);
    this.renderRevision.update(n => n + 1);
  }
  protected handleFocus(event: FocusEvent): void { if (!this.destroyed) this.focus.emit(event); }
  protected handleBlur(event: FocusEvent): void { if (!this.destroyed) { this.onTouched(); if (!this.destroyed) this.blur.emit(event); } }
  protected onTagChange(event: SelectInputTagChangeEvent): void {
    if (event.trigger === 'clear') return;
    if (event.index !== undefined) this.removeAt(event.index, event.e, event.trigger === 'backspace' ? 'backspace' : 'tag-remove');
  }
  protected handleKeydown(event: KeyboardEvent): void {
    if (!this.canEdit() || event.isComposing || event.keyCode === 229 || event.repeat || event.ctrlKey || event.altKey || event.metaKey || event.defaultPrevented) return;
    if (event.target !== this.host.nativeElement.querySelector('input.t-input__inner')) return;
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      event.preventDefault(); event.stopPropagation();
      if (!this.isOpen()) this.requestPopup(true, { visible: true, trigger: 'keydown', e: event });
      else this.moveActive(event.key);
    }
  }
  protected onEnter(event: KeyboardEvent): void {
    if (!this.canEdit() || event.isComposing || event.defaultPrevented || event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
    event.preventDefault(); event.stopPropagation(); this.enter.emit({ inputValue: this.query(), value: this.current(), e: event });
    if (this.destroyed) return;
    if (!this.isOpen()) { this.requestPopup(true, { visible: true, trigger: 'keydown', e: event }); return; }
    if (this.loading() || this.filtering()) return;
    const option = this.optionIndex().get(this.activeValue()!);
    if (option && this.navigableOptions().includes(option)) this.pickOption(option, event);
    else if (this.createLabel()) this.pickCreate(event);
  }
  protected setActive(option: OptionView): void { if (!this.optionDisabled(option)) this.activeValue.set(option.value); }
  protected isSelected(value: SelectPrimitive): boolean { return this.selectedValues().includes(value); }
  protected optionSelected(option: OptionView): boolean {
    if (!option.checkAll || !this.multiple()) return this.isSelected(option.value);
    const available = this.visibleGroups().flatMap(group => group.options).filter(item => !item.disabled && !item.checkAll);
    return available.length > 0 && available.every(item => this.isSelected(item.value));
  }
  protected optionIndeterminate(option: OptionView): boolean {
    return !!option.checkAll && this.multiple() && !this.optionSelected(option) && this.visibleGroups().some(group => group.options.some(item => !item.disabled && !item.checkAll && this.isSelected(item.value)));
  }
  protected optionDisabled(option: OptionView): boolean {
    const limit = this.max();
    return !!option.disabled || this.loading() || this.filtering() || !option.checkAll && this.multiple() && !this.isSelected(option.value) && Number.isFinite(limit) && limit! >= 0 && this.selectedValues().length >= Math.floor(limit!);
  }
  protected optionClasses(option: OptionView): string {
    return ['t-select-option', this.optionSizeClass(), this.optionSelected(option) ? 't-is-selected' : '', this.optionDisabled(option) ? 't-is-disabled' : '', this.activeValue() === option.value ? 't-select-option__hover' : ''].filter(Boolean).join(' ');
  }
  protected optionSizeClass(): string { return this.effectiveSize() === 'small' ? 't-size-s' : this.effectiveSize() === 'large' ? 't-size-l' : 't-size-m'; }
  protected pickOption(option: OptionView | SelectOptionObj, event?: Event): void {
    const view = this.optionIndex().get(option.value) ?? { ...option, raw: option, id: -1 };
    if (!this.canEdit() || this.optionDisabled(view)) return;
    if (option.checkAll && this.multiple()) { this.checkAll(event); return; }
    const selected = this.selectedValues().includes(option.value);
    const current = this.toArray(this.current());
    const emitted = this.valueType() === 'object' ? view.raw : view.value;
    if (!this.multiple()) {
      if (!selected) this.commit(emitted, 'default', view, event);
      this.requestPopup(false, { visible: false, trigger: 'select', e: event as MouseEvent }); return;
    }
    this.commit(selected ? current.filter(item => this.keyOf(item) !== option.value) : [...current, emitted], selected ? 'uncheck' : 'check', view, event);
    if (!this.reserveKeyword() && this.query()) this.commitQuery('', { value: '', trigger: 'change', e: event });
  }
  protected pickCreate(event: Event): void {
    const label = this.createLabel(); if (!label || !this.canEdit()) return;
    if (this.multiple() && Number.isFinite(this.max()) && this.max()! >= 0 && this.selectedValues().length >= Math.floor(this.max()!)) return;
    const option: SelectOptionObj = { value: label, label };
    const keys = this.keys();
    if (typeof keys?.value === 'string') (option as unknown as Record<string, unknown>)[keys.value] = label;
    if (typeof keys?.label === 'string') (option as unknown as Record<string, unknown>)[keys.label] = label;
    this.createdMetadata.set(option, { key: label, label });
    this.extraOptions.update(items => [...items, option]); this.create.emit(label);
    if (!this.destroyed) this.pickOption(option, event);
  }
  private checkAll(event?: Event): void {
    const available = this.visibleGroups().flatMap(group => group.options).filter(option => !option.disabled && !option.checkAll);
    const current = this.toArray(this.current()), all = available.length > 0 && available.every(option => this.isSelected(option.value));
    const availableKeys = new Set(available.map(option => option.value));
    const next = all ? current.filter(item => !availableKeys.has(this.keyOf(item)!)) : current.slice();
    if (!all) for (const option of available) {
      if (next.some(item => this.keyOf(item) === option.value)) continue;
      if (Number.isFinite(this.max()) && this.max()! >= 0 && next.length >= Math.floor(this.max()!)) break;
      next.push(this.valueType() === 'object' ? option.raw : option.value);
    }
    this.commit(next, all ? 'uncheck' : 'check', undefined, event);
  }
  protected handleClear(event: MouseEvent): void {
    if (!this.canEdit() || !(this.clearable() || this.presentation().clearable)) return;
    this.clear.emit(event);
    if (!this.destroyed) this.commit(this.multiple() ? [] : null, 'clear', undefined, event);
  }
  private removeAt(index: number, event?: Event, trigger: 'tag-remove' | 'backspace' = 'tag-remove'): void {
    if (!this.canEdit() || !this.multiple() || !Number.isInteger(index) || index < 0 || this.mergedTagProps().disabled || this.mergedTagProps().closable === false) return;
    const current = this.toArray(this.current()), item = current[index]; if (item === undefined) return;
    const key = this.keyOf(item); if (key === undefined) return;
    const option = this.optionIndex().get(key), raw = option?.raw ?? item;
    const e = event ?? new MouseEvent('click');
    this.remove.emit({ value: key, option: raw, data: raw, event: e, e });
    if (!this.destroyed) this.commit(current.filter((_, i) => i !== index), trigger, option, event);
  }
  private commit(value: SelectSingleValue | SelectMultipleValue, trigger: SelectValueChangeTrigger, option?: OptionView, event?: Event): void {
    if (!this.canEdit() || this.sameSelection(value, this.current())) return;
    this.state.set(value); this.onChange(value);
    if (this.destroyed) return;
    this.valueChange.emit(value);
    if (!this.destroyed) this.change.emit({ value, trigger, option: option?.raw, selectedOptions: this.optionsFor(value), event, e: event });
  }
  private optionsFor(value: SelectSingleValue | SelectMultipleValue): SelectOption[] { return this.toArray(value).map(item => this.optionIndex().get(this.keyOf(item)!)?.raw ?? item); }
  private sameSelection(a: SelectSingleValue | SelectMultipleValue, b: SelectSingleValue | SelectMultipleValue): boolean {
    const left = this.toArray(a), right = this.toArray(b); return left.length === right.length && left.every((item, index) => this.keyOf(item) === this.keyOf(right[index]));
  }
  private toArray(value: SelectSingleValue | SelectMultipleValue | undefined): SelectValue[] { return Array.isArray(value) ? value.filter(item => item !== null && item !== undefined) : value === null || value === undefined ? [] : [value]; }
  private keyOf(option: SelectOption | SelectValue): SelectPrimitive | undefined {
    if (primitive(option)) return typeof option === 'number' && !Number.isFinite(option) ? undefined : option;
    const created = this.createdMetadata.get(option); if (created) return created.key;
    const field = this.keys()?.value ?? 'value';
    try { const value = typeof field === 'function' ? field(option) : (option as Record<string, unknown>)[field]; return primitive(value) && !(typeof value === 'number' && !Number.isFinite(value)) ? value : undefined; } catch { return undefined; }
  }
  private labelOf(option: SelectOption | SelectValue, key?: SelectPrimitive): string {
    if (primitive(option)) return String(option);
    const created = this.createdMetadata.get(option); if (created) return created.label;
    const field = this.keys()?.label ?? 'label';
    try { const value = typeof field === 'function' ? field(option) : (option as Record<string, unknown>)[field]; return typeof value === 'string' || typeof value === 'number' || typeof value === 'bigint' ? String(value) : String(key ?? ''); } catch { return String(key ?? ''); }
  }
  private canEdit(): boolean { return !this.destroyed && !this.mergedDisabled() && !this.mergedReadonly(); }
  private nonnegative(value: number | undefined, fallback: number): number { return Number.isFinite(value) && value! >= 0 ? Math.floor(value!) : fallback; }
  protected onScroll(event: Event): void {
    if (this.destroyed || !this.isOpen()) return;
    const element = event.target as HTMLElement; this.scrollTop.set(element.scrollTop); this.viewportHeight.set(element.clientHeight || 300);
    this.popupOptions().onScroll?.({ e: event });
    clearTimeout(this.scrollTimer);
    if (this.destroyed) return;
    if (element.scrollHeight > element.clientHeight && Math.abs(element.scrollTop + element.clientHeight - element.scrollHeight) < 1) this.scrollTimer = setTimeout(() => {
      if (!this.destroyed && this.isOpen() && Math.abs(element.scrollTop + element.clientHeight - element.scrollHeight) < 1) this.popupOptions().onScrollToBottom?.({ e: event });
    }, 100);
    if (this.lazy() && element.scrollTop + element.clientHeight >= element.scrollHeight - this.rowHeight() * 2) this.lazyCount.update(n => Math.min(this.rows().length, n + Math.max(20, this.buffer() * 2)));
  }
  private moveActive(key: string): void {
    const options = this.navigableOptions(), includeCreate = !!this.createLabel(); const length = options.length + (includeCreate ? 1 : 0); if (!length) return;
    const found = options.findIndex(option => option.value === this.activeValue());
    const index = found < 0 ? includeCreate ? options.length : -1 : found;
    const next = key === 'Home' ? 0 : key === 'End' ? length - 1 : (index + (key === 'ArrowDown' ? 1 : -1) + length) % length;
    this.activeValue.set(options[next]?.value ?? null);
    this.scrollToActive();
  }
  private scrollToActive(): void {
    const active = this.activeValue();
    const rows = this.rows();
    const rowIndex = rows.findIndex(row => active === null ? row.create : row.option?.value === active);
    const viewport = this.viewport()?.nativeElement; if (!viewport || rowIndex < 0) return;
    if (this.lazy() && rowIndex >= this.lazyCount()) this.lazyCount.set(rowIndex + 1);
    // 官方 1.21.0 修复：行位置改为相对滚动容器的实际几何（getBoundingClientRect 差值 + scrollTop），
    // 不再依赖 offsetTop 差值或按行高估算——带分组标题、列表内边距、自定义 / 实测行高时都能定位到选中项。
    // 虚拟滚动尚未渲染目标行（不在窗口内）时退回 offsets 估算；非虚拟 / 已渲染的行都走真实几何。
    const rowElement = viewport.querySelector<HTMLElement>(`[data-row="${rows[rowIndex].id}"]`);
    let top: number;
    let bottom: number;
    if (rowElement) {
      const rect = rowElement.getBoundingClientRect();
      const viewportRect = viewport.getBoundingClientRect();
      top = rect.top - viewportRect.top - viewport.clientTop + viewport.scrollTop;
      bottom = top + rect.height;
    } else {
      top = this.offsets()[rowIndex];
      bottom = this.offsets()[rowIndex + 1];
    }
    if (top < viewport.scrollTop) viewport.scrollTop = top;
    else if (bottom > viewport.scrollTop + viewport.clientHeight) viewport.scrollTop = bottom - viewport.clientHeight;
    this.scrollTop.set(viewport.scrollTop);
  }
}
