import { Component, signal, viewChild, type TemplateRef } from '@angular/core';
import { TButton, TDrawer, TDrawerFooterSlot, TInput, type DrawerContent, type DrawerActionButton, type DrawerPlacement } from '@tdesign-ng/components';

@Component({
  selector: 'demo-drawer-content',
  imports: [TButton, TDrawer, TDrawerFooterSlot, TInput],
  template: `
    <ng-template #header><div class="drawer-rich-header">{{ label() }}<t-button variant="text" size="small" (click)="count.set(count() + 1)">标题计数 {{ count() }}</t-button></div></ng-template>
    <ng-template #body let-close="close"><t-input class="drawer-rich-editor" placeholder="关闭保留草稿" /><t-button class="drawer-body-close" variant="text" (click)="close($event)">正文上下文关闭</t-button></ng-template>
    <ng-template #close let-close="close"><t-button class="drawer-rich-close" variant="text" size="small" (click)="close($event)">关闭 {{ label() }}</t-button></ng-template>
    <ng-template #footer let-confirm="confirm" let-cancel="cancel"><t-button class="drawer-rich-cancel" variant="text" (click)="cancel($event)">模板取消</t-button><t-button class="drawer-rich-confirm" theme="primary" (click)="confirm($event)">模板确认 {{ count() }}</t-button></ng-template>
    <ng-template #confirm let-confirm="confirm"><t-button class="drawer-replacement-confirm" theme="success" [disabled]="templateDisabled()" (click)="confirm($event)">替换确认</t-button></ng-template>
    <ng-template #cancel let-cancel="cancel"><t-button class="drawer-replacement-cancel" variant="text" (click)="cancel($event)">替换取消</t-button></ng-template>
    <ng-template #buttonLabel><span class="drawer-button-label">{{ label() }}</span></ng-template>
    <div style="display:flex;flex-wrap:wrap;gap:8px">
      <t-button class="drawer-rich-open" variant="outline" (click)="visible.set(true)">打开内容配置</t-button>
      <t-button variant="outline" (click)="configure()">标题 / 关闭 / 底部模板</t-button>
      <t-button variant="outline" (click)="configureButtons()">配置操作按钮</t-button>
      <t-button variant="outline" (click)="replacements()">替换完整按钮</t-button>
      <t-button variant="outline" (click)="label.set('内容已更新')">更新模板文字</t-button>
    </div>
    @if (mounted()) {
      <t-drawer #drawer class="drawer-rich" [visible]="visible()" (visibleChange)="accept() && visible.set($event)"
        [header]="headerValue()" [body]="body" [footer]="footerValue()" [closeBtn]="closeValue()"
        [confirmBtn]="confirmValue()" [cancelBtn]="cancelValue()" [destroyOnClose]="destroy()" [lazy]="lazy()" [placement]="placement()" size="480px"
        (confirm)="count.set(count() + 1)" (cancel)="cancels.set(cancels() + 1)" (close)="closes.set(closes() + 1)">
        @if (showProjected()) { <div tDrawerFooter><t-button class="drawer-projected-footer" variant="outline" (click)="projected.set(projected() + 1)">投影计数 {{ projected() }}</t-button></div> }
      </t-drawer>
    }
    <p class="demo-hint">确认/模板计数 {{ count() }}；取消 {{ cancels() }}；配置回调 {{ callbacks() }}；关闭 {{ closes() }}。</p>
  `,
})
export class DemoDrawerContent {
  readonly drawer = viewChild<TDrawer>('drawer');
  readonly header = viewChild.required<TemplateRef<unknown>>('header');
  readonly close = viewChild.required<TemplateRef<unknown>>('close');
  readonly footer = viewChild.required<TemplateRef<unknown>>('footer');
  readonly confirm = viewChild.required<TemplateRef<unknown>>('confirm');
  readonly cancel = viewChild.required<TemplateRef<unknown>>('cancel');
  readonly buttonLabel = viewChild.required<TemplateRef<unknown>>('buttonLabel');
  readonly visible = signal(false);
  readonly mounted = signal(true);
  readonly accept = signal(true);
  readonly destroy = signal(false);
  readonly lazy = signal(true);
  readonly placement = signal<DrawerPlacement>('right');
  readonly showProjected = signal(true);
  readonly templateDisabled = signal(false);
  readonly headerValue = signal<boolean | DrawerContent>('富内容与按钮配置');
  readonly footerValue = signal<boolean | DrawerContent>(true);
  readonly closeValue = signal<boolean | DrawerContent>(true);
  readonly confirmValue = signal<DrawerActionButton>('确定');
  readonly cancelValue = signal<DrawerActionButton>('取消');
  readonly label = signal('可编辑抽屉');
  readonly count = signal(0);
  readonly cancels = signal(0);
  readonly closes = signal(0);
  readonly projected = signal(0);
  readonly callbacks = signal(0);
  configure(): void { this.headerValue.set(this.header()); this.closeValue.set(this.close()); this.footerValue.set(this.footer()); this.visible.set(true); }
  configureButtons(): void {
    this.showProjected.set(false); this.footerValue.set(true);
    this.confirmValue.set({ content: this.buttonLabel(), theme: 'success', variant: 'outline', size: 'small', onClick: () => this.callbacks.update(n => n + 1) });
    this.cancelValue.set({ content: '稍后处理', variant: 'text' }); this.visible.set(true);
  }
  replacements(): void { this.showProjected.set(false); this.footerValue.set(true); this.confirmValue.set(this.confirm()); this.cancelValue.set(this.cancel()); this.visible.set(true); }
}
