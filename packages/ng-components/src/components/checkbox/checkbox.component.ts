import { InitialRender } from '../../_utils/initial-render';
import { useFormReadonly } from '../../_utils/form-readonly';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Injector,
  afterNextRender,
  afterRenderEffect,
  ElementRef,
  computed,
  effect,
  forwardRef,
  inject,
  input,
  output,
  signal,
  viewChild,
  untracked,
  ViewEncapsulation,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import { createControllableState } from '../../_utils/controllable-state';
import type { CheckboxChangeEvent, CheckboxValue } from './checkbox.types';

@Component({
  selector: 't-checkbox',
  hostDirectives: [InitialRender],
  templateUrl: './checkbox.component.html',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TCheckbox),
      multi: true,
    },
  ],
})
export class TCheckbox implements ControlValueAccessor {
  /**
   * @zh 是否选中，独立使用时生效
   * @en Whether the checkbox is checked, used when standalone
   * @defaultValue undefined
   */
  readonly checked = input<boolean | undefined, boolean | string | undefined>(undefined, { transform: (value) => value === undefined ? undefined : booleanAttribute(value) });

  /** @zh 非受控初始选中态，仅初始化时读取 @en Initial uncontrolled checked state, read once @defaultValue false */
  readonly defaultChecked = input(false, { transform: booleanAttribute });

  /**
   * @zh 复选框的值，在复选框组中用于匹配
   * @en The value of the checkbox, matched inside a checkbox group
   * @defaultValue true
   */
  readonly value = input<CheckboxValue>(true);

  /**
   * @zh 是否禁用
   * @en Whether the checkbox is disabled
   * @defaultValue false
   */
  readonly disabled = input(false, { transform: booleanAttribute });

  /**
   * @zh 是否只读
   * @en Whether the checkbox is readonly
   * @defaultValue false
   */
  readonly readonly = input(false, { transform: booleanAttribute });
  protected readonly formReadonly = useFormReadonly(this.readonly);

  /**
   * @zh 是否显示为半选状态
   * @en Whether to display the indeterminate state
   * @defaultValue false
   */
  readonly indeterminate = input(false, { transform: booleanAttribute });

  /**
   * @zh 作为全选开关使用，只对复选框组有效
   * @en Use as a check-all switch, only works inside a checkbox group
   * @defaultValue false
   */
  readonly checkAll = input(false, { transform: booleanAttribute });

  /**
   * @zh 原生 name 属性
   * @en Native name attribute
   * @defaultValue undefined
   */
  readonly name = input<string | undefined>(undefined);

  /**
   * @zh 复选框文字
   * @en The label of the checkbox
   * @defaultValue undefined
   */
  readonly label = input<string | undefined>(undefined);

  /**
   * @zh 原生 title 属性
   * @en Native title attribute
   * @defaultValue undefined
   */
  readonly title = input<string | undefined>(undefined);

  /**
   * @zh 内部原生 input 的 aria-label，用于没有可见文字标签的场景（如表格行选择）。
   * 不传时保持现状，沿用 `<label>` 包裹的可见文字；不会强行兜底覆盖调用方标签。
   * @en aria-label applied to the inner native input for cases without visible label text
   * (e.g. table row selection). When omitted, the visible text wrapped by `<label>` is kept;
   * no fallback name is invented.
   * @defaultValue undefined
   */
  readonly ariaLabel = input<string | undefined>(undefined);

  /**
   * @zh 内部原生 input 的 aria-labelledby，指向外部可见标签元素的 id。
   * @en aria-labelledby applied to the inner native input, pointing at the id of an external label.
   * @defaultValue undefined
   */
  readonly ariaLabelledby = input<string | undefined>(undefined);

  /**
   * @zh 整块懒加载：开启后先只渲染空的 `<label>` 占位，等它进入可视区域再渲染 input、勾选框与文字。
   * 观察不到 `IntersectionObserver`（SSR / 老浏览器）时立即渲染，不会出现永远不出现的复选框；
   * 未渲染时占位壳没有输入框也不可聚焦，`ngOnDestroy`（组件销毁）会断开观察。
   * @en Lazy rendering of the whole checkbox: an empty `<label>` placeholder is rendered first and
   * the input, box and label are rendered once it enters the viewport. Without
   * `IntersectionObserver` (SSR / old browsers) it renders immediately, so a checkbox can never stay
   * invisible; the placeholder has no input and is not focusable, and the observer is disconnected on
   * destroy.
   * @defaultValue false
   */
  readonly lazyLoad = input(false, { transform: booleanAttribute });

  /** @zh 选中状态变化事件，用于双向绑定 @en Checked change event, used for two-way binding */
  readonly checkedChange = output<boolean>();

  /** @zh 值变化事件 @en Change event */
  readonly change = output<CheckboxChangeEvent>();

  private readonly state = createControllableState<boolean>(this.checked, () => this.defaultChecked());
  private readonly former = viewChild<ElementRef<HTMLInputElement>>('former');
  private readonly labelEl = viewChild<ElementRef<HTMLElement>>('labelEl');
  private readonly injector = inject(Injector);

  /** `lazyLoad` 是否已经进入过可视区域；首次进入后不再回退。 */
  private readonly lazyVisible = signal(false);

  /** 是否渲染完整结构：非懒加载恒为 true；懒加载时等进入可视区域。 */
  protected readonly showContent = computed(() => !this.lazyLoad() || this.lazyVisible());

  private lazyObserver?: IntersectionObserver;
  private readonly editRevision = signal(0);
  private readonly groupChecked = signal<boolean | null>(null);
  private readonly groupIndeterminate = signal(false);
  private readonly groupDisabled = signal(false);
  private readonly groupReadonly = signal(false);
  private readonly groupName = signal<string | undefined>(undefined);
  protected readonly mergedName = computed(() => this.name() ?? this.groupName());
  private readonly disabledByForms = signal(false);

  private onChange: (value: any) => void = () => {};
  private onTouched: () => void = () => {};

  protected readonly isDisabled = computed(
    () => this.disabled() || this.disabledByForms() || this.groupDisabled(),
  );

  protected readonly isReadonly = computed(() => this.formReadonly() || this.groupReadonly());

  protected readonly isChecked = computed(() => this.groupChecked() ?? this.state.current());

  protected readonly isIndeterminate = computed(
    () => this.groupIndeterminate() || (this.indeterminate() && !this.isChecked()),
  );

  protected readonly classes = computed(() => {
    const classes = ['t-checkbox'];
    if (this.isChecked()) classes.push('t-is-checked');
    if (this.isIndeterminate()) classes.push('t-is-indeterminate');
    if (this.isDisabled()) classes.push('t-is-disabled');
    return classes.join(' ');
  });

  constructor() {
    afterRenderEffect(() => {
      this.editRevision();
      const input = this.former()?.nativeElement;
      const checked = this.isChecked(), indeterminate = this.isIndeterminate();
      if (input) { input.checked = checked; input.indeterminate = indeterminate; }
    });

    // lazyLoad：关闭时立即渲染；开启时先观察空 label，进入视口后再渲染内部结构。
    effect(() => {
      const enabled = this.lazyLoad();
      untracked(() => {
        if (!enabled) {
          this.lazyVisible.set(true);
          this.disconnectLazyObserver();
          return;
        }
        this.lazyVisible.set(false);
        // label 还没渲染出来时等这一帧结束再观察（viewChild 在首次渲染后才可用）
        afterNextRender(() => this.observeLazyLoad(), { injector: this.injector });
      });
    });

    inject(DestroyRef).onDestroy(() => this.disconnectLazyObserver());
  }

  /**
   * 观察空 label 是否进入可视区域。
   *
   * 观察的是 label 本身（宿主的 `display: contents` 没有盒子，不能作为观察目标）；
   * 拿不到目标或不支持 IntersectionObserver 时直接渲染，避免复选框永远不出现。
   */
  private observeLazyLoad(): void {
    if (this.lazyObserver) return;
    if (typeof IntersectionObserver === 'undefined') {
      this.lazyVisible.set(true);
      return;
    }
    const element = this.labelEl()?.nativeElement;
    if (!element) {
      this.lazyVisible.set(true);
      return;
    }
    this.lazyObserver = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      this.lazyVisible.set(true);
      this.disconnectLazyObserver();
    });
    this.lazyObserver.observe(element);
  }

  private disconnectLazyObserver(): void {
    this.lazyObserver?.disconnect();
    this.lazyObserver = undefined;
  }

  /** 由复选框组调用，下发选中态与半选态。 */
  setGroupState(checked: boolean, indeterminate = false): void {
    untracked(() => {
      this.groupChecked.set(checked);
      this.groupIndeterminate.set(indeterminate);
    });
  }

  /** 由复选框组调用，下发禁用态。 */
  setGroupDisabled(disabled: boolean): void {
    this.groupDisabled.set(disabled);
  }

  /** 由复选框组调用，下发只读态。 */
  setGroupReadonly(readonly: boolean): void {
    this.groupReadonly.set(readonly);
  }

  setGroupName(name: string | undefined): void { this.groupName.set(name); }
  isProtectedForGroup(): boolean { return this.disabled() || this.disabledByForms() || this.formReadonly(); }

  clearGroup(): void {
    this.groupChecked.set(null); this.groupIndeterminate.set(false);
    this.groupDisabled.set(false); this.groupReadonly.set(false); this.groupName.set(undefined);
  }

  /** 供复选框组在取消失败时回滚显示。 */
  resetFromInput(): void {
    this.editRevision.update((revision) => revision + 1);
  }

  protected handleClick(event: MouseEvent): void {
    if (this.isDisabled() || this.isReadonly()) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  protected handleChange(event: Event): void {
    event.stopPropagation();
    const input = event.target as HTMLInputElement;
    if (this.isDisabled() || this.isReadonly()) {
      input.checked = this.isChecked();
      return;
    }

    const next = !this.isChecked();
    if (this.groupChecked() === null) this.state.set(next);
    this.onChange(next);
    this.checkedChange.emit(next);
    this.change.emit({ checked: next, value: this.value(), event });
    this.editRevision.update((revision) => revision + 1);
  }

  protected handleBlur(): void { this.onTouched(); }

  writeValue(value: boolean | null): void {
    this.state.write(!!value);
  }

  registerOnChange(fn: (value: boolean) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabledByForms.set(isDisabled);
  }
}
