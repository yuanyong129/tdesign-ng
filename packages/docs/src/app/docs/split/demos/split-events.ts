import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TButton, TSplit, TSplitPanel } from '@tdesign-ng/components';
import type { SplitPanelSize } from '@tdesign-ng/components';

@Component({
  selector: 'demo-split-events',
  standalone: true,
  imports: [TButton, TSplit, TSplitPanel],
  template: `
    <div style="height: 200px; border: 1px solid var(--td-component-border); border-radius: 6px; overflow: hidden">
      <t-split
        #split
        [panelSize]="panelSize"
        (resizeStart)="onResizeStart($event)"
        (resize)="onResize($event)"
        (resizeEnd)="onResizeEnd($event)"
      >
        <t-split-panel defaultSize="220" style="box-sizing: border-box; padding: 16px">左侧面板</t-split-panel>
        <t-split-panel style="box-sizing: border-box; padding: 16px; background: var(--td-bg-color-secondarycontainer)">
          右侧面板（auto）
        </t-split-panel>
      </t-split>
    </div>
    <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 12px">
      <t-button size="small" variant="outline" (click)="readSizes(split)">getSizes()</t-button>
      <t-button size="small" variant="outline" (click)="reset(split)">reset()</t-button>
      <t-button size="small" variant="outline" (click)="setAuto(split)">setSizes([120, 'auto'])</t-button>
      <span class="demo-hint">{{ methodResult() }}</span>
    </div>
    <p class="demo-hint">
      resizeStart：{{ lastStart() || '（尚未开始）' }}；resize：{{ lastResize() || '（尚未调整）' }}；resizeEnd：{{ lastEnd() || '（尚未结束）' }}
    </p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemoSplitEvents {
  protected readonly panelSize: SplitPanelSize = { min: 80, max: 420 };
  protected readonly lastStart = signal('');
  protected readonly lastResize = signal('');
  protected readonly lastEnd = signal('');
  protected readonly methodResult = signal('');

  protected onResizeStart(sizes: number[]): void {
    this.lastStart.set(sizes.join(', '));
  }

  protected onResize(sizes: number[]): void {
    this.lastResize.set(sizes.join(', '));
  }

  protected onResizeEnd(sizes: number[]): void {
    this.lastEnd.set(sizes.join(', '));
  }

  protected readSizes(split: TSplit): void {
    this.methodResult.set(`getSizes() → [${split.getSizes().join(', ')}]`);
  }

  protected reset(split: TSplit): void {
    split.reset();
    this.methodResult.set(`reset() 后 getSizes() → [${split.getSizes().join(', ')}]`);
  }

  protected setAuto(split: TSplit): void {
    split.setSizes([120, 'auto']);
    this.methodResult.set(`setSizes([120, 'auto']) 后 getSizes() → [${split.getSizes().join(', ')}]`);
  }
}
