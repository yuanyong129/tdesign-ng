import { Component, signal } from '@angular/core';
import { TDatePicker } from '@tdesign-ng/components';
import type { DatePickerChangeEvent, DateValue } from '@tdesign-ng/components';

@Component({
  selector: 'demo-date-picker-appearance',
  imports: [TDatePicker],
  template: `
    <div style="display: grid; gap: 24px; max-width: 300px">
      <t-date-picker
        style="width: 100%"
        label="入职日期"
        tips="默认状态下的提示文案"
        [value]="value()"
        (change)="handleChange($event)"
      />
      <t-date-picker style="width: 100%" status="success" tips="校验通过" defaultValue="2024-05-20" />
      <t-date-picker style="width: 100%" status="warning" tips="该日期临近截止时间" defaultValue="2024-05-21" />
      <t-date-picker style="width: 100%" status="error" tips="不能晚于今天" defaultValue="2024-05-22" />
      <t-date-picker style="width: 100%" [borderless]="true" tips="无边框模式" defaultValue="2024-05-23" />
      <t-date-picker style="width: 100%" [readonly]="true" label="只读" tips="只读时不可展开面板" [value]="readonlyValue" />
    </div>
    <p class="demo-hint">
      status 同时决定输入框边框与 tips 文字的颜色；label 渲染在输入框内侧的前缀区，tips 在输入框下方。
      当前第一个值：{{ value() || '（空）' }}。readonly 只阻止编辑和展开面板，不清空已有回显。
    </p>
  `,
})
export class DemoDatePickerAppearance {
  protected readonly value = signal<DateValue | undefined>(undefined);
  protected readonly readonlyValue: DateValue = '2024-05-24';

  protected handleChange(event: DatePickerChangeEvent): void {
    this.value.set(event.value as DateValue);
  }
}
