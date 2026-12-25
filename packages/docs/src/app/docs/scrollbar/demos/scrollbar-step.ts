import { Component } from '@angular/core';
import { TScrollbarModule } from '@tdesign-ng/components';

@Component({
  selector: 'demo-scrollbar-step',
  imports: [TScrollbarModule],
  template: `
    <t-scrollbar
      [step]="{ x: 48, y: 96 }"
      tabindex="0"
      visibility="always"
      [container]="{ height: 160, width: 360 }"
    >
      <div style="width: 760px; padding: 8px 12px">
        @for (line of lines; track line) {
          <p style="margin: 0 0 8px; white-space: nowrap">
            第 {{ line }} 行：这一行故意写得很长，用来出现横向滚动条并演示 step.x = 48。
          </p>
        }
      </div>
    </t-scrollbar>
    <p class="demo-hint">
      step = {{ '{ x: 48, y: 96 }' }}，wrap 设了 tabindex="0"：点击内容区后按方向键，左右每次 48px、上下每次 96px；
      滚轮也按 step 步进（Ctrl + 滚轮不拦截，保留浏览器缩放）。未传 step 时滚轮与方向键保持原生行为。
    </p>
  `,
})
export class DemoScrollbarStep {
  protected readonly lines = Array.from({ length: 16 }, (_, index) => index + 1);
}
