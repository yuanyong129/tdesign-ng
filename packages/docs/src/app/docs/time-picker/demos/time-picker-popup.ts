import { Component, signal } from '@angular/core';
import { TTimePicker } from '@tdesign-ng/components';
import type { TimePickerChangeEvent, TimePickerValue } from '@tdesign-ng/components';

@Component({
  selector: 'demo-time-picker-popup',
  imports: [TTimePicker],
  template: `
    <div class="demo-time-picker-list">
      <t-time-picker
        style="width: 220px"
        [value]="value()"
        [popupProps]="{ placement: 'bottom-right' }"
        (change)="setValue($event)"
        (open)="opens.update(increment)"
        (close)="closes.update(increment)"
      />
      <t-time-picker
        style="width: 220px"
        [allowInput]="true"
        [value]="value()"
        [inputProps]="{ maxlength: 8, autocomplete: 'off' }"
        [popupProps]="{ showArrow: false, destroyOnClose: true }"
        (change)="setValue($event)"
        (inputChange)="inputs.update(increment)"
        (focus)="focuses.update(increment)"
        (blur)="blurs.update(increment)"
      />
    </div>
    <p class="demo-hint">
      第一个用 popupProps 把面板对齐到右下，(open) / (close) 已分别触发 {{ opens() }} / {{ closes() }} 次；第二个允许手输时间
      （inputProps 把长度限制为 8 个字符），(inputChange) {{ inputs() }} 次、聚焦 {{ focuses() }} 次、失焦 {{ blurs() }} 次，
      同时关掉箭头、关闭即销毁面板。当前值：{{ value() || '（空）' }}。
    </p>
  `,
})
export class DemoTimePickerPopup {
  protected readonly increment = (count: number) => count + 1;
  protected readonly value = signal<TimePickerValue | undefined>(undefined);
  protected readonly opens = signal(0);
  protected readonly closes = signal(0);
  protected readonly inputs = signal(0);
  protected readonly focuses = signal(0);
  protected readonly blurs = signal(0);

  protected setValue(event: TimePickerChangeEvent): void {
    this.value.set(event.value ?? undefined);
  }
}
