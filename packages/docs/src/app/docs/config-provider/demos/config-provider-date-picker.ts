// @docs-demo-full-source
import { Component } from '@angular/core';
import {
  TDatePicker,
  TDateRangePicker,
  TSpace,
  TConfigProvider,
  enUS,
  type TGlobalConfig,
} from '@tdesign-ng/components';

@Component({
  selector: 'demo-config-provider-date-picker',
  imports: [TConfigProvider, TDatePicker, TDateRangePicker, TSpace],
  template: `
    <t-config-provider [globalConfig]="config">
      <t-space direction="vertical" size="24px">
        <t-date-picker [firstDayOfWeek]="7" />
        <t-date-range-picker />
        <t-date-picker mode="month" />
        <t-date-picker mode="year" />
      </t-space>
    </t-config-provider>
  `,
})
export class DemoConfigProviderDatePicker {
  protected readonly config: TGlobalConfig = {
    datePicker: {
      ...enUS.datePicker,
      format: 'YYYYMMDD',
      rangeSeparator: ' ~ ',
      yearAriaLabel: '',
    },
  };
}
