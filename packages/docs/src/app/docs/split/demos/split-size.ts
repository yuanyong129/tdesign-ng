import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TSplit, TSplitPanel } from '@tdesign-ng/components';
import type { SplitPanelSize } from '@tdesign-ng/components';

@Component({
  selector: 'demo-split-size',
  standalone: true,
  imports: [TSplit, TSplitPanel],
  template: `
    <div style="height: 200px; border: 1px solid var(--td-component-border); border-radius: 6px; overflow: hidden">
      <t-split [panelSize]="panelSize">
        <t-split-panel defaultSize="35%" min="15%" max="50%" style="box-sizing: border-box; padding: 16px">
          左：defaultSize 35%，min 15%，max 50%
        </t-split-panel>
        <t-split-panel min="120" style="box-sizing: border-box; padding: 16px; background: var(--td-bg-color-secondarycontainer)">
          右：未设 defaultSize（auto），min 120px
        </t-split-panel>
      </t-split>
    </div>
    <p class="demo-hint">
      defaultSize / min / max 支持数字 px 与百分比字符串；panelSize 提供全局 min/max（这里 80~420px），面板自身配置优先。
      不能拖拽时拖拽条为禁用态。
    </p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemoSplitSize {
  protected readonly panelSize: SplitPanelSize = { min: 80, max: 420 };
}
