import { Component, computed, inject, signal } from '@angular/core';
import { TDatePicker } from '@tdesign-ng/components';
import type {
  DatePickerChangeEvent,
  DatePickerMode,
  DatePickerStatus,
  DateValue,
} from '@tdesign-ng/components';
import { DemoConfigStore } from '../../demo-config';

/** DatePicker 配置卡：外观与 mode 由面板驱动，值仍是本地状态。 */
@Component({
  selector: 'demo-date-picker-config',
  imports: [TDatePicker],
  template: `
    <div style="width: 260px">
      <t-date-picker
        style="width: 100%"
        [mode]="mode()"
        [size]="size()"
        [status]="status()"
        [clearable]="clearable()"
        [disabled]="disabled()"
        [readonly]="readonly()"
        [value]="value()"
        (change)="onChange($event)"
      />
    </div>
  `,
})
export class DemoDatePickerConfig {
  private readonly store = inject(DemoConfigStore);
  private readonly config = computed(() => this.store.values('date-picker-config'));

  protected readonly value = signal<DateValue | undefined>('2024-05-20');

  protected readonly mode = computed<DatePickerMode>(
    () => (this.config()['mode'] as DatePickerMode) ?? 'date',
  );
  protected readonly size = computed<'small' | 'medium' | 'large'>(
    () => (this.config()['size'] as 'small' | 'medium' | 'large') ?? 'medium',
  );
  protected readonly status = computed<DatePickerStatus>(
    () => (this.config()['status'] as DatePickerStatus) ?? 'default',
  );
  protected readonly clearable = computed(() => this.config()['clearable'] === true);
  protected readonly disabled = computed(() => this.config()['disabled'] === true);
  protected readonly readonly = computed(() => this.config()['readonly'] === true);

  protected onChange(event: DatePickerChangeEvent): void {
    this.value.set(event.value as DateValue);
  }
}
