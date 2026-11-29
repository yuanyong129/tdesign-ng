import { Component, ElementRef, signal, viewChild } from '@angular/core';
import { TButton, TDialog, TDrawer, TInput, type DrawerAttachNode, type DrawerMode, type DrawerPlacement } from '@tdesign-ng/components';

@Component({
  selector: 'demo-drawer-attachment',
  imports: [TButton, TDialog, TDrawer, TInput],
  template: `
    <div class="drawer-attach-controls">
      <t-button class="drawer-attach-open" variant="outline" (click)="visible.set(true)">打开挂载抽屉</t-button>
      <t-button variant="outline" (click)="target.set('#drawer-attach-a')">区域 A</t-button>
      <t-button variant="outline" (click)="target.set('#drawer-attach-b')">区域 B</t-button>
      <t-button variant="outline" (click)="target.set('body')">页面挂载</t-button>
      <t-button variant="outline" (click)="local.set(!local())">局部：{{ local() }}</t-button>
      <t-button variant="outline" (click)="visible.set(false)">关闭</t-button>
      @for (item of placements; track item) { <t-button variant="text" (click)="placement.set(item)">{{ item }}</t-button> }
    </div>
    <div class="drawer-attach-zones">
      <div #zoneA id="drawer-attach-a" class="drawer-attach-zone"><div class="drawer-attach-business"><strong>区域 A</strong>
        <p>已有业务内容不随抽屉挂载被替换。</p><t-button class="drawer-original-action" variant="outline" (click)="original.set(original() + 1)">原有操作 {{ original() }}</t-button></div></div>
      <div #zoneB id="drawer-attach-b" class="drawer-attach-zone drawer-attach-zone--positioned"><div class="drawer-attach-business"><strong>区域 B</strong><p>保留已有定位样式。</p></div></div>
    </div>
    <ng-template #body>
      <t-input class="drawer-attach-draft" placeholder="切换挂载后保留草稿" />
      <t-button class="drawer-attach-counter" variant="outline" (click)="count.set(count() + 1)">正文计数 {{ count() }}</t-button>
      <t-button variant="text" (click)="second.show()">第二个局部抽屉</t-button>
      <t-button variant="text" (click)="dialog.show()">局部 Dialog</t-button>
    </ng-template>
    @if (mounted()) {
      <t-drawer #drawer [visible]="visible()" (visibleChange)="accept() && visible.set($event)" header="挂载与局部显示" [body]="body"
        [attach]="target()" [showInAttachedElement]="local()" [placement]="placement()" [size]="size()" [mode]="mode()"
        [destroyOnClose]="destroy()" [lazy]="lazy()" [zIndex]="zIndex()" [preventScrollThrough]="prevent()"
        (confirm)="confirms.set(confirms() + 1)" (beforeOpen)="opens.set(opens() + 1)" (beforeClose)="closes.set(closes() + 1)" />
    }
    <t-drawer #second header="第二个局部抽屉" body="同一区域按层级分配操作，不同区域独立。" [attach]="secondTarget()" showInAttachedElement size="65%" [zIndex]="1800" />
    <t-dialog #dialog header="局部 Dialog" body="与局部 Drawer 共用定位租约。" [attach]="dialogTarget()" showInAttachedElement width="240px" top="16px" [zIndex]="2500" />
    <p class="demo-hint">正文计数 {{ count() }}；确认 {{ confirms() }}；实际打开 {{ opens() }}；实际关闭 {{ closes() }}。</p>
  `,
  styles: [`
    .drawer-attach-controls { display: flex; flex-wrap: wrap; gap: 8px; }
    .drawer-attach-zones { display: flex; flex-wrap: wrap; gap: 16px; margin-top: 16px; }
    .drawer-attach-zone { flex: 1 1 300px; box-sizing: border-box; min-width: 0; height: 360px; border: 2px solid var(--td-component-border); padding: 16px; overflow: auto; }
    .drawer-attach-zone--positioned { position: relative; }
    .drawer-attach-business { min-height: 540px; }
    .drawer-attach-counter { display: inline-block; margin-top: 12px; }
  `],
})
export class DemoDrawerAttachment {
  readonly drawer = viewChild<TDrawer>('drawer');
  readonly second = viewChild.required<TDrawer>('second');
  readonly dialog = viewChild.required<TDialog>('dialog');
  readonly zoneA = viewChild.required<ElementRef<HTMLElement>>('zoneA');
  readonly zoneB = viewChild.required<ElementRef<HTMLElement>>('zoneB');
  readonly placements: DrawerPlacement[] = ['left', 'right', 'top', 'bottom'];
  readonly visible = signal(false);
  readonly mounted = signal(true);
  readonly accept = signal(true);
  readonly local = signal(true);
  readonly target = signal<DrawerAttachNode>('#drawer-attach-a');
  readonly secondTarget = signal<DrawerAttachNode>('#drawer-attach-a');
  readonly dialogTarget = signal<DrawerAttachNode>('#drawer-attach-a');
  readonly placement = signal<DrawerPlacement>('right');
  readonly mode = signal<DrawerMode>('overlay');
  readonly size = signal('75%');
  readonly destroy = signal(false);
  readonly lazy = signal(false);
  readonly zIndex = signal(1500);
  readonly prevent = signal(true);
  readonly original = signal(0);
  readonly count = signal(0);
  readonly confirms = signal(0);
  readonly opens = signal(0);
  readonly closes = signal(0);
}
