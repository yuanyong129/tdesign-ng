import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TSplit, TSplitPanel } from '@tdesign-ng/components';

@Component({
  selector: 'demo-split-multi',
  standalone: true,
  imports: [TSplit, TSplitPanel],
  template: `
    <div style="height: 220px; border: 1px solid var(--td-component-border); border-radius: 6px; overflow: hidden">
      <t-split>
        <t-split-panel defaultSize="25%" style="box-sizing: border-box; padding: 16px">面板 1（25%）</t-split-panel>
        <t-split-panel defaultSize="30%" style="box-sizing: border-box; padding: 16px; background: var(--td-bg-color-secondarycontainer)">
          面板 2（30%）
        </t-split-panel>
        <t-split-panel [resizable]="false" style="box-sizing: border-box; padding: 16px">面板 3（auto，resizable=false）</t-split-panel>
      </t-split>
    </div>
    <p class="demo-hint">
      三个面板会产生两个拖拽条；最后一个面板设置了 resizable=false，因此它与前一个面板之间的分隔条不可拖拽。
    </p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemoSplitMulti {}
