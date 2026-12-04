import { Component, signal } from '@angular/core';
import { TConfigProvider, TDatePicker, TTimePicker, enUS } from '@tdesign-ng/components';
import type {
  DatePickerChangeEvent,
  DatePickerValue,
  TimePickerChangeEvent,
  TimePickerValue,
} from '@tdesign-ng/components';

@Component({
  selector: 'demo-date-picker-locale',
  imports: [TConfigProvider, TDatePicker, TTimePicker],
  template: `
    <t-config-provider [globalConfig]="enUS">
      <div style="display: grid; gap: 24px; max-width: 320px">
        <t-date-picker style="width: 100%" [value]="date()" (change)="handleDate($event)" />
        <t-date-picker style="width: 100%" mode="month" [value]="month()" (change)="handleMonth($event)" />
        <t-date-picker
          style="width: 100%"
          [enableTimePicker]="true"
          [value]="dateTime()"
          (change)="handleDateTime($event)"
        />
        <t-time-picker style="width: 100%" [value]="time()" (change)="handleTime($event)" />
      </div>
    </t-config-provider>
    <p class="demo-hint">
      t-config-provider 传入 enUS 后：日期占位符变成 select date / select month，星期表头 Mon…Sun，月份 Jan…，
      日期 + 时间的「确定」是 Confirm，时间选择器的占位符与 Now / Confirm 也是英文；面板翻页按钮的可访问名取自语言包的
      Last Month / Now / Next Month。不包 Provider 时仍是中文默认值（zhCN）。
    </p>
  `,
})
export class DemoDatePickerLocale {
  protected readonly enUS = enUS;
  protected readonly date = signal<DatePickerValue | undefined>('2024-05-20');
  protected readonly month = signal<DatePickerValue | undefined>('2024-05');
  protected readonly dateTime = signal<DatePickerValue | undefined>('2024-05-20 10:30:00');
  protected readonly time = signal<TimePickerValue | undefined>('10:30:00');

  protected handleDate(event: DatePickerChangeEvent): void {
    this.date.set(event.value as DatePickerValue);
  }

  protected handleMonth(event: DatePickerChangeEvent): void {
    this.month.set(event.value as DatePickerValue);
  }

  protected handleDateTime(event: DatePickerChangeEvent): void {
    this.dateTime.set(event.value as DatePickerValue);
  }

  protected handleTime(event: TimePickerChangeEvent): void {
    this.time.set(event.value ?? undefined);
  }
}
