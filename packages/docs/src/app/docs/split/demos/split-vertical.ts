import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TSplit, TSplitPanel } from '@tdesign-ng/components';

@Component({
  selector: 'demo-split-vertical',
  standalone: true,
  imports: [TSplit, TSplitPanel],
  template: `
    <div style="height: 260px; border: 1px solid var(--td-component-border); border-radius: 6px; overflow: hidden">
      <t-split direction="vertical">
        <t-split-panel style="box-sizing: border-box; padding: 16px">上方面板：垂直方向时拖拽条横向排列。</t-split-panel>
        <t-split-panel style="box-sizing: border-box; padding: 16px; background: var(--td-bg-color-secondarycontainer)">下方面板</t-split-panel>
      </t-split>
    </div>
    <p class="demo-hint">direction="vertical" 时面板上下排列，分隔条高度为 splitSize，上下方向键每次移动 10px。</p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemoSplitVertical {}
