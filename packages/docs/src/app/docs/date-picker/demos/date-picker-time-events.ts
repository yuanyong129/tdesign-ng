import { Component, signal } from '@angular/core';
import { TDatePicker } from '@tdesign-ng/components';
import type {
  DatePickerChangeEvent,
  DatePickerDisableTime,
  DatePickerValue,
  PresetDate,
} from '@tdesign-ng/components';

@Component({
  selector: 'demo-date-picker-time-events',
  imports: [TDatePicker],
  template: `
    <div style="display: grid; gap: 28px; max-width: 320px">
      <t-date-picker
        style="width: 100%"
        [enableTimePicker]="true"
        [clearable]="true"
        [value]="value()"
        [disableTime]="disableOffHours"
        [presets]="presets"
        (change)="handleChange($event)"
        (pick)="picks.update(increment)"
        (confirm)="confirms.update(increment)"
        (clear)="clears.update(increment)"
        (presetClick)="presetClicks.update(increment)"
      />
      <t-date-picker
        style="width: 100%"
        [enableTimePicker]="true"
        defaultValue="2024-05-20 10:30:00"
        [disableTime]="disableOffHours"
        [timePickerProps]="{ steps: [1, 15, 1], hideDisabledTime: true }"
      />
    </div>
    <p class="demo-hint">
      disableTime 收到「当前草稿日期 + 草稿时间」组成的 Date，返回各列要禁用的候选：这里禁用 0~8 点与 19~23 点的整点。
      候选默认置灰且不可点；第二个用 timePickerProps 打开 hideDisabledTime 改成直接隐藏，同时把分钟步长改成 15。
      第一个 (pick) {{ picks() }} 次、(confirm) {{ confirms() }} 次、(clear) {{ clears() }} 次、(presetClick)
      {{ presetClicks() }} 次，当前值：{{ value() || '（空）' }}。
    </p>
  `,
})
export class DemoDatePickerTimeEvents {
  protected readonly increment = (count: number) => count + 1;
  protected readonly value = signal<DatePickerValue | undefined>('2024-05-20 10:30:00');
  protected readonly picks = signal(0);
  protected readonly confirms = signal(0);
  protected readonly clears = signal(0);
  protected readonly presetClicks = signal(0);

  protected readonly presets: PresetDate = {
    上午十点: '2024-05-20 10:00:00',
    下午三点: '2024-05-20 15:00:00',
  };

  /** 禁用工作时段之外的整点；返回值只看列，不看当前值。 */
  protected readonly disableOffHours: DatePickerDisableTime = () => {
    const hour: number[] = [];
    for (let value = 0; value < 9; value++) hour.push(value);
    for (let value = 19; value < 24; value++) hour.push(value);
    return { hour };
  };

  protected handleChange(event: DatePickerChangeEvent): void {
    this.value.set(event.value as DatePickerValue);
  }
}
