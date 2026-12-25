import { Component } from '@angular/core';
import { TScrollbarModule } from '@tdesign-ng/components';

@Component({
  selector: 'demo-scrollbar-auto-expand',
  imports: [TScrollbarModule],
  template: `
    <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px">
      @for (flag of autoExpandModes; track flag) {
        <div>
          <p style="margin: 0 0 6px">autoExpand={{ flag }}</p>
          <t-scrollbar [autoExpand]="flag" visibility="always" [container]="{ height: 150 }">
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
      两个都设 visibility="always" 方便观察：autoExpand=true（默认）时悬停轨道或拖拽滑块，轨道从 8px 加宽到 12px；
      false 时宽度不变。
    </p>
  `,
})
export class DemoScrollbarAutoExpand {
  protected readonly autoExpandModes = [true, false];

  protected readonly lines = Array.from({ length: 14 }, (_, index) => index + 1);
}
