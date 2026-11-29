// @docs-demo-full-source
import { Component } from '@angular/core';
import {
  TCalendar,
  TConfigProvider,
  enUS,
  mergeGlobalConfig,
} from '@tdesign-ng/components';

@Component({
  selector: 'demo-config-provider-calendar',
  imports: [TConfigProvider, TCalendar],
  template: `
    <t-config-provider [globalConfig]="config">
      <t-calendar />
    </t-config-provider>
  `,
})
export class DemoConfigProviderCalendar {
  protected readonly config = mergeGlobalConfig(enUS, {
    calendar: {
      yearSelection: '{year}',
      firstDayOfWeek: 7,
      monthSelection: ({ month }) =>
        enUS.calendar.cellMonth.split(',')[Number(month) - 1],
      yearRadio: 'Year',
      monthRadio: 'Month',
      hideWeekend: 'Hide Weekend',
      showWeekend: 'Show Weekend',
      fillWithZero: false,
      controllerConfig: {
        year: { visible: true, selectProps: { size: 'small' } },
        month: { visible: true, selectProps: { size: 'small' } },
        mode: { visible: true, radioGroupProps: { size: 'small' } },
        current: {
          visible: true,
          currentDayButtonProps: { theme: 'warning', size: 'small' },
          currentMonthButtonProps: { theme: 'success', size: 'small' },
        },
      },
    },
  });
}
