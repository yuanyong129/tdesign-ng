import { Component } from '@angular/core';
import { TScrollbarModule } from '@tdesign-ng/components';

@Component({
  selector: 'demo-scrollbar-basic',
  imports: [TScrollbarModule],
  template: `
    <t-scrollbar [container]="{ height: 200 }">
      <div style="padding: 8px 12px">
        @for (item of items; track item) {
          <p style="margin: 0 0 10px">第 {{ item }} 行内容：拖动滑块、滚轮或键盘都可以滚动。</p>
        }
      </div>
    </t-scrollbar>
    <p class="demo-hint">
      官方 1.21.0 新增组件（基线 1.21.1）。container.height = 200 固定高度，内容超出后出现垂直滑块；
      默认 visibility="hover"，鼠标移入或拖拽时显示，隐藏了原生滚动条。
    </p>
  `,
})
export class DemoScrollbarBasic {
  protected readonly items = Array.from({ length: 24 }, (_, index) => index + 1);
}
