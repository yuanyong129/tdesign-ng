import { Component, signal } from '@angular/core';
import { TButton, TDateRangePicker } from '@tdesign-ng/components';
import type {
  DateRangePickerChangeEvent,
  DateRangePickerMonthChangeEvent,
  DateRangePickerPanelActiveDate,
  DateRangeValue,
  DateValue,
} from '@tdesign-ng/components';

@Component({
  selector: 'demo-date-range-picker-cell',
  imports: [TButton, TDateRangePicker],
  template: `
    <div style="display: grid; gap: 28px; max-width: 440px">
      <t-date-range-picker
        style="width: 100%"
        [value]="value()"
        [cell]="cell"
        [panelActiveDate]="activeDate"
        (change)="handleChange($event)"
        (pick)="picks.update(increment)"
        (monthChange)="handleMonthChange()"
      />
      <t-date-range-picker
        style="width: 100%"
        mode="month"
        [panelActiveDate]="monthActiveDate"
        [value]="monthValue()"
        (change)="handleMonthValue($event)"
      />
      <div>
        <t-button size="small" variant="outline" type="button" (click)="accept.set(!accept())">
          接受提案：{{ accept() ? '开' : '关' }}
        </t-button>
      </div>
    </div>
    <p class="demo-hint">
      第一个用 cell 改写每格文案：回调收到按 valueType 格式化后的值（默认 YYYY-MM-DD 字符串），只支持返回字符串，不支持返回模板；
      panelActiveDate 用 [左, 右] 分别指定初始年月。点格 {{ picks() }} 次，月份变化 {{ monthEvents() }} 次，当前
      {{ value()[0] || '（空）' }} ~ {{ value()[1] || '（空）' }}。第二个是 mode="month"：两侧面板按年展示 12 个月、回传值默认
      YYYY-MM。关掉「接受提案」后 (change) 只通知不改值，用于受控场景（面板仍会收起）。
    </p>
  `,
})
export class DemoDateRangePickerCell {
  protected readonly increment = (value: number) => value + 1;
  protected readonly value = signal<DateRangeValue>(['2024-05-06', '2024-05-12']);
  protected readonly monthValue = signal<DateRangeValue>(['2024-03', '2024-09']);
  protected readonly picks = signal(0);
  protected readonly monthEvents = signal(0);
  protected readonly accept = signal(true);

  /** 依次为左、右面板的初始年月（month 为 1~12）。 */
  protected readonly activeDate: DateRangePickerPanelActiveDate = [
    { year: '2024', month: 5 },
    { year: '2024', month: 8 },
  ];
  protected readonly monthActiveDate: DateRangePickerPanelActiveDate = [
    { year: '2024', month: 3 },
    { year: '2024', month: 9 },
  ];

  /** 只返回字符串：取格式化值里的「日」，演示回调拿到的值与返回边界。 */
  protected readonly cell = (value: DateValue): string => String(value).slice(-2);

  protected handleChange(event: DateRangePickerChangeEvent): void {
    if (this.accept()) this.value.set(event.value);
  }

  protected handleMonthValue(event: DateRangePickerChangeEvent): void {
    this.monthValue.set(event.value);
  }

  protected handleMonthChange(): void {
    this.monthEvents.update(this.increment);
  }
}
