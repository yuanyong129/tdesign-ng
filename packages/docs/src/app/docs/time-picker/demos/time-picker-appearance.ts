import { Component } from '@angular/core';
import { TTimePicker } from '@tdesign-ng/components';
import { TIcon } from '@tdesign-ng/icons';

@Component({
  selector: 'demo-time-picker-appearance',
  imports: [TTimePicker, TIcon],
  template: `
    <div class="demo-time-picker-list">
      <t-time-picker style="width: 220px" label="上班时间" status="success" tips="校验通过" defaultValue="09:00:00" />
      <t-time-picker style="width: 220px" status="error" tips="不能晚于 18:00:00" defaultValue="19:30:00" />
      <t-time-picker style="width: 220px" [borderless]="true" tips="无边框模式" defaultValue="12:00:00" />
      <t-time-picker style="width: 220px" [readonly]="true" label="只读" tips="只读时不可展开面板" defaultValue="15:45:00" />
      <t-time-picker style="width: 220px" [suffixIcon]="calendarIcon" tips="后缀图标已替换" />
    </div>
    <ng-template #calendarIcon>
      <t-icon name="calendar" />
    </ng-template>
    <p class="demo-hint">
      status 同时决定输入框边框与 tips 文字颜色；label 渲染在输入框内侧前缀区、tips 在输入框下方；borderless 走无边框模式；
      readonly 只阻止编辑与展开面板、不清空已有回显；suffixIcon 接受纯文本或模板，这里换成了日历图标。
    </p>
  `,
})
export class DemoTimePickerAppearance {}
