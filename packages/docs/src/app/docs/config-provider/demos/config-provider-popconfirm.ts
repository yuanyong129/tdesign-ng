// @docs-demo-full-source
import { Component, signal } from '@angular/core';
import {
  TPopconfirm,
  TButton,
  TDrawer,
  TSpace,
  TConfigProvider,
  type TGlobalConfig,
} from '@tdesign-ng/components';

@Component({
  selector: 'demo-config-provider-popconfirm',
  imports: [TConfigProvider, TPopconfirm, TButton, TDrawer, TSpace],
  template: `
    <t-config-provider [globalConfig]="config">
      <t-space size="24px">
        @for (theme of themes; track theme) {
          <t-popconfirm [theme]="theme" content="Do you want to delete">
            <span>
              <t-button [theme]="theme === 'default' ? 'default' : theme"
                >{{ theme }}
              </t-button>
            </span>
          </t-popconfirm>
        }
        <t-button theme="primary" (click)="drawer.set(true)"
          >Open Drawer</t-button
        >
      </t-space>
      <t-drawer
        [(visible)]="drawer"
        header="Drawer"
        (confirm)="drawer.set(false)"
        >This is a controlled drawer</t-drawer
      >
    </t-config-provider>
  `,
})
export class DemoConfigProviderPopconfirm {
  protected readonly drawer = signal(false);
  protected readonly themes = ['default', 'warning', 'danger'] as const;
  protected readonly config: TGlobalConfig = {
    popconfirm: {
      confirm: 'OK',
      cancel: { theme: 'default', variant: 'outline', content: 'Cancel' },
      confirmBtnTheme: {
        default: 'primary',
        warning: 'warning',
        danger: 'danger',
      },
    },
    drawer: { confirm: 'confirm', cancel: 'cancel' },
  };
}
