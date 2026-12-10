import { Component } from '@angular/core';
import { TSpaceModule } from '@tdesign-ng/components';
import { TIcon } from '@tdesign-ng/icons';

@Component({
  selector: 'demo-icon-color',
  imports: [TSpaceModule, TIcon],
  template: `
    <t-space align="center" [size]="24" [breakLine]="true">
      <t-icon name="heart" size="32px" style="color: var(--td-error-color)" />
      <t-icon name="star" size="32px" style="color: var(--td-warning-color)" />
      <t-icon name="check-circle" size="32px" style="color: var(--td-success-color)" />
      <t-icon name="info-circle" size="32px" style="color: var(--td-brand-color)" />
      <t-icon name="user" size="32px" style="color: var(--td-text-color-secondary)" />
    </t-space>
  `,
})
export class DemoIconColor {}
