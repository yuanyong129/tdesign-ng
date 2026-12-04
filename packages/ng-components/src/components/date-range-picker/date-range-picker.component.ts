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
  effect,
  inject,
  input,
  numberAttribute,
  output,
  signal,
  untracked,
} from '@angular/core';
import { TPopup } from '../popup';
import { mergePopupClassNames, mergePopupOptions, type PopupOptions } from '../popup/popup.types';
import { TSelect } from '../select';
import { InputOptionsDirective, limitInputText, type InputOptions } from '../input/input-options';
import {
  buildMonthCells,
  buildWeekRows,
  defaultFormat,
  endOfDay,
  formatDate,
  formatValue,
  isoWeekOf,
  isoWeekStart,
  parseDate,
  parseDateByFormat,
  startOfDay,
  weekLabels,
} from '../date-picker/date-picker-utils';
import {
  DatePickerCell,
  DatePickerMonthChangeTrigger,
  DatePickerStatus,
  DatePickerValueType,
  DatePickerYearChangeTrigger,
  DateValue,
  DisableDate,
  PresetsPlacement,
} from '../date-picker/date-picker.types';
import {
  buildTimeColumns,
  formatTimeParts,
  parseTimeParts,
} from '../time-picker/time-picker-utils';
import { TimePickerColumn, TimePickerColumnType } from '../time-picker/time-picker.types';
import {
  DateRangePickerBlurEvent,
  DateRangePickerCellRender,
  DateRangePickerChangeEvent,
  DateRangePickerConfirmEvent,
  DateRangePickerContent,
  DateRangePickerDisableTime,
  DateRangePickerFocusEvent,
  DateRangePickerInputEvent,
  DateRangePickerMode,
  DateRangePickerMonthChangeEvent,
  DateRangePickerPanelActiveDate,
  DateRangePickerPartial,
  DateRangePickerPickEvent,
  DateRangePickerPresetClickEvent,
  DateRangePickerRangeInputProps,
  DateRangePickerTimePickerProps,
  DateRangePickerYearChangeEvent,
  DateRangeValue,
  PresetDateRange,
} from './date-range-picker.types';

const SIZE_CLASS: Record<'small' | 'medium' | 'large', string> = {
  small: 't-size-s',
  medium: '',
  large: 't-size-l',
};

type PanelSide = 'left' | 'right';

const PANEL_PARTIAL: Record<PanelSide, DateRangePickerPartial> = { left: 'start', right: 'end' };

/** 面板里的一格（日期 / 月份 / 季度 / 年份都用它承载）。 */
interface PanelCell {
  date: Date;
  label: string;
  additional: boolean;
}

/** 周模式面板里的一行。 */
interface PanelWeekRow {
  week: number;
  weekYear: number;
  cells: PanelCell[];
  disabled: boolean;
}

/**
 * @zh 日期范围选择器，一次选择开始与结束日期。
 *
 * ```html
 * <t-date-range-picker [value]="range" (change)="range = $event.value" />
 * ```
 *
 * @en Date range picker; selects a start and an end date.
 */
@Component({
  selector: 't-date-range-picker',
  hostDirectives: [InitialRender],
  standalone: true,
  imports: [InputOptionsDirective, NgTemplateOutlet, TPopup, TSelect],
  templateUrl: './date-range-picker.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 't-date-range-picker' },
})
export class TDateRangePicker {
  protected readonly globalConfig = injectGlobalConfig(TConfigService);
  protected readonly globalLocale = computed(() => this.globalConfig.config());
  constructor() {
    effect(() => {
      if (this.formReadonly() || this.disabled()) untracked(() => { if (this.open()) this.closePanel(); });
    });
  }
  /**
   * @zh 选中的范围，受控用法。
   * @en Selected range in controlled mode.
   */
  readonly value = input<DateRangeValue | undefined>(undefined);

  /**
   * @zh 默认选中的范围，非受控用法。
   * @en Default range in uncontrolled mode.
   */
  readonly defaultValue = input<DateRangeValue | undefined>(undefined);

  /**
   * @zh 回传值的格式：格式串 / time-stamp / Date；不传时按 mode 与是否带时间推导。
   * @en Format of the emitted value: a format string, time-stamp or Date; derived from mode and time selection when omitted.
   * @defaultValue 'YYYY-MM-DD'
   */
  readonly valueType = input<DatePickerValueType | undefined>(undefined);

  /**
   * @zh 输入框显示的日期格式，默认与 valueType 一致。
   * @en Date format shown in the inputs; defaults to valueType.
   */
  readonly format = input<string | undefined>(undefined);

  /**
   * @zh 一周的起始日，0 为周日。
   * @en First day of the week; 0 means Sunday.
   * @defaultValue 1
   */
  readonly firstDayOfWeek = input(1, { transform: numberAttribute });

  /**
   * @zh 禁用日期，支持日期数组、范围对象与判断函数。
   * @en Disabled dates: an array, a range object or a predicate.
   */
  readonly disableDate = input<DisableDate | undefined>(undefined);

  /**
   * @zh 是否可清空。
   * @en Whether the range can be cleared.
   * @defaultValue false
   */
  readonly clearable = input(false, { transform: booleanAttribute });

  /**
   * @zh 是否禁用。
   * @en Whether the picker is disabled.
   * @defaultValue false
   */
  readonly disabled = input(false, { transform: booleanAttribute });

  /**
   * @zh 输入框尺寸。
   * @en Size of the inputs.
   * @defaultValue 'medium'
   * @values small, medium, large
   */
  readonly size = input<'small' | 'medium' | 'large'>('medium');

  /**
   * @zh 两个输入框的占位文案。
   * @en Placeholders of the two inputs.
   * @defaultValue ['开始日期', '结束日期']
   */
  readonly placeholder = input<string | [string, string] | undefined>(undefined);

  /**
   * @zh 预设范围：键为按钮文案，值为范围或返回范围的函数。
   * @en Preset ranges: key is the button label, value is a range or a factory.
   */
  readonly presets = input<PresetDateRange | undefined>(undefined);

  /**
   * @zh 预设范围的摆放位置。
   * @en Placement of the presets footer.
   * @defaultValue 'bottom'
   * @values left, top, right, bottom
   */
  readonly presetsPlacement = input<PresetsPlacement>('bottom');

  /**
   * @zh 是否允许在输入框里直接输入日期（Enter / 失焦提交）。
   * @en Whether dates can be typed in the inputs (committed on Enter or blur).
   * @defaultValue false
   */
  readonly allowInput = input(false, { transform: booleanAttribute });

  /**
   * @zh 两个输入框之间的分隔符。
   * @en Separator between the two inputs.
   * @defaultValue '-'
   */
  readonly separator = input<string | undefined>(undefined);

  /**
   * @zh 限制可选的日期范围：日期区间数组 / 区间数组的数组 / 判断函数。
   * `cancelRangeSelectLimit` 为 true 时本限制不再禁用面板单元格。
   * @en Restrict selectable dates: a range array, an array of ranges, or a predicate.
   * When `cancelRangeSelectLimit` is true this no longer disables panel cells.
   */
  readonly range = input<DateValue[] | Array<DateValue[]> | ((date: DateValue) => boolean) | undefined>(
    undefined,
  );

  /**
   * @zh 前置标签文案。
   * @en Label shown before the inputs.
   */
  readonly label = input<string | undefined>(undefined);

  /**
   * @zh 提示文案。
   * @en Tips below the input.
   */
  readonly tips = input<string | undefined>(undefined);

  /**
   * @zh 校验状态。
   * @en Validation status.
   * @defaultValue 'default'
   * @values default, success, warning, error
   */
  readonly status = input<DatePickerStatus>('default');

  /**
   * @zh 无边框模式。
   * @en Borderless mode.
   * @defaultValue false
   */
  readonly borderless = input(false, { transform: booleanAttribute });

  /**
   * @zh 只读状态（不可编辑、不可展开面板）。
   * @en Readonly state (not editable and the panel cannot open).
   * @defaultValue false
   */
  readonly readonly = input(false, { transform: booleanAttribute });
  protected readonly formReadonly = useFormReadonly(this.readonly);

  /**
   * @zh 是否允许选择时间（面板只展示一侧日期 + 时间列）。
   * @en Whether time can be selected (panel shows one date panel plus time columns).
   * @defaultValue false
   */
  readonly enableTimePicker = input(false, { transform: booleanAttribute });

  /**
   * @zh 未指定时间时开始 / 结束使用的默认时间。
   * @en Default start / end time when the value has no time part.
   * @defaultValue ['00:00:00', '23:59:59']
   */
  readonly defaultTime = input<string[]>(['00:00:00', '23:59:59']);

  /**
   * @zh 是否点「确定」后才提交（开启时间选择时生效）。
   * @en Whether the value is committed only after clicking confirm (with time selection).
   * @defaultValue true
   */
  readonly needConfirm = input(true, { transform: booleanAttribute });

  /**
   * @zh 面板模式：日期 / 周 / 月份 / 季度 / 年份，与上游取值一致。
   * 周模式下两个面板按行展示 ISO 周，点击任意一天选中整周；month / quarter / year 模式下每个面板按年展示对应粒度的格子。
   * @en Panel mode: date, week, month, quarter or year, same values as upstream.
   * In week mode each panel shows ISO week rows and clicking any day selects the whole week; month /
   * quarter / year modes render the matching granularity per year in each panel.
   * @defaultValue 'date'
   * @values date, week, month, quarter, year
   */
  readonly mode = input<DateRangePickerMode>('date');

  /**
   * @zh 自定义面板单元格文案：回调收到该格的日期值，返回要显示的字符串（不支持返回模板）。
   * @en Custom panel cell text: receives the cell value and returns the displayed string (templates are not supported).
   * @defaultValue undefined
   */
  readonly cell = input<DateRangePickerCellRender | undefined>(undefined);

  /**
   * @zh 没有选中值时，面板初始显示的年月；单个对象作用于两侧，`[左侧, 右侧]` 分别指定。
   * @en Initial panel year/month when there is no selected value; one object for both sides or `[left, right]`.
   * @defaultValue undefined
   */
  readonly panelActiveDate = input<DateRangePickerPanelActiveDate | undefined>(undefined);

  /**
   * @zh 在已有完整范围时，悬停日期是否显示预选高亮（false 时只高亮已选范围）。
   * @en Whether hovering previews the pending range when a complete range exists (false keeps the
   * committed range highlighted only).
   * @defaultValue true
   */
  readonly panelPreselection = input(true, { transform: booleanAttribute });

  /**
   * @zh 取消 `range` 区间对面板单元格的限制；`disableDate` 仍然生效。
   * @en Cancels the `range` window restriction on panel cells; `disableDate` still applies.
   * @defaultValue false
   */
  readonly cancelRangeSelectLimit = input(false, { transform: booleanAttribute });

  /**
   * @zh 时间列禁用候选：收到两端日期与当前侧，返回每列要禁用的值。
   * @en Disabled time candidates: receives both dates and the current side, returns values to disable per column.
   * @defaultValue undefined
   */
  readonly disableTime = input<DateRangePickerDisableTime | undefined>(undefined);

  /**
   * @zh 内嵌时间面板白名单（steps / hideDisabledTime）；格式、值与回调由组件掌握。
   * @en Embedded time panel whitelist (steps / hideDisabledTime); format, value and callbacks stay component-owned.
   * @defaultValue undefined
   */
  readonly timePickerProps = input<DateRangePickerTimePickerProps | undefined>(undefined);

  /**
   * @zh 两侧原生编辑区配置白名单（只收 inputProps）；尺寸、边框、只读、占位与前后缀由组件掌握。
   * @en Whitelist for the two native editors (only inputProps); size, border, readonly, placeholder and icons stay component-owned.
   * @defaultValue undefined
   */
  readonly rangeInputProps = input<DateRangePickerRangeInputProps | undefined>(undefined);

  /**
   * @zh 弹层配置白名单（位置 / 触发方式 / 延时 / 箭头 / 层级 / 销毁 / 类名等）。
   * 组件自身的显隐、禁用与面板容器类优先级最高。
   * @en Whitelisted popup options. Component-owned visibility, disabled state and panel container class win.
   * @defaultValue undefined
   */
  readonly popupProps = input<PopupOptions | undefined>(undefined);

  /**
   * @zh 后缀图标，替换默认日历图标；支持纯文本或模板。
   * @en Suffix icon replacing the default calendar icon; plain text or a template.
   * @defaultValue undefined
   */
  readonly suffixIcon = input<DateRangePickerContent>(undefined);

  /** @zh 选中范围变化 @en Emitted when the selected range changes */
  readonly change = output<DateRangePickerChangeEvent>();

  /** @zh 弹层显隐变化 @en Emitted when the popup visibility changes */
  readonly visibleChange = output<boolean>();

  /** @zh 输入框聚焦 @en Emitted when an editor is focused */
  readonly focus = output<DateRangePickerFocusEvent>();

  /** @zh 输入框失焦 @en Emitted when an editor is blurred */
  readonly blur = output<DateRangePickerBlurEvent>();

  /** @zh 输入框编辑（手输） @en Emitted while typing in an editor */
  readonly inputChange = output<DateRangePickerInputEvent>();

  /** @zh 面板单元格点击（每次点格都发，早于 change） @en Emitted on every cell click, before change */
  readonly pick = output<DateRangePickerPickEvent>();

  /** @zh 确认（点「确定」或两端齐自动确认） @en Emitted on confirm */
  readonly confirm = output<DateRangePickerConfirmEvent>();

  /** @zh 预设点击 @en Emitted when a preset is clicked */
  readonly presetClick = output<DateRangePickerPresetClickEvent>();

  /** @zh 面板月份变化 @en Emitted when a panel month changes */
  readonly monthChange = output<DateRangePickerMonthChangeEvent>();

  /** @zh 面板年份变化 @en Emitted when a panel year changes */
  readonly yearChange = output<DateRangePickerYearChangeEvent>();

  protected readonly open = signal(false);
  private readonly innerValue = signal<DateRangeValue | undefined>(undefined);
  private readonly hostRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly pendingStart = signal<Date | null>(null);
  private readonly pendingEnd = signal<Date | null>(null);
  protected readonly hoverDate = signal<Date | null>(null);
  private readonly draftStartText = signal<string | null>(null);
  private readonly draftEndText = signal<string | null>(null);
  protected readonly activeSide = signal<DateRangePickerPartial>('start');
  private readonly draftTimeStart = signal('');
  private readonly draftTimeEnd = signal('');

  protected readonly viewYear = signal(new Date().getFullYear());
  protected readonly viewMonth = signal(new Date().getMonth());
  protected readonly rightYear = signal(new Date().getFullYear());
  protected readonly rightMonth = signal(new Date().getMonth());

  /** 时间选择只在日期模式下生效（月 / 季 / 年模式没有时刻候选）。 */
  protected readonly isTimeMode = computed(
    () => this.enableTimePicker() && this.mode() === 'date',
  );

  /** 实际使用的回传格式；未显式指定时按 mode 与是否带时间推导。 */
  protected readonly effectiveValueType = computed<DatePickerValueType>(() => {
    if (this.valueType()) return this.valueType() as DatePickerValueType;
    switch (this.mode()) {
      case 'year':
        return 'YYYY';
      case 'month':
        return 'YYYY-MM';
      case 'quarter':
        return 'YYYY-[Q]Q';
      case 'week':
        return 'YYYY-[W]WW';
      default:
        return this.isTimeMode() ? 'YYYY-MM-DD HH:mm:ss' : 'YYYY-MM-DD';
    }
  });

  protected readonly currentValue = computed<DateRangeValue>(() => {
    if (this.value() !== undefined) return this.value() as DateRangeValue;
    if (this.innerValue() !== undefined) return this.innerValue() as DateRangeValue;
    return (this.defaultValue() ?? []) as DateRangeValue;
  });

  protected readonly committedStart = computed<Date | null>(() =>
    parseDate(this.currentValue()[0], this.effectiveValueType()),
  );

  protected readonly committedEnd = computed<Date | null>(() =>
    parseDate(this.currentValue()[1], this.effectiveValueType()),
  );

  protected readonly startDate = computed<Date | null>(
    () => this.pendingStart() ?? this.committedStart(),
  );

  protected readonly endDate = computed<Date | null>(() => {
    if (this.pendingStart()) return this.pendingEnd();
    return this.committedEnd();
  });

  protected readonly hasValue = computed(
    () => !!this.startDate() || !!this.endDate(),
  );

  protected readonly displayFormat = computed(() => {
    const localeFormat =
      this.mode() === 'date' && !this.isTimeMode()
        ? this.globalLocale().datePicker?.format
        : undefined;
    return this.format() ?? localeFormat ?? defaultFormat(this.effectiveValueType());
  });

  /** 时间面板格式：取显示格式里的 HH/mm/ss token，缺省 HH:mm:ss。 */
  protected readonly timeFormat = computed(() => {
    const tokens = this.displayFormat().match(/HH|mm|ss/g);
    return tokens?.length ? tokens.join(':') : 'HH:mm:ss';
  });

  protected readonly timeColumns = computed<TimePickerColumn[]>(() =>
    buildTimeColumns(this.timeFormat(), this.timePickerProps()?.steps ?? [1, 1, 1]),
  );

  private readonly hideDisabledTime = computed(() => this.timePickerProps()?.hideDisabledTime ?? true);

  /** 每列被 disableTime 禁用的候选值。 */
  protected readonly disabledTimeValues = computed<Record<TimePickerColumnType, Set<number>>>(() => {
    const result: Record<TimePickerColumnType, Set<number>> = {
      hour: new Set<number>(),
      minute: new Set<number>(),
      second: new Set<number>(),
    };
    const disableTime = this.disableTime();
    if (!disableTime || !this.isTimeMode()) return result;
    const times: Array<Date | null> = [this.startDate(), this.endDate()];
    const disabled = disableTime(times, { partial: this.activeSide() }) ?? {};
    for (const type of ['hour', 'minute', 'second'] as TimePickerColumnType[]) {
      for (const value of disabled[type] ?? []) {
        if (Number.isFinite(value)) result[type].add(Number(value));
      }
    }
    return result;
  });

  protected readonly activeTime = computed(() =>
    this.activeSide() === 'start' ? this.draftTimeStart() : this.draftTimeEnd(),
  );

  protected readonly activeTimeParts = computed(() =>
    parseTimeParts(this.activeTime(), this.timeFormat()),
  );

  protected readonly timeViewerText = computed(() =>
    formatTimeParts(this.activeTimeParts(), this.timeFormat()),
  );

  protected readonly showConfirm = computed(
    () => this.isTimeMode() && this.needConfirm(),
  );

  /** 时间模式下是否已有可提交的两端日期。 */
  protected readonly canConfirm = computed(
    () =>
      (!!this.pendingStart() && !!this.pendingEnd()) ||
      (!this.pendingStart() && !!this.committedStart() && !!this.committedEnd()),
  );

  protected readonly startText = computed(() => {
    if (this.draftStartText() !== null) return this.draftStartText() as string;
    const date = this.committedStart();
    return date ? formatDate(date, this.displayFormat()) : '';
  });

  protected readonly endText = computed(() => {
    if (this.draftEndText() !== null) return this.draftEndText() as string;
    const date = this.committedEnd();
    return date ? formatDate(date, this.displayFormat()) : '';
  });

  protected readonly presetEntries = computed(() =>
    Object.entries(this.presets() ?? {}).map(([key, value]) => ({ key, value })),
  );

  protected readonly isRowPlacement = computed(
    () => this.presetsPlacement() === 'left' || this.presetsPlacement() === 'right',
  );

  protected readonly presetsAtTop = computed(() => {
    const placement = this.presetsPlacement();
    return placement === 'top' || placement === 'left';
  });

  protected readonly presetsAtBottom = computed(() => {
    const placement = this.presetsPlacement();
    return placement === 'bottom' || placement === 'right';
  });

  protected readonly footerClasses = computed(
    () => `t-date-picker__footer t-date-picker__footer--${this.presetsPlacement()}`,
  );

  protected readonly showFooter = computed(
    () => this.presetEntries().length > 0 || this.showConfirm(),
  );

  protected readonly startPlaceholder = computed(() => {
    const placeholder = this.placeholder() ?? this.globalLocale().datePicker?.placeholder?.date ?? '';
    return Array.isArray(placeholder) ? placeholder[0] : placeholder;
  });

  protected readonly endPlaceholder = computed(() => {
    const placeholder = this.placeholder();
    return Array.isArray(placeholder) ? placeholder[1] : placeholder;
  });

  // 左右两个输入框共享同一个可见 label，读屏需要能区分「开始 / 结束」，否则两侧同名。
  protected readonly startAriaLabel = computed(() =>
    this.label() ? `${this.label()} 开始日期` : '开始日期',
  );

  protected readonly endAriaLabel = computed(() =>
    this.label() ? `${this.label()} 结束日期` : '结束日期',
  );

  protected readonly startFocused = computed(
    () => this.open() && !this.pendingStart(),
  );

  protected readonly endFocused = computed(
    () => this.open() && !!this.pendingStart() && !this.pendingEnd(),
  );

  protected readonly rangeInputClasses = computed(() => {
    const classes = ['t-range-input', 't-range-input--prefix', 't-range-input--suffix'];
    const sizeClass = SIZE_CLASS[this.size()];
    if (sizeClass) classes.push(sizeClass);
    if (this.open()) classes.push('t-is-focused');
    if (this.disabled()) classes.push('t-is-disabled');
    if (this.formReadonly()) classes.push('t-is-readonly');
    if (this.borderless()) classes.push('t-range-input--borderless');
    if (this.status() !== 'default') classes.push(`t-is-${this.status()}`);
    return classes.join(' ');
  });

  protected readonly popupClasses = computed(() => {
    const classes = ['t-range-input-popup'];
    if (this.open()) classes.push('t-range-input-popup--visible');
    return classes.join(' ');
  });

  /** 合并后的弹层配置：显式 `popupProps` 覆盖组件默认。 */
  protected readonly popupOptions = computed<PopupOptions>(() => mergePopupOptions(this.popupProps()));

  /** 面板容器类：保留组件语义类，再叠加 popupProps.overlayClassName。 */
  protected readonly overlayClassNames = computed(() =>
    mergePopupClassNames('t-date-range-picker__panel-container', this.popupOptions().overlayClassName),
  );

  protected readonly normalizedFirstDayOfWeek = computed(
    () => ((this.firstDayOfWeek() % 7) + 7) % 7,
  );

  protected readonly weekLabels = computed(() => Array.from({ length: 7 }, (_, i) => this.globalLocale().datePicker?.weekdays?.[(this.normalizedFirstDayOfWeek() + i + 6) % 7] ?? weekLabels(this.normalizedFirstDayOfWeek())[i]));

  protected readonly monthOptions = computed(() =>
    Array.from({ length: 12 }, (_, index) => ({ label: this.monthLabel(index), value: index })),
  );

  protected readonly leftYearOptions = computed(() => this.buildYearOptions(this.viewYear()));
  protected readonly rightYearOptions = computed(() => this.buildYearOptions(this.rightYear()));

  /**
   * 翻页按钮的可访问名：按 mode 取语言包里「上/下一个 月 / 年 / 十年」与「当前」，
   * 与上游 Header 的 labelMap 一致；缺 key 时回退中文，不返回 undefined。
   */
  protected readonly jumperTips = computed(() => {
    const locale = this.globalLocale().datePicker;
    const text = (key: string, fallback: string): string => {
      const value = locale?.[key];
      return typeof value === 'string' && value ? value : fallback;
    };
    const current = text('now', '当前');
    if (this.mode() === 'year') {
      return { prev: text('preDecade', '上个十年'), current, next: text('nextDecade', '下个十年') };
    }
    if (this.mode() === 'month' || this.mode() === 'quarter') {
      return { prev: text('preYear', '上一年'), current, next: text('nextYear', '下一年') };
    }
    return { prev: text('preMonth', '上个月'), current, next: text('nextMonth', '下个月') };
  });

  /** 两侧原生编辑区的 InputOptions（rangeInputProps.inputProps）。 */
  protected readonly fieldOptions = computed<[InputOptions | undefined, InputOptions | undefined]>(() => {
    const options = this.rangeInputProps()?.inputProps;
    if (!options) return [undefined, undefined];
    if (Array.isArray(options)) {
      const list = options as ReadonlyArray<InputOptions | undefined>;
      return [list[0], list[1]];
    }
    return [options as InputOptions, options as InputOptions];
  });

  /** 两侧只读：组件只读、表单只读或该侧 inputProps.readonly。 */
  protected readonly readonlyFields = computed<[boolean, boolean]>(() => {
    const base = this.formReadonly();
    return [base || !!this.fieldOptions()[0]?.readonly, base || !!this.fieldOptions()[1]?.readonly];
  });

  /** 两侧禁用：组件禁用或该侧 inputProps.disabled。 */
  protected readonly disabledFields = computed<[boolean, boolean]>(() => {
    const base = this.disabled();
    return [base || !!this.fieldOptions()[0]?.disabled, base || !!this.fieldOptions()[1]?.disabled];
  });

  /** 当前显示的面板：时间模式只显示活动侧，其它模式左右都显示。 */
  protected readonly visibleSides = computed<PanelSide[]>(() =>
    this.isTimeMode() ? [this.activeSide() === 'start' ? 'left' : 'right'] : ['left', 'right'],
  );

  /** 两侧面板的单元格（date / week 之外的四种模式共用）。 */
  protected readonly panelCells = computed<Record<PanelSide, PanelCell[][]>>(() => ({
    left: this.buildPanelCells('left'),
    right: this.buildPanelCells('right'),
  }));

  /** 两侧周面板的行。 */
  protected readonly panelWeekRows = computed<Record<PanelSide, PanelWeekRow[]>>(() => ({
    left: this.buildPanelWeekRows('left'),
    right: this.buildPanelWeekRows('right'),
  }));

  /** 提示文案的类名；与库内 RangeInput 一致，状态色由 `t-tips.t-is-{status}` 提供。 */
  protected readonly tipsClasses = computed(
    () => `t-range-input__tips t-tips t-is-${this.status()}`,
  );

  /** 已有完整范围且关闭预选时，未开始新选择的情况下 hover 不再显示预选高亮。 */
  protected readonly hidePreselection = computed(
    () =>
      !this.panelPreselection() &&
      !this.pendingStart() &&
      !!this.committedStart() &&
      !!this.committedEnd(),
  );

  /** hover 预选出来的范围（替换当前活动侧）。 */
  protected readonly previewRange = computed<{ start: Date; end: Date } | null>(() => {
    const hover = this.hoverDate();
    if (!hover || this.hidePreselection()) return null;
    const pending = this.pendingStart();
    if (pending && !this.pendingEnd()) return this.orderedRange(pending, hover);
    const start = this.committedStart();
    const end = this.committedEnd();
    if (!start || !end) return null;
    return this.activeSide() === 'start' ? this.orderedRange(hover, end) : this.orderedRange(start, hover);
  });

  protected handleVisibleChange(visible: boolean): void {
    if (this.disabled() || this.formReadonly()) return;
    this.open.set(visible);
    this.visibleChange.emit(visible);
    this.pendingStart.set(null);
    this.pendingEnd.set(null);
    this.hoverDate.set(null);
    this.draftStartText.set(null);
    this.draftEndText.set(null);
    if (!visible) return;

    this.syncPanelsOnOpen();
    if (!this.isTimeMode()) return;

    const start = this.committedStart();
    const end = this.committedEnd();
    this.draftTimeStart.set(
      start ? this.timeTextOf(start) : (this.defaultTime()[0] ?? '00:00:00'),
    );
    this.draftTimeEnd.set(
      end ? this.timeTextOf(end) : (this.defaultTime()[1] ?? '23:59:59'),
    );
    this.activeSide.set(start && !end ? 'end' : 'start');
    this.scheduleScrollTime();
  }

  protected selectCell(side: PanelSide, cell: PanelCell, event: MouseEvent): void {
    if (this.formReadonly() || this.disabled()) return;
    if (this.isDateDisabled(cell.date)) return;
    this.applyPick(this.periodStart(cell.date), event);
  }

  /** 周模式：点任意一天选中整周。 */
  protected selectWeek(side: PanelSide, row: PanelWeekRow, cell: PanelCell, event: MouseEvent): void {
    if (this.formReadonly() || this.disabled()) return;
    if (row.disabled || this.isDateDisabled(cell.date)) return;
    this.applyPick(isoWeekStart(row.weekYear, row.week), event);
  }

  /** 把一次面板选择写入当前活动侧；两侧齐了就提交。 */
  private applyPick(date: Date, event: MouseEvent): void {
    const target: PanelSide = this.isTimeMode()
      ? (this.activeSide() === 'start' ? 'left' : 'right')
      : this.pendingStart()
        ? 'right'
        : 'left';
    this.pick.emit({
      value: formatValue(date, this.effectiveValueType()),
      partial: PANEL_PARTIAL[target],
      e: event,
    });
    this.hoverDate.set(null);

    if (this.isTimeMode()) {
      if (target === 'left') {
        this.pendingStart.set(date);
        this.pendingEnd.set(null);
        this.activeSide.set('end');
        this.scheduleScrollTime();
        return;
      }
      this.pendingEnd.set(date);
      if (!this.needConfirm()) this.confirmTimeRange();
      return;
    }

    if (target === 'left') {
      this.pendingStart.set(date);
      this.pendingEnd.set(null);
      this.activeSide.set('end');
      return;
    }
    const start = this.pendingStart();
    const end = date;
    if (!start) {
      this.pendingStart.set(date);
      this.pendingEnd.set(null);
      this.activeSide.set('end');
      return;
    }
    if (this.pendingEnd()) {
      this.pendingStart.set(date);
      this.pendingEnd.set(null);
      this.activeSide.set('end');
      return;
    }
    if (end < start) this.commitRange(end, start);
    else this.commitRange(start, end);
  }

  protected selectTime(type: TimePickerColumnType, item: string): void {
    if (this.formReadonly() || this.disabled()) return;
    if (this.disabledTimeValues()[type].has(Number(item))) return;
    const parts = { ...this.activeTimeParts(), [type]: Number(item) };
    const text = formatTimeParts(parts, this.timeFormat());
    if (this.activeSide() === 'start') this.draftTimeStart.set(text);
    else this.draftTimeEnd.set(text);
  }

  protected timeItemClasses(type: TimePickerColumnType, item: string): string {
    const number = Number(item);
    const disabled = this.disabledTimeValues()[type].has(number);
    return [
      't-time-picker__panel-body-scroll-item',
      number === this.activeTimeParts()[type] ? 't-is-current' : '',
      disabled ? (this.hideDisabledTime() ? 't-is-hidden' : 't-is-disabled') : '',
    ]
      .filter(Boolean)
      .join(' ');
  }

  /** 时间模式下点「确定」：合并两端日期与时间后提交。 */
  protected confirmTimeRange(event?: MouseEvent): void {
    if (this.formReadonly() || this.disabled()) return;
    const start = this.pendingStart() ?? this.committedStart();
    const end = this.pendingEnd() ?? this.committedEnd();
    if (!start || !end) return;
    this.confirm.emit({
      date: [start, end],
      partial: this.activeSide(),
      e: event,
    });
    this.commitRangeWithTime(start, end);
  }

  protected handleCellEnter(cell: PanelCell): void {
    if (!this.open() || this.hidePreselection()) return;
    if (this.isDateDisabled(cell.date)) return;
    this.hoverDate.set(cell.date);
  }

  protected handleCellLeave(): void {
    this.hoverDate.set(null);
  }

  protected handleInputText(side: PanelSide, event: Event): void {
    if (!this.allowInput() || this.disabled() || this.formReadonly()) return;
    const input = event.target as HTMLInputElement;
    const next = limitInputText(input.value, this.fieldOptions()[side === 'left' ? 0 : 1]);
    if (next !== input.value) input.value = next;
    if (side === 'left') this.draftStartText.set(next);
    else this.draftEndText.set(next);
    this.inputChange.emit({
      input: next,
      value: this.currentValue(),
      partial: PANEL_PARTIAL[side],
      e: event as InputEvent,
    });
    if (!this.open()) this.openFromInput();
  }

  protected handleInputClick(event: MouseEvent): void {
    if (!this.allowInput()) return;
    event.stopPropagation();
    if (this.disabled() || this.formReadonly()) return;
    if (!this.open()) this.openFromInput();
  }

  protected handleInputEnter(): void {
    if (!this.allowInput()) return;
    this.commitTypedRange();
  }

  protected handleFocus(side: PanelSide, event: FocusEvent): void {
    this.focus.emit({ value: this.currentValue(), partial: PANEL_PARTIAL[side], e: event });
  }

  protected handleBlur(side: PanelSide, event: FocusEvent): void {
    this.handleInputBlur();
    this.blur.emit({ value: this.currentValue(), partial: PANEL_PARTIAL[side], e: event });
  }

  protected handleInputBlur(): void {
    if (!this.allowInput()) return;
    if (this.draftStartText() !== null || this.draftEndText() !== null) this.commitTypedRange();
  }

  protected applyPreset(preset: { key: string; value: DateRangeValue | (() => DateRangeValue) }, event: MouseEvent): void {
    const raw = typeof preset.value === 'function' ? preset.value() : preset.value;
    const start = parseDate(raw[0], this.effectiveValueType());
    const end = parseDate(raw[1], this.effectiveValueType());
    if (!start || !end) return;
    this.presetClick.emit({ preset: { [preset.key]: preset.value }, e: event });
    this.commitRange(end < start ? end : start, end < start ? start : end, 'preset');
  }

  protected handleClear(event: MouseEvent): void {
    event.stopPropagation();
    if (this.disabled() || this.formReadonly()) return;
    this.commit([], 'clear');
    this.closePanel();
  }

  protected jumpPanel(side: PanelSide, delta: number, event?: MouseEvent): void {
    const prevYear = side === 'left' ? this.viewYear() : this.rightYear();
    const prevMonth = side === 'left' ? this.viewMonth() : this.rightMonth();
    const step = this.mode() === 'year' ? 120 : this.mode() === 'month' || this.mode() === 'quarter' ? 12 : 1;
    const next = new Date(prevYear, prevMonth + delta * step, 1);
    this.setPanel(side, next.getFullYear(), next.getMonth());
    this.ensurePanelOrder(side);
    this.emitPanelChange(side, prevYear, prevMonth, delta < 0 ? 'month-arrow-previous' : 'month-arrow-next', event);
  }

  protected jumpPanelToToday(side: PanelSide, event?: MouseEvent): void {
    const prevYear = side === 'left' ? this.viewYear() : this.rightYear();
    const prevMonth = side === 'left' ? this.viewMonth() : this.rightMonth();
    const today = new Date();
    this.setPanel(side, today.getFullYear(), today.getMonth());
    this.ensurePanelOrder(side);
    this.emitPanelChange(side, prevYear, prevMonth, 'today', event);
  }

  protected jumpPanelToMonth(side: PanelSide, month: unknown): void {
    const value = Number(month);
    if (Number.isNaN(value)) return;
    const prevYear = side === 'left' ? this.viewYear() : this.rightYear();
    const prevMonth = side === 'left' ? this.viewMonth() : this.rightMonth();
    this.setPanel(side, prevYear, value);
    this.emitPanelChange(side, prevYear, prevMonth, 'month-select');
  }

  protected jumpPanelToYear(side: PanelSide, year: unknown): void {
    const value = Number(year);
    if (Number.isNaN(value)) return;
    const prevYear = side === 'left' ? this.viewYear() : this.rightYear();
    const prevMonth = side === 'left' ? this.viewMonth() : this.rightMonth();
    this.setPanel(side, value, prevMonth);
    this.ensurePanelOrder(side);
    this.emitPanelChange(side, prevYear, prevMonth, 'year-select');
  }

  /** 面板年份 / 月份取值（模板用）。 */
  protected panelYear(side: PanelSide): number {
    return side === 'left' ? this.viewYear() : this.rightYear();
  }

  protected panelMonth(side: PanelSide): number {
    return side === 'left' ? this.viewMonth() : this.rightMonth();
  }

  protected panelYearOptions(side: PanelSide): Array<{ label: string; value: number }> {
    return side === 'left' ? this.leftYearOptions() : this.rightYearOptions();
  }

  /** 面板格子的类名：已选 / 区间高亮 / 预选高亮 / 禁用 / 相邻月。 */
  protected cellClasses(cell: PanelCell): string {
    const classes = ['t-date-picker__cell'];
    const start = this.startDate();
    const end = this.endDate();
    const preview = this.previewRange();
    const key = this.periodKey(cell.date);

    if (this.isSamePeriod(cell.date, new Date())) classes.push('t-date-picker__cell--now');
    if (start && this.isSamePeriod(cell.date, start)) {
      classes.push('t-date-picker__cell--active', 't-date-picker__cell--active-start');
    }
    if (end && this.isSamePeriod(cell.date, end)) {
      classes.push('t-date-picker__cell--active', 't-date-picker__cell--active-end');
    }
    if (start && end && key > this.periodKey(start) && key < this.periodKey(end)) {
      classes.push('t-date-picker__cell--highlight');
    }
    if (preview && key >= this.periodKey(preview.start) && key <= this.periodKey(preview.end)) {
      classes.push('t-date-picker__cell--hover-highlight');
    }
    if (this.isDateDisabled(cell.date)) classes.push('t-date-picker__cell--disabled');
    if (cell.additional) classes.push('t-date-picker__cell--additional');
    return classes.join(' ');
  }

  protected weekRowClasses(row: PanelWeekRow): string {
    const active = this.isActivePeriod(isoWeekStart(row.weekYear, row.week));
    return [
      't-date-picker__table-week-row',
      active ? 't-date-picker__table-week-row--active' : '',
      row.disabled ? 't-date-picker__table-week-row--disabled' : '',
    ]
      .filter(Boolean)
      .join(' ');
  }

  /** 是否命中已选范围（按 mode 粒度比较）。 */
  private isActivePeriod(date: Date): boolean {
    const start = this.startDate();
    return !!start && this.isSamePeriod(date, start);
  }

  protected isDateDisabled(date: Date): boolean {
    if (this.range() !== undefined && this.isOutsideRange(date)) return true;

    const disableDate = this.disableDate();
    if (!disableDate) return false;

    if (typeof disableDate === 'function') return disableDate(this.periodStart(date));

    if (Array.isArray(disableDate)) {
      return disableDate.some((item) => {
        const parsed = parseDate(item, this.effectiveValueType());
        return parsed ? this.isSamePeriod(parsed, date) : false;
      });
    }

    const periodStart = this.periodStart(date);
    const parseBound = (value: DateValue | undefined): Date | null =>
      value === undefined ? null : parseDate(value, this.effectiveValueType());

    const from = parseBound(disableDate.from);
    const to = parseBound(disableDate.to);
    const before = parseBound(disableDate.before);
    const after = parseBound(disableDate.after);

    // 与上游一致：用该格所属区间的起点做比较，月 / 季 / 年模式下「起点在允许范围内」即可选。
    if (from && periodStart < startOfDay(from)) return true;
    if (to && periodStart > endOfDay(to)) return true;
    if (before && periodStart < startOfDay(before)) return true;
    if (after && periodStart > endOfDay(after)) return true;
    return false;
  }

  /** 判断某个日期是否落在 `range` 限定的可选范围内（按 mode 粒度做区间重叠）。 */
  private isOutsideRange(date: Date): boolean {
    const range = this.range();
    if (range === undefined) return false;
    if (this.cancelRangeSelectLimit()) return false;

    if (typeof range === 'function') {
      return !range(formatValue(this.periodStart(date), this.effectiveValueType()));
    }

    if (!Array.isArray(range) || range.length === 0) return false;

    const windows: DateValue[][] = Array.isArray(range[0])
      ? (range as DateValue[][])
      : [range as DateValue[]];

    const periodStart = this.periodStart(date);
    const periodEnd = this.periodEnd(date);
    const detailMode = this.mode() === 'date' || this.mode() === 'week';

    return !windows.some(([from, to]) => {
      const start = parseDate(from, this.effectiveValueType());
      const end = parseDate(to, this.effectiveValueType());
      if (!start || !end) return false;
      if (detailMode) {
        const day = this.mode() === 'week' ? periodStart : startOfDay(date);
        return day >= startOfDay(start) && day <= endOfDay(end);
      }
      return periodStart <= endOfDay(end) && periodEnd >= startOfDay(start);
    });
  }

  /** 按 mode 取「这一格所属区间的起点」。 */
  private periodStart(date: Date): Date {
    const mode = this.mode();
    if (mode === 'week') {
      const { year, week } = isoWeekOf(date);
      return isoWeekStart(year, week);
    }
    if (mode === 'month') return new Date(date.getFullYear(), date.getMonth(), 1);
    if (mode === 'quarter') return new Date(date.getFullYear(), Math.floor(date.getMonth() / 3) * 3, 1);
    if (mode === 'year') return new Date(date.getFullYear(), 0, 1);
    return startOfDay(date);
  }

  /** 按 mode 取「这一格所属区间的终点」。 */
  private periodEnd(date: Date): Date {
    const start = this.periodStart(date);
    const mode = this.mode();
    if (mode === 'week') return new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6, 23, 59, 59, 999);
    if (mode === 'month') return new Date(start.getFullYear(), start.getMonth() + 1, 0, 23, 59, 59, 999);
    if (mode === 'quarter') return new Date(start.getFullYear(), start.getMonth() + 3, 0, 23, 59, 59, 999);
    if (mode === 'year') return new Date(start.getFullYear(), 11, 31, 23, 59, 59, 999);
    return endOfDay(date);
  }

  private periodKey(date: Date): number {
    return this.periodStart(date).getTime();
  }

  /** 按 mode 粒度判断两个日期是否属于同一格。 */
  private isSamePeriod(left: Date, right: Date): boolean {
    return this.periodKey(left) === this.periodKey(right);
  }

  private orderedRange(left: Date, right: Date): { start: Date; end: Date } {
    return this.periodKey(left) <= this.periodKey(right)
      ? { start: left, end: right }
      : { start: right, end: left };
  }

  private buildPanelCells(side: PanelSide): PanelCell[][] {
    const year = this.panelYear(side);
    const month = this.panelMonth(side);
    switch (this.mode()) {
      case 'month':
        return this.chunkRows(
          Array.from({ length: 12 }, (_, index) =>
            this.createCell(new Date(year, index, 1), this.monthLabel(index), false),
          ),
          3,
        );
      case 'quarter':
        return [
          Array.from({ length: 4 }, (_, index) =>
            this.createCell(new Date(year, index * 3, 1), `Q${index + 1}`, false),
          ),
        ];
      case 'year': {
        const start = Math.floor(year / 10) * 10;
        return this.chunkRows(
          Array.from({ length: 12 }, (_, index) => {
            const value = start + index;
            return this.createCell(new Date(value, 0, 1), String(value), false);
          }),
          3,
        );
      }
      default:
        return buildMonthCells(year, month, this.normalizedFirstDayOfWeek()).map((row) =>
          row.map((cell) => this.createCell(cell.date, String(cell.day), cell.additional)),
        );
    }
  }

  private buildPanelWeekRows(side: PanelSide): PanelWeekRow[] {
    const rows = buildWeekRows(
      buildMonthCells(this.panelYear(side), this.panelMonth(side), this.normalizedFirstDayOfWeek()),
    );
    return rows.map((row) => ({
      week: row.week,
      weekYear: row.weekYear,
      disabled: row.cells.every((cell) => this.isDateDisabled(cell.date)),
      cells: row.cells.map((cell: DatePickerCell) =>
        this.createCell(cell.date, String(cell.day), cell.additional),
      ),
    }));
  }

  private createCell(date: Date, fallback: string, additional: boolean): PanelCell {
    const render = this.cell();
    return {
      date,
      label: render ? render(formatValue(date, this.effectiveValueType())) : fallback,
      additional,
    };
  }

  private monthLabel(index: number): string {
    return this.globalLocale().datePicker?.months?.[index] ?? `${index + 1} 月`;
  }

  /** 打开面板时把两侧定位到已选范围 / panelActiveDate / 今天。 */
  private syncPanelsOnOpen(): void {
    const left = this.committedStart() ?? this.panelActiveDateOf('start') ?? new Date();
    const right = this.committedEnd() ?? this.panelActiveDateOf('end') ?? this.nextPanelDate(left);
    this.setPanel('left', left.getFullYear(), left.getMonth());
    this.setPanel('right', right.getFullYear(), right.getMonth());
    this.ensurePanelOrder('left');
  }

  private panelActiveDateOf(partial: DateRangePickerPartial): Date | null {
    const active = this.panelActiveDate();
    if (!active) return null;
    const entry = Array.isArray(active) ? (partial === 'start' ? active[0] : active[1]) : active;
    if (!entry) return null;

    let year: number | null = null;
    if (entry.year !== undefined) {
      const parsed = parseDate(entry.year, 'YYYY');
      if (parsed) year = parsed.getFullYear();
    }

    let month: number | null = null;
    if (typeof entry.month === 'number' && Number.isFinite(entry.month)) {
      month = Math.min(Math.max(Math.floor(entry.month) - 1, 0), 11);
    } else if (entry.month !== undefined) {
      const parsed = parseDate(entry.month, 'YYYY-MM');
      if (parsed) month = parsed.getMonth();
    }

    if (year === null && month === null) return null;
    return new Date(year ?? new Date().getFullYear(), month ?? 0, 1);
  }

  /** 同 month / quarter / year 模式下右面板该往后跳多少。 */
  private nextPanelDate(date: Date): Date {
    const mode = this.mode();
    if (mode === 'year') return new Date(date.getFullYear() + 10, 0, 1);
    if (mode === 'month' || mode === 'quarter') return new Date(date.getFullYear() + 1, 0, 1);
    return new Date(date.getFullYear(), date.getMonth() + 1, 1);
  }

  private setPanel(side: PanelSide, year: number, month: number): void {
    if (side === 'left') {
      this.viewYear.set(year);
      this.viewMonth.set(month);
    } else {
      this.rightYear.set(year);
      this.rightMonth.set(month);
    }
  }

  /** 左面板越过右面板时把右面板推到后面（保持两面板有序）。 */
  private ensurePanelOrder(side: PanelSide): void {
    if (side !== 'left') return;
    const mode = this.mode();
    if (mode === 'date' || mode === 'week') {
      if (this.rightYear() * 12 + this.rightMonth() <= this.viewYear() * 12 + this.viewMonth()) {
        const next = new Date(this.viewYear(), this.viewMonth() + 1, 1);
        this.rightYear.set(next.getFullYear());
        this.rightMonth.set(next.getMonth());
      }
      return;
    }
    if (mode === 'year') {
      const decade = Math.floor(this.viewYear() / 10);
      if (Math.floor(this.rightYear() / 10) <= decade) this.rightYear.set((decade + 1) * 10);
      return;
    }
    if (this.rightYear() <= this.viewYear()) this.rightYear.set(this.viewYear() + 1);
  }

  private emitPanelChange(
    side: PanelSide,
    prevYear: number,
    prevMonth: number,
    trigger: DatePickerMonthChangeTrigger | DatePickerYearChangeTrigger,
    event?: MouseEvent,
  ): void {
    const partial = PANEL_PARTIAL[side];
    const year = this.panelYear(side);
    const month = this.panelMonth(side);
    const date = this.committedDates();
    if (year !== prevYear) {
      const yearTrigger: DatePickerYearChangeTrigger =
        trigger === 'today' || trigger === 'year-select'
          ? trigger
          : (trigger.replace('month-', 'year-') as DatePickerYearChangeTrigger);
      this.yearChange.emit({ partial, year, date, trigger: yearTrigger, e: event });
    }
    if (
      month !== prevMonth &&
      (trigger === 'month-select' ||
        trigger === 'month-arrow-next' ||
        trigger === 'month-arrow-previous' ||
        trigger === 'today')
    ) {
      this.monthChange.emit({ partial, month, date, trigger, e: event });
    }
  }

  private committedDates(): Date[] {
    return [this.committedStart(), this.committedEnd()].filter((date): date is Date => !!date);
  }

  private timeTextOf(date: Date): string {
    return formatTimeParts(
      { hour: date.getHours(), minute: date.getMinutes(), second: date.getSeconds() },
      this.timeFormat(),
    );
  }

  /** 打开面板后把时间列滚动到当前值附近。 */
  private scheduleScrollTime(): void {
    setTimeout(() => this.scrollTimeColumns(), 60);
  }

  private scrollTimeColumns(): void {
    const columns = document.querySelectorAll<HTMLElement>(
      '.t-date-range-picker__panel-container:not(.t-popup--hidden) .t-date-picker__panel-time .t-time-picker__panel-body-scroll',
    );
    columns.forEach((column) => {
      const current = column.querySelector<HTMLElement>('.t-is-current');
      if (!current) return;
      column.scrollTop = current.offsetTop - column.clientHeight / 2 + current.clientHeight / 2;
    });
  }

  /** 时间模式：把草稿时间合并到两端日期后提交。 */
  private commitRangeWithTime(start: Date, end: Date): void {
    const startDate = new Date(start);
    const endDate = new Date(end);
    const startParts = parseTimeParts(this.draftTimeStart(), this.timeFormat());
    const endParts = parseTimeParts(this.draftTimeEnd(), this.timeFormat());
    startDate.setHours(startParts.hour, startParts.minute, startParts.second, 0);
    endDate.setHours(endParts.hour, endParts.minute, endParts.second, 0);

    const orderedStart = endDate < startDate ? endDate : startDate;
    const orderedEnd = endDate < startDate ? startDate : endDate;
    this.commit(
      [
        formatValue(orderedStart, this.effectiveValueType()),
        formatValue(orderedEnd, this.effectiveValueType()),
      ],
      'confirm',
    );
    this.closePanel();
  }

  /** 从输入框直接打开面板（不重置用户正在输入的内容）。 */
  private openFromInput(): void {
    this.open.set(true);
    this.visibleChange.emit(true);
    this.pendingStart.set(null);
    this.pendingEnd.set(null);
    this.syncPanelsOnOpen();
  }

  /** 提交手输的两个日期；非法时回退到已提交值。 */
  private commitTypedRange(): void {
    const startText = this.draftStartText() ?? this.startText();
    const endText = this.draftEndText() ?? this.endText();
    this.draftStartText.set(null);
    this.draftEndText.set(null);

    const start = parseDateByFormat(startText, this.displayFormat());
    const end = parseDateByFormat(endText, this.displayFormat());
    if (!start || !end) {
      this.syncInputDom();
      return;
    }

    const orderedStart = this.periodStart(end < start ? end : start);
    const orderedEnd = this.periodStart(end < start ? start : end);
    this.commitRange(orderedStart, orderedEnd, 'enter');
  }

  /** 手输内容可能非法，这里强制把 DOM 值同步回显示值。 */
  private syncInputDom(): void {
    const inputs = this.hostRef.nativeElement.querySelectorAll<HTMLInputElement>(
      '.t-range-input__inner input',
    );
    if (inputs[0]) inputs[0].value = this.startText();
    if (inputs[1]) inputs[1].value = this.endText();
  }

  private commitRange(
    start: Date,
    end: Date,
    trigger: DateRangePickerChangeEvent['trigger'] = 'pick',
  ): void {
    this.commit(
      [formatValue(start, this.effectiveValueType()), formatValue(end, this.effectiveValueType())],
      trigger,
    );
    this.closePanel();
  }

  private commit(value: DateRangeValue, trigger: DateRangePickerChangeEvent['trigger']): void {
    if (this.formReadonly() || this.disabled()) return;
    if (this.value() === undefined) this.innerValue.set(value);
    this.change.emit({ value, trigger });
  }

  private closePanel(): void {
    this.pendingStart.set(null);
    this.pendingEnd.set(null);
    this.hoverDate.set(null);
    this.draftStartText.set(null);
    this.draftEndText.set(null);
    this.open.set(false);
    this.visibleChange.emit(false);
  }

  private buildYearOptions(year: number): Array<{ label: string; value: number }> {
    return Array.from({ length: 21 }, (_, index) => {
      const value = year - 10 + index;
      return { label: String(value), value };
    });
  }

  private chunkRows<T>(items: T[], size: number): T[][] {
    const rows: T[][] = [];
    for (let index = 0; index < items.length; index += size) {
      rows.push(items.slice(index, index + size));
    }
    return rows;
  }

  /** 是否没有内容：`undefined` / `null` / 空串都算空。 */
  protected contentEmpty(value: DateRangePickerContent): boolean {
    return isContentEmpty(value);
  }

  /** 把 `TemplateRef` 识别出来，供模板统一渲染文本 / 模板。 */
  protected asTemplate(value: unknown): TemplateRef<unknown> | null {
    return isTemplateContent(value) ? value : null;
  }
}
