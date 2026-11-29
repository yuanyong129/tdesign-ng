import { Component, ElementRef, signal, viewChild } from '@angular/core';
import { TButton, TDialog, TInput, type DialogAttachNode, type DialogMode } from '@tdesign-ng/components';

@Component({
  selector: 'demo-dialog-draggable',
  imports: [TButton, TDialog, TInput],
  template: `
    <div class="drag-controls">
      <t-button class="drag-open" variant="outline" (click)="visible.set(true)">打开可拖动对话框</t-button>
      <t-button variant="outline" (click)="draggable.set(!draggable())">拖动：{{ draggable() }}</t-button>
      <t-button variant="outline" (click)="toggleLocal()">切换页面 / 局部</t-button>
      <t-button variant="outline" (click)="placement.set(placement() === 'top' ? 'center' : 'top')">切换居中</t-button>
      <t-button variant="outline" (click)="visible.set(false)">关闭</t-button>
      @for (item of modes; track item) {
        <t-button variant="text" (click)="setMode(item)">{{ item }}</t-button>
      }
    </div>
    <p class="demo-hint">从标题或弹窗外边留白拖动。输入框和操作按钮保持正常使用，关闭重开或切换布局后恢复原位置。</p>
    <div #zone class="drag-zone"><p>局部挂载区域</p><div class="drag-business">区域原有内容</div></div>
    <ng-template #header>
      <div class="drag-header">
        <span class="drag-title">拖动对话框</span>
        <t-button class="drag-header-action" size="small" variant="text" (click)="headerClicks.set(headerClicks() + 1)">计数 {{ headerClicks() }}</t-button>
        <t-input class="drag-header-editor" placeholder="标题输入" />
      </div>
    </ng-template>
    <ng-template #body>
      <t-input class="drag-draft" defaultValue="保留正文草稿" />
      <div class="drag-body-scroll"><p>正文可以选择文字和滚动，拖动不会从这里开始。</p><div style="height:120px">滚动内容</div></div>
      <t-button class="drag-body-action" variant="outline" (click)="bodyClicks.set(bodyClicks() + 1)">正文操作 {{ bodyClicks() }}</t-button>
    </ng-template>
    @if (mounted()) {
      <t-dialog #dialog [visible]="visible()" (visibleChange)="accept() && visible.set($event)"
        [draggable]="draggable()" [header]="headerVisible() ? header : false" [closeBtn]="closeBtn()" [body]="body"
        [mode]="mode()" [attach]="target()" [showInAttachedElement]="local()" [placement]="placement()" [top]="top()" [width]="width()"
        [dialogStyle]="style()" [destroyOnClose]="destroy()" [zIndex]="2500" (confirm)="confirms.set(confirms() + 1)"
        (opened)="opened.set(opened() + 1)" (closed)="closed.set(closed() + 1)" />
    }
    <t-dialog #second header="较高层对话框" body="打开较高层时停止后台拖动。" [zIndex]="2600" attach="body" />
    <p class="demo-hint">标题操作 {{ headerClicks() }}；正文操作 {{ bodyClicks() }}；确认 {{ confirms() }}；打开完成 {{ opened() }}；关闭完成 {{ closed() }}。</p>
  `,
  styles: [`
    .drag-controls { display: flex; flex-wrap: wrap; gap: 8px; }
    .drag-zone { box-sizing: border-box; height: 420px; overflow: auto; border: 2px solid var(--td-component-border); padding: 16px; margin-top: 16px; }
    .drag-business { height: 560px; }
    .drag-header { display: flex; align-items: center; gap: 8px; }
    .drag-title { white-space: nowrap; }
    .drag-header-editor { width: 100px; flex: none; }
    .drag-body-scroll { height: 64px; overflow: auto; margin: 12px 0; }
  `],
})
export class DemoDialogDraggable {
  readonly dialog = viewChild<TDialog>('dialog');
  readonly second = viewChild.required<TDialog>('second');
  readonly zone = viewChild.required<ElementRef<HTMLElement>>('zone');
  readonly modes: DialogMode[] = ['modal', 'modeless', 'normal', 'full-screen'];
  readonly visible = signal(false);
  readonly draggable = signal(true);
  readonly mounted = signal(true);
  readonly local = signal(false);
  readonly accept = signal(true);
  readonly headerVisible = signal(true);
  readonly closeBtn = signal(true);
  readonly destroy = signal(false);
  readonly mode = signal<DialogMode>('modal');
  readonly placement = signal<'top' | 'center'>('top');
  readonly target = signal<DialogAttachNode>('body');
  readonly width = signal<number | string>(420);
  readonly top = signal<number | string>(48);
  readonly style = signal<Record<string, string> | null>(null);
  readonly headerClicks = signal(0);
  readonly bodyClicks = signal(0);
  readonly confirms = signal(0);
  readonly opened = signal(0);
  readonly closed = signal(0);
  toggleLocal(): void { this.local.update(value => !value); this.target.set(this.local() ? this.zone().nativeElement : 'body'); }
  setMode(mode: DialogMode): void {
    this.mode.set(mode);
    this.target.set(mode === 'normal' ? undefined : this.local() ? this.zone().nativeElement : 'body');
  }
}
