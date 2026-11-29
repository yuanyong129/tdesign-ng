import { Component, signal, viewChild } from '@angular/core';
import { TButton, TDrawer, TInput, type DrawerPlacement, type DrawerSizeDragContext, type DrawerSizeDragLimit } from '@tdesign-ng/components';

@Component({
  selector: 'demo-drawer-resize',
  imports: [TButton, TDrawer, TInput],
  template: `
    <div class="resize-controls">
      <t-button class="resize-open" variant="outline" (click)="visible.set(true)">打开尺寸可调抽屉</t-button>
      @for (item of placements; track item) { <t-button variant="text" (click)="placement.set(item)">{{ item }}</t-button> }
      <t-button variant="outline" (click)="local.set(!local())">局部：{{ local() }}</t-button>
      <t-button variant="outline" (click)="enabled.set(enabled() ? false : { min: 120, max: 600 })">拖动：{{ !!enabled() }}</t-button>
    </div>
    <div id="drawer-resize-zone" class="resize-zone">局部显示区域，拖动抽屉的内侧边缘调整尺寸。</div>
    @if (mounted()) {
      <t-drawer #drawer header="调整抽屉尺寸" [visible]="visible()" (visibleChange)="visible.set($event)"
        [attach]="local() ? '#drawer-resize-zone' : 'body'" [showInAttachedElement]="local()"
        [placement]="placement()" [size]="size()" [sizeDraggable]="enabled()" (sizeDragEnd)="record($event)">
        <t-input placeholder="输入内容不会启动拖动" />
        <p>也可聚焦边缘后使用方向键，Shift 每次调整 10px，Home / End 到达尺寸边界。</p>
        <t-button variant="outline" (click)="count.set(count() + 1)">正文计数 {{ count() }}</t-button>
        <p class="resize-result">当前尺寸 {{ last() }}px；尺寸通知 {{ events() }} 次。</p>
      </t-drawer>
    }
    <t-drawer #second header="上层抽屉" body="下层不能调整尺寸。" attach="body" [zIndex]="2000" />
  `,
  styles: [`
    .resize-controls { display: flex; flex-wrap: wrap; gap: 8px; }
    .resize-zone { height: 360px; margin-top: 16px; border: 1px solid var(--td-component-border); padding: 16px; overflow: auto; }
  `],
})
export class DemoDrawerResize {
  readonly drawer = viewChild<TDrawer>('drawer');
  readonly second = viewChild.required<TDrawer>('second');
  readonly placements: DrawerPlacement[] = ['left', 'right', 'top', 'bottom'];
  readonly visible = signal(false);
  readonly mounted = signal(true);
  readonly local = signal(true);
  readonly placement = signal<DrawerPlacement>('right');
  readonly size = signal('50%');
  readonly enabled = signal<boolean | DrawerSizeDragLimit>({ min: 120, max: 600 });
  readonly count = signal(0);
  readonly last = signal(0);
  readonly events = signal(0);
  record(context: DrawerSizeDragContext): void { this.last.set(context.size); this.events.update(value => value + 1); }
}
