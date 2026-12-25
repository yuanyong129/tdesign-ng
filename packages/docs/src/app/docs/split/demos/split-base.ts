import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TSplit, TSplitPanel } from '@tdesign-ng/components';

@Component({
  selector: 'demo-split-base',
  standalone: true,
  imports: [TSplit, TSplitPanel],
  template: `
    <div class="split-demo-box" style="height: 200px; border: 1px solid var(--td-component-border); border-radius: 6px; overflow: hidden">
      <t-split>
        <t-split-panel style="box-sizing: border-box; padding: 16px">左侧面板：默认等分，拖拽中间分隔条调整宽度。</t-split-panel>
        <t-split-panel style="box-sizing: border-box; padding: 16px; background: var(--td-bg-color-secondarycontainer)">右侧面板</t-split-panel>
      </t-split>
    </div>
    <p class="demo-hint">默认方向为水平，两个面板在容器内等分；分隔条可用鼠标/触摸拖拽，或聚焦后按左右方向键每次移动 10px。</p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemoSplitBase {}
