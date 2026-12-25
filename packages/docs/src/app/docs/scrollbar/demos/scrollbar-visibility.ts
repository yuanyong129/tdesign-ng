import { Component } from '@angular/core';
import { TScrollbarModule, type ScrollbarVisibility } from '@tdesign-ng/components';

@Component({
  selector: 'demo-scrollbar-visibility',
  imports: [TScrollbarModule],
  template: `
    <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px">
      @for (item of modes; track item.value) {
        <div>
          <p style="margin: 0 0 6px">{{ item.label }}（visibility="{{ item.value }}"）</p>
          <t-scrollbar [visibility]="item.value" [container]="{ height: 140 }">
            <div style="padding: 8px 12px">
              @for (line of lines; track line) {
                <p style="margin: 0 0 8px">第 {{ line }} 行</p>
              }
            </div>
          </t-scrollbar>
        </div>
      }
    </div>
    <p class="demo-hint">
      always 常显滑块；hover 悬停或拖拽时显示（默认）；hide 完全隐藏（不渲染滑块，但内容仍可滚轮 / 触控板滚动）。
    </p>
  `,
})
export class DemoScrollbarVisibility {
  protected readonly modes: Array<{ value: ScrollbarVisibility; label: string }> = [
    { value: 'always', label: '常显' },
    { value: 'hover', label: '悬停显示' },
    { value: 'hide', label: '隐藏' },
  ];

  protected readonly lines = Array.from({ length: 12 }, (_, index) => index + 1);
}
