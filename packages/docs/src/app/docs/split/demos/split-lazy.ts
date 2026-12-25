import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TSplit, TSplitPanel } from '@tdesign-ng/components';

@Component({
  selector: 'demo-split-lazy',
  standalone: true,
  imports: [TSplit, TSplitPanel],
  template: `
    <div style="height: 200px; border: 1px solid var(--td-component-border); border-radius: 6px; overflow: hidden">
      <t-split [lazy]="true" (resizeEnd)="onResizeEnd($event)">
        <t-split-panel style="box-sizing: border-box; padding: 16px">左侧面板（lazy 拖拽）</t-split-panel>
        <t-split-panel style="box-sizing: border-box; padding: 16px; background: var(--td-bg-color-secondarycontainer)">右侧面板</t-split-panel>
      </t-split>
    </div>
    <p class="demo-hint">
      lazy 开启后拖拽过程中只移动拖拽条，面板尺寸保持不变；松开鼠标才一次性更新。最近一次 resizeEnd：{{ last().join(', ') || '（尚未拖拽）' }}
    </p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemoSplitLazy {
  protected readonly last = signal<number[]>([]);

  protected onResizeEnd(sizes: number[]): void {
    this.last.set(sizes);
  }
}
