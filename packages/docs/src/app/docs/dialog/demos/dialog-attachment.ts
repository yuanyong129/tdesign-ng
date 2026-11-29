import { Component, ElementRef, signal, viewChild } from '@angular/core';
import { TButton, TDialog, TInput, type DialogAttachNode, type DialogMode } from '@tdesign-ng/components';

@Component({
  selector: 'demo-dialog-attachment',
  imports: [TButton, TDialog, TInput],
  template: `
    <div class="dialog-attach-controls">
      <t-button class="dialog-attach-open" variant="outline" (click)="visible.set(true)">打开挂载对话框</t-button>
      <t-button variant="outline" (click)="target.set('#dialog-attach-a')">挂载区域 A</t-button>
      <t-button variant="outline" (click)="target.set('#dialog-attach-b')">挂载区域 B</t-button>
      <t-button variant="outline" (click)="target.set('body')">挂载页面</t-button>
      <t-button variant="outline" (click)="local.set(!local())">局部显示：{{ local() }}</t-button>
      <t-button variant="outline" (click)="visible.set(false)">关闭</t-button>
    </div>
    <p class="demo-hint">可在局部打开时切换挂载点，输入草稿与计数保留。局部显示仅用于 modal，区域以外仍可操作。</p>
    <div class="dialog-attach-zones">
      <div #zoneA id="dialog-attach-a" class="dialog-attach-zone">
        <div class="dialog-attach-business"><strong>区域 A</strong><p>保留原有内容和滚动位置。</p>
          <t-button class="dialog-original-action" variant="outline" (click)="original.set(original() + 1)">原有操作 {{ original() }}</t-button>
        </div>
      </div>
      <div #zoneB id="dialog-attach-b" class="dialog-attach-zone dialog-attach-zone--positioned">
        <div class="dialog-attach-business"><strong>区域 B</strong><p>已有定位样式，无需覆盖。</p></div>
      </div>
    </div>
    <ng-template #content>
      <t-input class="dialog-attach-draft" placeholder="切换挂载点后保留草稿" />
      <t-button class="dialog-attach-counter" variant="outline" (click)="count.set(count() + 1)">正文计数 {{ count() }}</t-button>
      <t-button class="dialog-attach-second" variant="text" (click)="second.show()">打开第二个局部对话框</t-button>
    </ng-template>
    @if (mounted()) {
      <t-dialog #dialog [visible]="visible()" (visibleChange)="accept() && visible.set($event)" header="挂载与局部显示" [body]="content"
        [attach]="target()" [showInAttachedElement]="local()" [mode]="mode()" [destroyOnClose]="destroy()" [lazy]="lazy()"
        [preventScrollThrough]="prevent()" width="280px" top="24px" [placement]="placement()" [zIndex]="zIndex()"
        (opened)="opened.set(opened() + 1)" (closed)="closed.set(closed() + 1)" (confirm)="confirms.set(confirms() + 1)" />
    }
    <t-dialog #second header="第二个局部对话框" body="每个实例只清理自己的挂载容器。"
      [attach]="secondTarget()" showInAttachedElement width="260px" top="48px" [zIndex]="2600" />
    <p class="demo-hint">正文 {{ count() }} 次；确认 {{ confirms() }} 次；打开完成 {{ opened() }} 次；关闭完成 {{ closed() }} 次。</p>
  `,
  styles: [`
    .dialog-attach-controls { display: flex; flex-wrap: wrap; gap: 8px; }
    .dialog-attach-zones { display: flex; flex-wrap: wrap; gap: 16px; margin-top: 16px; }
    .dialog-attach-zone { box-sizing: border-box; flex: 1 1 300px; min-width: 0; height: 320px; overflow: auto; border: 2px solid var(--td-component-border); padding: 16px; }
    .dialog-attach-zone--positioned { position: relative; }
    .dialog-attach-business { min-height: 480px; }
    .dialog-attach-counter { display: inline-block; margin-top: 12px; }
  `],
})
export class DemoDialogAttachment {
  readonly dialog = viewChild<TDialog>('dialog');
  readonly second = viewChild.required<TDialog>('second');
  readonly zoneA = viewChild.required<ElementRef<HTMLElement>>('zoneA');
  readonly zoneB = viewChild.required<ElementRef<HTMLElement>>('zoneB');
  readonly visible = signal(false);
  readonly target = signal<DialogAttachNode>('#dialog-attach-a');
  readonly secondTarget = signal<DialogAttachNode>('#dialog-attach-a');
  readonly local = signal(true);
  readonly mode = signal<DialogMode>('modal');
  readonly placement = signal<'top' | 'center'>('top');
  readonly zIndex = signal(2500);
  readonly mounted = signal(true);
  readonly accept = signal(true);
  readonly destroy = signal(false);
  readonly lazy = signal(false);
  readonly prevent = signal(true);
  readonly count = signal(0);
  readonly original = signal(0);
  readonly confirms = signal(0);
  readonly opened = signal(0);
  readonly closed = signal(0);
}
