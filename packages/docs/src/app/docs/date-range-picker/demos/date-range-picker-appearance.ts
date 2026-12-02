import { Component, signal } from '@angular/core';
import { TDateRangePicker } from '@tdesign-ng/components';
import { TIcon } from '@tdesign-ng/icons';
import type {
  DateRangePickerChangeEvent,
  DateRangePickerDisableTime,
  DateRangePickerRangeInputProps,
  DateRangeValue,
} from '@tdesign-ng/components';

@Component({
  selector: 'demo-date-range-picker-appearance',
  imports: [TDateRangePicker, TIcon],
  template: `
    <div style="display: grid; gap: 28px; max-width: 460px">
      <t-date-range-picker
        style="width: 100%"
        [value]="value()"
        [suffixIcon]="clockIcon"
        [popupProps]="{ placement: 'bottom-right' }"
        (change)="handleChange($event)"
      />
      <t-date-range-picker
        style="width: 100%"
        [enableTimePicker]="true"
        [value]="value()"
        [disableTime]="disableEvening"
        [timePickerProps]="{ steps: [1, 15, 1], hideDisabledTime: false }"
        (change)="handleChange($event)"
      />
      <t-date-range-picker
        style="width: 100%"
        [allowInput]="true"
        [rangeInputProps]="editorProps"
        [value]="value()"
        (change)="handleChange($event)"
        (inputChange)="inputs.update(increment)"
      />
    </div>
    <ng-template #clockIcon>
      <t-icon name="time" />
    </ng-template>
    <p class="demo-hint">
      第一个用 suffixIcon 模板替换默认日历图标，并用 popupProps 把面板对齐到右下；第二个开启时间选择，disableTime 收到两端日期与当前侧、
      返回要禁用的候选（这里禁用 18 点之后），timePickerProps 只开放 steps / hideDisabledTime，hideDisabledTime=false 时置灰而不是隐藏；
      第三个用 rangeInputProps 配置两侧原生输入（只开放 inputProps，maxlength=10 在这里生效），手输事件已触发 {{ inputs() }} 次。
    </p>
  `,
})
export class DemoDateRangePickerAppearance {
  protected readonly increment = (value: number) => value + 1;
  protected readonly value = signal<DateRangeValue>(['2024-05-06', '2024-05-12']);
  protected readonly inputs = signal(0);

  /** 只开放两侧原生编辑区配置。 */
  protected readonly editorProps: DateRangePickerRangeInputProps = {
    inputProps: { maxlength: 10, autocomplete: 'off' },
  };

  /** 两端都禁用 18 点之后的候选，演示按侧返回与置灰显示。 */
  protected readonly disableEvening: DateRangePickerDisableTime = () => ({
    hour: [18, 19, 20, 21, 22, 23],
  });

  protected handleChange(event: DateRangePickerChangeEvent): void {
    this.value.set(event.value);
  }
}
