import { Component, signal } from '@angular/core';
import { TIcon } from '@tdesign-ng/icons';
import { TDatePicker } from '@tdesign-ng/components';
import type { DatePickerChangeEvent, DateValue } from '@tdesign-ng/components';

@Component({
  selector: 'demo-date-picker-popup',
  imports: [TDatePicker, TIcon],
  template: `
    <div style="display: grid; gap: 24px; max-width: 320px">
      <t-date-picker
        style="width: 100%"
        [popupProps]="{ placement: 'bottom-right' }"
        [value]="value()"
        (change)="handleChange($event)"
      />
      <t-date-picker
        style="width: 100%"
        [popupProps]="{ showArrow: false, destroyOnClose: true }"
        [suffixIcon]="clockIcon"
        [value]="value()"
        (change)="handleChange($event)"
      />
      <t-date-picker
        style="width: 100%"
        [allowInput]="true"
        suffixIcon="🕘"
        [inputProps]="{ maxlength: 10, autocomplete: 'off' }"
        [selectInputProps]="{ clearable: true, placeholder: '占位由 selectInputProps 指定' }"
        [value]="value()"
        (change)="handleChange($event)"
      />
    </div>
    <ng-template #clockIcon>
      <t-icon name="time" />
    </ng-template>
    <p class="demo-hint">
      第一个用 popupProps 把面板对齐到输入框右下；第二个用 suffixIcon 模板换掉默认日历图标，同时关掉箭头、
      关闭即销毁面板；第三个 suffixIcon 直接给字符串，并通过 inputProps 限制输入长度、用 selectInputProps 设置占位与清空。
      三个都只接受白名单字段，显式输入（如本页的 readonly / status）始终优先于 selectInputProps。
    </p>
  `,
})
export class DemoDatePickerPopup {
  protected readonly value = signal<DateValue | undefined>('2024-05-20');

  protected handleChange(event: DatePickerChangeEvent): void {
    this.value.set(event.value as DateValue);
  }
}
