import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TSplit, TSplitPanel } from '@tdesign-ng/components';

@Component({
  selector: 'demo-split-dragger-icon',
  standalone: true,
  imports: [TSplit, TSplitPanel],
  template: `
    <ng-template #customIcon>
      <span style="font-size: 16px; line-height: 1">⋮</span>
    </ng-template>
    <div style="height: 160px; border: 1px solid var(--td-component-border); border-radius: 6px; overflow: hidden">
      <t-split [draggerIcon]="customIcon">
        <t-split-panel style="box-sizing: border-box; padding: 16px">draggerIcon 传入模板</t-split-panel>
        <t-split-panel style="box-sizing: border-box; padding: 16px; background: var(--td-bg-color-secondarycontainer)">右侧面板</t-split-panel>
      </t-split>
    </div>
    <div style="height: 160px; margin-top: 12px; border: 1px solid var(--td-component-border); border-radius: 6px; overflow: hidden">
      <t-split [draggerIcon]="'↕'">
        <t-split-panel style="box-sizing: border-box; padding: 16px">draggerIcon 传入字符串</t-split-panel>
        <t-split-panel style="box-sizing: border-box; padding: 16px; background: var(--td-bg-color-secondarycontainer)">右侧面板</t-split-panel>
      </t-split>
    </div>
    <p class="demo-hint">draggerIcon 支持字符串或模板；不传时使用组件内置的两列圆点拖拽标识。</p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemoSplitDraggerIcon {}
