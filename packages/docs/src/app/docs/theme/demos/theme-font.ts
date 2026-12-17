import { Component } from '@angular/core';
import { TButtonModule, TInputModule, TSpaceModule } from '@tdesign-ng/components';

@Component({
  selector: 'demo-theme-font',
  imports: [TButtonModule, TInputModule, TSpaceModule],
  template: `
    <div
      style="
        --td-font-body-medium: 18px / 28px var(--td-font-family);
        --td-font-title-medium: 600 22px / 30px var(--td-font-family);
        padding: 16px;
        border-radius: 6px;
        background: var(--td-bg-color-secondarycontainer);
      "
    >
      <t-space [breakLine]="true" [size]="16">
        <t-button theme="primary">18px 主按钮</t-button>
        <t-button variant="outline">18px 描边按钮</t-button>
        <t-input placeholder="输入框也使用 --td-font-body-medium" />
      </t-space>
      <p class="demo-hint">
        这里只覆盖了 <code>--td-font-body-medium</code>（以及标题令牌），组件的字体、行高由令牌直接驱动。
      </p>
    </div>
  `,
})
export class DemoThemeFont {}
