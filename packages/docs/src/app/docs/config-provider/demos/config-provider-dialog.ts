// @docs-demo-full-source
import { Component } from '@angular/core';
import {
  TDialog,
  TSpace,
  TConfigProvider,
  type TGlobalConfig,
} from '@tdesign-ng/components';

@Component({
  selector: 'demo-config-provider-dialog',
  imports: [TConfigProvider, TDialog, TSpace],
  template: `
    <t-config-provider [globalConfig]="config">
      <t-space direction="vertical" style="width: 480px; max-width: 100%">
        @for (theme of themes; track theme) {
          <t-dialog
            header="Title"
            body="Would you like to be my friends?"
            mode="normal"
            [theme]="theme"
            visible
          />
        }
      </t-space>
    </t-config-provider>
  `,
})
export class DemoConfigProviderDialog {
  protected readonly themes = [
    'default',
    'info',
    'warning',
    'danger',
    'success',
  ] as const;
  protected readonly config: TGlobalConfig = {
    dialog: {
      confirm: 'confirm',
      cancel: { theme: 'default', variant: 'outline', content: 'cancel' },
      confirmBtnTheme: {
        default: 'primary',
        info: 'primary',
        warning: 'warning',
        danger: 'danger',
        success: 'success',
      },
    },
  };
}
