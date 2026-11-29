// @docs-demo-full-source
import { Component, signal } from '@angular/core';
import {
  TButton,
  TDropdown,
  TDialog,
  TSpace,
  TConfigProvider,
  type TGlobalConfig,
} from '@tdesign-ng/components';

@Component({
  selector: 'demo-config-provider-animation',
  imports: [TConfigProvider, TButton, TDropdown, TDialog, TSpace],
  template: `
    <t-space direction="vertical" size="24px">
      <strong>默认动画</strong>
      <t-space>
        <t-button theme="primary">水波纹动画</t-button>
        <t-dropdown [options]="options" trigger="click">
          <span>
            <t-button variant="outline">展开动画</t-button>
          </span>
        </t-dropdown>
        <t-button variant="text" (click)="normal.set(true)">渐变动画</t-button>
      </t-space>
      <t-dialog
        [(visible)]="normal"
        header="默认渐变动画"
        body="打开对话框时保留渐变动画"
        (confirm)="normal.set(false)"
      />
      <t-config-provider [globalConfig]="config">
        <strong>关闭动画</strong>
        <t-space>
          <t-button theme="primary">无水波纹动画</t-button>
          <t-dropdown [options]="options" trigger="click">
            <span>
              <t-button variant="outline">无展开动画</t-button>
            </span>
          </t-dropdown>
          <t-button variant="text" (click)="disabled.set(true)"
            >无渐变动画</t-button
          >
        </t-space>
        <t-dialog
          [(visible)]="disabled"
          header="已关闭渐变动画"
          body="不执行渐变动画"
          (confirm)="disabled.set(false)"
        />
      </t-config-provider>
    </t-space>
  `,
})
export class DemoConfigProviderAnimation {
  protected readonly normal = signal(false);
  protected readonly disabled = signal(false);
  protected readonly config: TGlobalConfig = {
    animation: { exclude: ['ripple', 'expand', 'fade'] },
  };
  protected readonly options = [
    { content: '操作一', value: 1 },
    { content: '操作二', value: 2 },
  ];
}
