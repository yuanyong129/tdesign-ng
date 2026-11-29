import { Component, signal, viewChild } from '@angular/core';
import { TButton, TDrawer, TInput, type DrawerAttachNode, type DrawerMode, type DrawerPlacement } from '@tdesign-ng/components';

@Component({
  selector: 'demo-drawer-push',
  imports: [TButton, TDrawer, TInput],
  template: `
    <div class="push-controls">
      <t-button class="push-open" variant="outline" (click)="visible.set(true)">打开推移抽屉</t-button>
      <t-button variant="outline" (click)="target.set('#drawer-push-a')">目标 A</t-button>
      <t-button variant="outline" (click)="target.set('#drawer-push-b')">目标 B</t-button>
      <t-button variant="outline" (click)="local.set(!local())">局部：{{ local() }}</t-button>
      @for (item of placements; track item) { <t-button variant="text" (click)="placement.set(item)">{{ item }}</t-button> }
    </div>
    <div class="push-stages">
      <div class="push-stage"><div id="drawer-push-a" class="push-target"><strong>业务目标 A</strong>
        <p>原节点、样式与控件状态随推移保留。</p><t-input placeholder="目标 A 的草稿" />
        <t-button class="push-business-action" variant="text" (click)="count.set(count() + 1)">业务操作 {{ count() }}</t-button>
      </div></div>
      <div class="push-stage"><div id="drawer-push-b" class="push-target"><strong>业务目标 B</strong><p>切换目标后，A 恢复原位。</p></div></div>
    </div>
    @if (mounted()) {
      <t-drawer #drawer header="推移模式" [visible]="visible()" (visibleChange)="accept() && visible.set($event)"
        [mode]="mode()" [placement]="placement()" [size]="size()" [attach]="target()" [showInAttachedElement]="local()"
        [showOverlay]="overlay()" [destroyOnClose]="destroy()" [lazy]="lazy()" [sizeDraggable]="true">
        <t-input placeholder="抽屉正文草稿" />
        <p>拖动内侧边缘时，推移量随实际面板尺寸更新。</p>
        <t-button class="push-second" variant="outline" (click)="second.show()">同目标第二个抽屉</t-button>
      </t-drawer>
    }
    <t-drawer #second header="第二个推移抽屉" body="同目标的推移量合并，关闭只释放自身份额。" mode="push"
      [attach]="secondTarget()" [placement]="secondPlacement()" [size]="secondSize()" [showInAttachedElement]="local()" [zIndex]="2000" />
  `,
  styles: [`
    .push-controls { display: flex; flex-wrap: wrap; gap: 8px; }
    .push-stages { display: flex; flex-wrap: wrap; gap: 16px; margin-top: 16px; }
    .push-stage { flex: 1 1 280px; min-width: 0; border: 1px dashed var(--td-component-border); }
    .push-target { box-sizing: border-box; min-height: 300px; padding: 16px; border: 1px solid var(--td-component-border); background: var(--td-bg-color-container); }
  `],
})
export class DemoDrawerPush {
  readonly drawer = viewChild<TDrawer>('drawer');
  readonly second = viewChild.required<TDrawer>('second');
  readonly placements: DrawerPlacement[] = ['left', 'right', 'top', 'bottom'];
  readonly visible = signal(false);
  readonly mounted = signal(true);
  readonly accept = signal(true);
  readonly mode = signal<DrawerMode>('push');
  readonly placement = signal<DrawerPlacement>('right');
  readonly target = signal<DrawerAttachNode>('#drawer-push-a');
  readonly local = signal(false);
  readonly size = signal('180px');
  readonly overlay = signal(true);
  readonly destroy = signal(false);
  readonly lazy = signal(false);
  readonly secondTarget = signal<DrawerAttachNode>('#drawer-push-a');
  readonly secondPlacement = signal<DrawerPlacement>('left');
  readonly secondSize = signal('100px');
  readonly count = signal(0);
}
