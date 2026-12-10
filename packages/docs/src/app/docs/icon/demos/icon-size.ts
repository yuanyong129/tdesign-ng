import { Component } from '@angular/core';
import { TSpaceModule } from '@tdesign-ng/components';
import { TIcon } from '@tdesign-ng/icons';

@Component({
  selector: 'demo-icon-size',
  imports: [TSpaceModule, TIcon],
  template: `
    <t-space align="center" [size]="24" [breakLine]="true">
      <t-icon name="star" size="16px" />
      <t-icon name="star" size="24px" />
      <t-icon name="star" size="32px" />
      <t-icon name="star" size="48px" />
      <t-icon name="star" style="font-size: 64px" />
    </t-space>
  `,
})
export class DemoIconSize {}
