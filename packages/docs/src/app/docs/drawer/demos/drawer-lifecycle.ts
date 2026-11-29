import { afterNextRender, Component, signal, viewChild, type TemplateRef } from '@angular/core';
import { TButton, TDialog, TDrawer, TInput, TTextarea, type DrawerPlacement } from '@tdesign-ng/components';

@Component({
  selector: 'demo-drawer-lifecycle',
  imports: [TButton, TDialog, TDrawer, TInput, TTextarea],
  template: `
    <div style="display:flex;flex-wrap:wrap;gap:8px">
      <t-button class="drawer-open" variant="outline" (click)="visible.set(true)">打开受控抽屉</t-button>
      <t-button variant="outline" (click)="accept.set(!accept())">接受关闭：{{ accept() }}</t-button>
      <t-button variant="outline" (click)="destroy.set(!destroy())">关闭时销毁：{{ destroy() }}</t-button>
      <t-button variant="outline" (click)="defaults.show()">非受控 show()</t-button>
    </div>
    <ng-template #body>
      <span class="drawer-live-label">{{ label() }}</span>
      <t-input class="drawer-draft" placeholder="关闭保留草稿，销毁模式重建" />
      <t-textarea class="drawer-notes" placeholder="多行输入" />
      <t-button class="drawer-body-counter" variant="outline" (click)="count.set(count() + 1)">计数 {{ count() }}</t-button>
      <t-button class="drawer-nested-open" variant="outline" (click)="nested.show()">打开第二层抽屉</t-button>
      <t-button class="drawer-dialog-open" variant="outline" (click)="dialog.show()">打开 Dialog</t-button>
      <t-button class="drawer-accept" variant="text" (click)="accept.set(!accept())">接受关闭：{{ accept() }}</t-button>
    </ng-template>
    @if (mounted()) {
      <t-drawer #controlled class="drawer-lifecycle-controlled" [visible]="visible()" (visibleChange)="propose($event)"
        [header]="header()" [closeBtn]="closeButton()" [body]="content()" [lazy]="lazy()" [destroyOnClose]="destroy()"
        [placement]="placement()" [size]="size()" [zIndex]="zIndex()" [preventScrollThrough]="prevent()"
        [closeOnEscKeydown]="escape()" [closeOnOverlayClick]="mask()" [showOverlay]="overlay()"
        [confirmBtn]="confirmButton()" [cancelBtn]="cancelButton()" [drawerClassName]="className()"
        (beforeOpen)="record('beforeOpen')" (beforeClose)="record('beforeClose')" (close)="record('close:' + $event.trigger)"
        (cancel)="cancel()" (confirm)="confirms.set(confirms() + 1)" (overlayClick)="record('overlay')"
        (closeBtnClick)="record('button')" (escKeydown)="record('esc')">
        <div class="drawer-projection"><t-input class="drawer-projected-input" defaultValue="投影属于调用方" /></div>
      </t-drawer>
    }
    <t-drawer #defaults class="drawer-uncontrolled" header="非受控抽屉" body="未设置 visible 时由实例管理。" size="320px"
      (visibleChange)="defaultProposals.set(defaultProposals() + 1)" />
    <t-drawer #nested class="drawer-nested" header="第二层抽屉" body="共享层级和滚动锁，Escape 每次只关闭一层。" size="280px" [zIndex]="1800" />
    <t-dialog #dialog header="跨组件 Dialog" body="本例按 zIndex 接管焦点和键盘。" attach="body" />
    <p class="demo-hint">提案 {{ proposals() }}；确认 {{ confirms() }}；事件 {{ events.join(' → ') }}。</p>
  `,
})
export class DemoDrawerLifecycle {
  readonly controlled = viewChild<TDrawer>('controlled');
  readonly defaults = viewChild.required<TDrawer>('defaults');
  readonly nested = viewChild.required<TDrawer>('nested');
  readonly dialog = viewChild.required<TDialog>('dialog');
  readonly body = viewChild.required<TemplateRef<unknown>>('body');
  readonly content = signal<string | TemplateRef<unknown> | undefined>(undefined);
  readonly visible = signal(false);
  readonly accept = signal(true);
  readonly mounted = signal(true);
  readonly destroy = signal(false);
  readonly lazy = signal(true);
  readonly header = signal<string | boolean>('显隐与生命周期');
  readonly closeButton = signal(true);
  readonly placement = signal<DrawerPlacement>('right');
  readonly size = signal('420px');
  readonly zIndex = signal(1500);
  readonly prevent = signal(true);
  readonly escape = signal(true);
  readonly mask = signal(true);
  readonly overlay = signal(true);
  readonly confirmButton = signal<string | null>('确定');
  readonly cancelButton = signal<string | null>('取消');
  readonly className = signal<string | string[] | Record<string, boolean> | null>(null);
  readonly label = signal('可编辑正文');
  readonly count = signal(0);
  readonly confirms = signal(0);
  readonly proposals = signal(0);
  readonly defaultProposals = signal(0);
  readonly closeInCancel = signal(false);
  readonly events: string[] = [];
  constructor() { afterNextRender(() => this.content.set(this.body())); }
  record(event: string): void { this.events.push(event); }
  propose(value: boolean): void { this.proposals.update(n => n + 1); this.record('proposal:' + value); if (this.accept()) this.visible.set(value); }
  cancel(): void { this.record('cancel'); if (this.closeInCancel()) this.visible.set(false); }
}
