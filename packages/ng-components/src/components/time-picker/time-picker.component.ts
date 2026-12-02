import { inject as injectGlobalConfig } from '@angular/core';
import { TConfigService } from '../config-provider/config-provider.service';
import { InitialRender } from '../../_utils/initial-render';
import { useFormReadonly } from '../../_utils/form-readonly';
import { isContentEmpty, isTemplateContent } from '../../_utils/content';
import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  TemplateRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  contentChildren,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { TButton } from '../button/button.component';
import { TPopup } from '../popup';
import { mergePopupClassNames, mergePopupOptions, type PopupOptions, type PopupVisibleChangeEvent } from '../popup/popup.types';
import { InputOptionsDirective, limitInputText, type InputOptions } from '../input/input-options';
import { TTimePickerValueDisplay } from './time-picker-content.directives';
import {
  DEFAULT_TIME_FORMAT,
  buildTimeColumns,
  emptyTimeValue,
  formatTimeParts,
  normalizeTimeText,
  nowTimeValue,
  parseTimeParts,
} from './time-picker-utils';
import {
  DisableTime,
  PresetTime,
  TimePickerBlurEvent,
  TimePickerChangeEvent,
  TimePickerCloseEvent,
  TimePickerColumn,
  TimePickerColumnType,
  TimePickerContent,
  TimePickerFocusEvent,
  TimePickerInputEvent,
  TimePickerOpenEvent,
  TimePickerPickEvent,
  TimePickerSelectInputProps,
  TimePickerStatus,
  TimePickerValue,
} from './time-picker.types';

const SIZE_CLASS: Record<'small' | 'medium' | 'large', string> = {
  small: 't-size-s',
  medium: '',
  large: 't-size-l',
};

/**
 * @zh 时间选择器，通过时分秒三列选择时间。
 *
 * ```html
 * <t-time-picker [value]="value" (change)="value = $event.value" />
 * ```
 *
 * @en Time picker: choose a time from hour / minute / second columns.
 */
@Component({
  selector: 't-time-picker',
  hostDirectives: [InitialRender],
  standalone: true,
  imports: [InputOptionsDirective, NgTemplateOutlet, TButton, TPopup],
  templateUrl: './time-picker.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 't-time-picker' },
})
export class TTimePicker {
  protected readonly globalConfig = injectGlobalConfig(TConfigService);

  /**
   * @zh 选中的时间，受控用法。
   * @en Selected time in controlled mode.
   */
  readonly value = input<TimePickerValue | undefined>(undefined);

  /**
   * @zh 默认选中的时间，非受控用法。
   * @en Default selected time in uncontrolled mode.
   */
  readonly defaultValue = input<TimePickerValue | undefined>(undefined);

  /**
   * @zh 时间格式，支持 HH / mm / ss。
   * @en Time format; HH / mm / ss are supported.
   * @defaultValue 'HH:mm:ss'
   */
  readonly format = input<string>(DEFAULT_TIME_FORMAT);

  /**
   * @zh 每一列的步长，顺序为 HH / mm / ss。
   * @en Step of each column, in HH / mm / ss order.
   * @defaultValue [1, 1, 1]
   */
  readonly steps = input<Array<string | number>>([1, 1, 1]);

  /**
   * @zh 是否可清空。
   * @en Whether the value can be cleared.
   * @defaultValue false
   */
  readonly clearable = input(false, { transform: booleanAttribute });

  /**
   * @zh 是否禁用。
   * @en Whether the time picker is disabled.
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
   * @defaultValue '请选择时间'
   */
  readonly placeholder = input<string | undefined>(undefined);

  /**
   * @zh 预设时间：键为按钮文案，值为时间或返回时间的函数。
   * @en Preset times: key is the button label, value is a time or a factory.
   */
  readonly presets = input<PresetTime | undefined>(undefined);

  /**
   * @zh 禁用时间的判断函数，返回每列需要禁用的候选值。
   * @en Predicate returning the candidates to disable for each column.
   */
  readonly disableTime = input<DisableTime | undefined>(undefined);

  /**
   * @zh 是否隐藏被禁用的候选项（false 时置灰显示）。
   * @en Whether disabled candidates are hidden (shown greyed out when false).
   * @defaultValue true
   */
  readonly hideDisabledTime = input(true, { transform: booleanAttribute });

  /**
   * @zh 是否允许在输入框里直接输入时间（Enter / 失焦提交）。
   * @en Whether time can be typed in the input (committed on Enter or blur).
   * @defaultValue false
   */
  readonly allowInput = input(false, { transform: booleanAttribute });

  /**
   * @zh 无边框模式。
   * @en Borderless mode.
   * @defaultValue false
   */
  readonly borderless = input(false, { transform: booleanAttribute });

  /**
   * @zh 只读状态：不可编辑、不可展开面板，清空入口隐藏。
   * @en Readonly state: not editable, the panel cannot open and the clear entry is hidden.
   * @defaultValue false
   */
  readonly readonly = input(false, { transform: booleanAttribute });

  /** 显式只读与最近表单只读的并集。 */
  protected readonly formReadonly = useFormReadonly(this.readonly);

  /**
   * @zh 输入框前置标签，支持纯文本或模板。
   * @en Label before the input; plain text or a template.
   * @defaultValue undefined
   */
  readonly label = input<TimePickerContent>(undefined);

  /**
   * @zh 输入框下方的提示文案，支持纯文本或模板。
   * @en Tips below the input; plain text or a template.
   * @defaultValue undefined
   */
  readonly tips = input<TimePickerContent>(undefined);

  /**
   * @zh 输入框的校验状态。
   * @en Validation status of the input.
   * @defaultValue 'default'
   * @values default, success, warning, error
   */
  readonly status = input<TimePickerStatus>('default');

  /**
   * @zh 后缀图标，替换默认时钟图标；支持纯文本或模板。
   * @en Suffix icon replacing the default clock icon; plain text or a template.
   * @defaultValue undefined
   */
  readonly suffixIcon = input<TimePickerContent>(undefined);

  /**
   * @zh 编辑区原生输入配置白名单（name / autocomplete / 长度限制 / 焦点键盘回调等）。
   * disabled 与 readonly 会和组件自身状态取并集，显式输入优先。
   * @en Whitelisted native editor options. `disabled` and `readonly` are merged with the component's
   * own state; explicit inputs win.
   * @defaultValue undefined
   */
  readonly inputProps = input<InputOptions | undefined>(undefined);

  /**
   * @zh SelectInput 外观白名单：size / status / label / tips / borderless / readonly / placeholder /
   * clearable / inputProps / popupProps；时间值与面板仍由 TimePicker 管理。
   * @en Whitelisted SelectInput presentation options. Time value and panel stay component-owned.
   * @defaultValue undefined
   */
  readonly selectInputProps = input<TimePickerSelectInputProps | undefined>(undefined);

  /**
   * @zh 弹层配置白名单（位置 / 触发方式 / 延时 / 箭头 / 层级 / 销毁 / 类名等）。
   * 组件自身的显隐、禁用与面板容器类优先级最高。
   * @en Whitelisted popup options. Component-owned visibility, disabled state and panel container class win.
   * @defaultValue undefined
   */
  readonly popupProps = input<PopupOptions | undefined>(undefined);

  /** @zh 选中时间变化 @en Emitted when the selected time changes */
  readonly change = output<TimePickerChangeEvent>();

  /** @zh 弹层显隐变化 @en Emitted when the panel visibility changes */
  readonly visibleChange = output<boolean>();

  /** @zh 输入框聚焦 @en Emitted when the input is focused */
  readonly focus = output<TimePickerFocusEvent>();

  /** @zh 输入框失焦 @en Emitted when the input is blurred */
  readonly blur = output<TimePickerBlurEvent>();

  /** @zh 手输时间 @en Emitted while typing a time */
  readonly inputChange = output<TimePickerInputEvent>();

  /** @zh 弹层展开 @en Emitted when the panel opens */
  readonly open = output<TimePickerOpenEvent>();

  /** @zh 弹层关闭 @en Emitted when the panel closes */
  readonly close = output<TimePickerCloseEvent>();

  /** @zh 面板列点击（早于「确定」） @en Emitted on every column click, before confirm */
  readonly pick = output<TimePickerPickEvent>();

  /** `selectInputProps` 的外观白名单；未配置时为空对象。 */
  private readonly presentation = computed<TimePickerSelectInputProps>(
    () => this.selectInputProps() ?? {},
  );

  protected readonly resolvedPlaceholder = computed(
    () =>
      this.placeholder() ??
      this.presentation().placeholder ??
      this.globalConfig.config().timePicker?.placeholder ??
      '请选择时间',
  );

  /** 原生输入配置：selectInputProps.inputProps 打底，显式 inputProps 覆盖。 */
  protected readonly mergedInputProps = computed<InputOptions>(() => ({
    ...this.presentation().inputProps,
    ...this.inputProps(),
  }));

  /** 实际尺寸。 */
  protected readonly effectiveSize = computed<'small' | 'medium' | 'large'>(
    () => this.presentation().size ?? this.size(),
  );

  /** 实际校验状态。 */
  protected readonly effectiveStatus = computed<TimePickerStatus>(
    () => this.presentation().status ?? this.status(),
  );

  /** 实际标签内容。 */
  protected readonly effectiveLabel = computed<TimePickerContent>(
    () => this.label() ?? this.presentation().label,
  );

  /** 实际提示内容。 */
  protected readonly effectiveTips = computed<TimePickerContent>(
    () => this.tips() ?? this.presentation().tips,
  );

  /** 实际无边框状态。 */
  protected readonly effectiveBorderless = computed(
    () => this.borderless() || !!this.presentation().borderless,
  );

  /** 实际可清空状态。 */
  protected readonly effectiveClearable = computed(
    () => this.presentation().clearable ?? this.clearable(),
  );

  /** 编辑区禁用：组件 disabled 与 inputProps.disabled 的并集。 */
  protected readonly editorDisabled = computed(
    () => this.disabled() || !!this.mergedInputProps().disabled,
  );

  /** 编辑区只读：组件 readonly、表单只读、selectInputProps 与 inputProps 的并集。 */
  protected readonly editorReadonly = computed(
    () =>
      this.formReadonly() ||
      !!this.presentation().readonly ||
      !!this.mergedInputProps().readonly,
  );

  /** 合并后的弹层配置：selectInputProps.popupProps 打底，显式 popupProps 覆盖。 */
  protected readonly popupOptions = computed<PopupOptions>(() =>
    mergePopupOptions(this.presentation().popupProps, this.popupProps()),
  );

  /** 面板容器类：保留组件语义类，再叠加 popupProps.overlayClassName。 */
  protected readonly overlayClassNames = computed(() =>
    mergePopupClassNames('t-time-picker__popup', this.popupOptions().overlayClassName),
  );

  /** 提示文案的类名：与上游 SelectInput 一致，按状态着色。 */
  protected readonly tipsClasses = computed(
    () => `t-input__tips t-tips t-is-${this.effectiveStatus()}`,
  );

  protected readonly panelOpen = signal(false);
  private readonly innerValue = signal<TimePickerValue | null | undefined>(undefined);
  protected readonly draft = signal('');
  private readonly inputText = signal<string | null>(null);

  private readonly hostRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly valueDisplayDirectives = contentChildren(TTimePickerValueDisplay);

  constructor() {
    effect(() => {
      if (this.editorDisabled() || this.editorReadonly()) {
        untracked(() => {
          if (this.panelOpen()) this.applyVisible(false);
        });
      }
    });
  }

  protected readonly valueDisplayTemplate = computed(
    () => this.valueDisplayDirectives()[0]?.template ?? null,
  );

  protected readonly currentValue = computed<TimePickerValue | null>(() => {
    if (this.value() !== undefined) return this.value() ?? null;
    if (this.innerValue() !== undefined) return this.innerValue() ?? null;
    return this.defaultValue() ?? null;
  });

  protected readonly hasValue = computed(() => !!this.currentValue());

  protected readonly displayText = computed(() => this.currentValue() ?? '');

  /** 允许输入时优先显示用户正在输入的文本。 */
  protected readonly inputDisplayText = computed(() => {
    if (this.inputText() !== null) return this.inputText() as string;
    if (this.valueDisplayTemplate() && this.hasValue()) return '';
    return this.displayText();
  });

  protected readonly placeholderText = computed(() =>
    this.valueDisplayTemplate() && this.hasValue() ? '' : this.resolvedPlaceholder(),
  );

  protected readonly columns = computed<TimePickerColumn[]>(() =>
    buildTimeColumns(this.format(), this.steps()),
  );

  protected readonly presetEntries = computed(() =>
    Object.entries(this.presets() ?? {}).map(([key, value]) => ({ key, value })),
  );

  protected readonly showNowButton = computed(
    () =>
      this.presetEntries().length === 0 && this.steps().every((step) => Number(step) <= 1),
  );

  protected readonly activeParts = computed(() => parseTimeParts(this.draft(), this.format()));

  /** 每列被 disableTime 禁用的候选值。 */
  protected readonly disabledValues = computed<Record<TimePickerColumnType, Set<number>>>(() => {
    const result: Record<TimePickerColumnType, Set<number>> = {
      hour: new Set<number>(),
      minute: new Set<number>(),
      second: new Set<number>(),
    };
    const disableTime = this.disableTime();
    if (!disableTime) return result;

    const parts = this.activeParts();
    for (const column of this.columns()) {
      for (const item of column.items) {
        const candidate = Number(item);
        const query = { ...parts, [column.type]: candidate };
        const disabled = disableTime(query.hour, query.minute, query.second, 0);
        if (disabled?.[column.type]?.includes(candidate)) result[column.type].add(candidate);
      }
    }
    return result;
  });

  protected readonly inputClasses = computed(() => {
    const classes = ['t-input', 't-input--prefix', 't-input--suffix'];
    const sizeClass = SIZE_CLASS[this.effectiveSize()];
    if (sizeClass) classes.push(sizeClass);
    const status = this.effectiveStatus();
    if (status !== 'default') classes.push(`t-is-${status}`);
    if (this.panelOpen()) classes.push('t-input--focused', 't-is-focused');
    if (this.editorDisabled()) classes.push('t-is-disabled');
    if (this.editorReadonly()) classes.push('t-is-readonly');
    return classes.join(' ');
  });

  protected readonly wrapperClasses = computed(() => {
    const classes = ['t-select-input'];
    if (this.effectiveBorderless()) classes.push('t-select-input--borderless');
    if (this.panelOpen()) classes.push('t-select-input--popup-visible');
    if (!this.hasValue()) classes.push('t-select-input--empty');
    return classes.join(' ');
  });

  protected readonly valueDisplayContext = computed<Record<string, unknown>>(() => ({
    $implicit: this.currentValue(),
    value: this.currentValue(),
  }));

  protected handlePopupVisibleChange(event: PopupVisibleChangeEvent): void {
    this.applyVisible(event.visible, {
      e: event.e as MouseEvent | undefined,
      trigger: event.trigger,
    });
  }

  /** 统一的显隐入口：只有打开会被禁用 / 只读拦截，关闭始终允许。 */
  private applyVisible(
    visible: boolean,
    context: { e?: MouseEvent; trigger?: string } = {},
  ): void {
    if (visible && (this.editorDisabled() || this.editorReadonly())) return;
    if (this.panelOpen() === visible) return;
    this.panelOpen.set(visible);
    this.visibleChange.emit(visible);
    if (visible) {
      this.open.emit(context);
      this.draft.set(this.currentValue() ?? emptyTimeValue(this.format()));
      this.scheduleScroll();
      return;
    }
    this.close.emit(context);
    this.inputText.set(null);
  }

  protected handleInputText(event: Event): void {
    if (!this.allowInput() || this.editorDisabled() || this.editorReadonly()) return;
    const input = event.target as HTMLInputElement;
    const next = limitInputText(input.value, this.mergedInputProps());
    if (next !== input.value) input.value = next;
    this.inputText.set(next);
    this.inputChange.emit({
      value: this.currentValue() ?? '',
      input: next,
      e: event as InputEvent,
    });
  }

  protected handleInputClick(event: MouseEvent): void {
    if (!this.allowInput()) return;
    // 允许输入时点击输入框只负责打开面板，不触发 TPopup 的收起
    event.stopPropagation();
    if (this.editorDisabled() || this.editorReadonly()) return;
    if (!this.panelOpen()) this.applyVisible(true, { e: event, trigger: 'input-click' });
  }

  protected handleInputEnter(event: Event): void {
    if (!this.allowInput()) return;
    this.commitInputText(true);
    (event.target as HTMLInputElement).value = this.displayText();
  }

  protected handleInputBlur(event: Event): void {
    if (!this.allowInput() || this.editorReadonly() || this.editorDisabled()) return;
    if (this.inputText() !== null) this.commitInputText(false);
    (event.target as HTMLInputElement).value = this.displayText();
  }

  /** 聚焦输出：上下文携带当前值与输入框文本。 */
  protected handleFocus(event: FocusEvent): void {
    this.focus.emit({
      value: this.currentValue() ?? '',
      inputValue: this.inputDisplayText(),
      e: event,
    });
  }

  /** 失焦输出：先处理手输提交，再抛上下文。 */
  protected handleBlur(event: FocusEvent): void {
    const inputValue = this.inputDisplayText();
    this.handleInputBlur(event);
    this.blur.emit({ value: this.currentValue() ?? '', inputValue, e: event });
  }

  protected selectItem(type: TimePickerColumnType, item: string, event: MouseEvent): void {
    if (this.editorDisabled() || this.editorReadonly()) return;
    if (this.disabledValues()[type].has(Number(item))) return;
    const parts = { ...this.activeParts(), [type]: Number(item) };
    this.draft.set(formatTimeParts(parts, this.format()));
    this.scheduleScroll();
    this.pick.emit({ value: this.draft(), e: event });
  }

  protected applyPreset(preset: { key: string; value: TimePickerValue | (() => TimePickerValue) }): void {
    if (this.editorDisabled() || this.editorReadonly()) return;
    const raw = typeof preset.value === 'function' ? preset.value() : preset.value;
    const normalized = normalizeTimeText(raw, this.format());
    if (!normalized) return;
    this.draft.set(normalized);
    this.scheduleScroll();
  }

  protected confirm(): void {
    if (this.editorDisabled() || this.editorReadonly()) return;
    const value = this.draft() || emptyTimeValue(this.format());
    this.commit(value, 'confirm');
    this.closePanel();
  }

  protected setNow(): void {
    if (this.editorDisabled() || this.editorReadonly()) return;
    this.draft.set(nowTimeValue(this.format()));
    this.scheduleScroll();
  }

  protected handleClear(event: MouseEvent): void {
    event.stopPropagation();
    if (this.editorDisabled() || this.editorReadonly()) return;
    this.commit(null, 'clear');
    this.closePanel();
  }

  protected itemClasses(type: TimePickerColumnType, item: string): string {
    const current = this.activeParts()[type];
    const number = Number(item);
    const disabled = this.disabledValues()[type].has(number);
    return [
      't-time-picker__panel-body-scroll-item',
      number === current ? 't-is-current' : '',
      disabled ? (this.hideDisabledTime() ? 't-is-hidden' : 't-is-disabled') : '',
    ]
      .filter(Boolean)
      .join(' ');
  }

  /** 是否没有内容：`undefined` / `null` / 空串都算空。 */
  protected contentEmpty(value: TimePickerContent): boolean {
    return isContentEmpty(value);
  }

  /** 把 `TemplateRef` 识别出来，供模板统一渲染文本 / 模板。 */
  protected asTemplate(value: unknown): TemplateRef<unknown> | null {
    return isTemplateContent(value) ? value : null;
  }

  private commit(value: TimePickerValue | null, trigger: TimePickerChangeEvent['trigger']): void {
    if (this.value() === undefined) this.innerValue.set(value);
    this.change.emit({ value, trigger });
  }

  /** 提交输入框里手输的时间；非法时回退到已有值。 */
  private commitInputText(close: boolean): void {
    const text = this.inputText();
    if (text === null) return;
    this.inputText.set(null);

    if (!text.trim()) {
      this.commit(null, 'clear');
      if (close) this.closePanel();
      return;
    }

    const normalized = normalizeTimeText(text, this.format());
    if (!normalized) return;

    this.commit(normalized, 'confirm');
    if (close) this.closePanel();
  }

  private closePanel(): void {
    this.applyVisible(false);
  }

  /** 打开面板后把每列滚动到当前值附近。 */
  private scheduleScroll(): void {
    setTimeout(() => this.scrollToCurrent(), 60);
  }

  private scrollToCurrent(): void {
    const document = this.hostRef.nativeElement.ownerDocument;
    const columns = document.querySelectorAll<HTMLElement>(
      '.t-time-picker__popup:not(.t-popup--hidden) .t-time-picker__panel-body-scroll',
    );
    columns.forEach((column) => {
      const current = column.querySelector<HTMLElement>('.t-is-current');
      if (!current) return;
      column.scrollTop = current.offsetTop - column.clientHeight / 2 + current.clientHeight / 2;
    });
  }
}
