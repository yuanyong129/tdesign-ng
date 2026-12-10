import { Component } from '@angular/core';
import { TSpaceModule } from '@tdesign-ng/components';
import { TIcon } from '@tdesign-ng/icons';

@Component({
  selector: 'demo-icon-basic',
  imports: [TSpaceModule, TIcon],
  template: `
    <t-space align="center" [size]="24" [breakLine]="true">
      <t-icon name="add" />
      <t-icon name="delete" />
      <t-icon name="search" />
      <t-icon name="setting" />
      <t-icon name="user" />
    </t-space>
  `,
})
export class DemoIconBasic {}
