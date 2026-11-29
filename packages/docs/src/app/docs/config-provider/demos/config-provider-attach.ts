// @docs-demo-full-source
import { Component, computed, signal, viewChild } from '@angular/core';
import {
  TButton,
  TDialog,
  TDrawer,
  TPopup,
  TImageViewer,
  TSpace,
  TConfigProvider,
  type TGlobalConfig,
} from '@tdesign-ng/components';

@Component({
  selector: 'demo-config-provider-attach',
  imports: [
    TConfigProvider,
    TButton,
    TDialog,
    TDrawer,
    TPopup,
    TImageViewer,
    TSpace,
  ],
  template: `
    <div
      #target
      style="position: relative; min-height: 180px; border: 1px dashed var(--td-component-border); padding: 24px"
    >
      <p>全局挂载区域</p>
      <t-config-provider [globalConfig]="config()">
        <t-space>
          <t-button (click)="dialog.set(true)">Open Dialog</t-button>
          <t-button (click)="drawer.set(true)">Open Drawer</t-button>
          <t-popup content="Popup in configured container" trigger="click">
            <span>
              <t-button>Open Popup</t-button>
            </span>
          </t-popup>
          <t-button (click)="viewer.set(true)">Open ImageViewer</t-button>
        </t-space>
        <t-dialog
          [(visible)]="dialog"
          header="Dialog"
          body="Mounted in configured container"
          (confirm)="dialog.set(false)"
        />
        <t-drawer
          [(visible)]="drawer"
          header="Drawer"
          (confirm)="drawer.set(false)"
          >Mounted in configured container</t-drawer
        >
        <t-image-viewer [(visible)]="viewer" [images]="images" />
      </t-config-provider>
    </div>
  `,
})
export class DemoConfigProviderAttach {
  private readonly target =
    viewChild<import('@angular/core').ElementRef<HTMLElement>>('target');
  protected readonly config = computed<TGlobalConfig>(() => ({
    attach: () => this.target()?.nativeElement,
  }));
  protected readonly dialog = signal(false);
  protected readonly drawer = signal(false);
  protected readonly viewer = signal(false);
  protected readonly images = [
    'https://tdesign.gtimg.com/demo/demo-image-1.png',
  ];
}
