import { Component } from '@angular/core';
import { TButtonModule, TSpaceModule } from '@tdesign-ng/components';

@Component({
  selector: 'demo-theme-brand',
  imports: [TButtonModule, TSpaceModule],
  template: `
    <div
      style="
        --td-brand-color: #6f42c1;
        --td-brand-color-hover: #5a32a3;
        --td-brand-color-active: #4a2788;
        --td-brand-color-focus: #d9cdf5;
        --td-brand-color-light: #f3efff;
        padding: 16px;
        border-radius: 6px;
        background: var(--td-bg-color-secondarycontainer);
      "
    >
      <t-space [breakLine]="true" [size]="16">
        <t-button theme="primary">品牌色主按钮</t-button>
        <t-button theme="primary" variant="outline">描边按钮</t-button>
        <t-button theme="primary" variant="dashed">虚线按钮</t-button>
        <t-button theme="primary" variant="text">文本按钮</t-button>
      </t-space>
    </div>
  `,
})
export class DemoThemeBrand {}
