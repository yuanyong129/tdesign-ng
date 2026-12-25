import { Component } from '@angular/core';
import { TScrollbarModule } from '@tdesign-ng/components';

@Component({
  selector: 'demo-scrollbar-disabled',
  imports: [TScrollbarModule],
  template: `
    <t-scrollbar [disabled]="true" visibility="always" [container]="{ height: 150 }">
      <div style="padding: 8px 12px">
        @for (line of lines; track line) {
          <p style="margin: 0 0 8px">第 {{ line }} 行（内容超出，但已禁用滚动）</p>
        }
      </div>
    </t-scrollbar>
    <p class="demo-hint">
      disabled 时根节点加 t-scrollbar--disabled：vendor 让 wrap overflow: hidden（即使 visibility="always" 也不渲染滑块），
      拖拽、点击轨道、滚轮与键盘都不响应。
    </p>
  `,
})
export class DemoScrollbarDisabled {
  protected readonly lines = Array.from({ length: 14 }, (_, index) => index + 1);
}
