// @docs-demo-full-source
import { Component, computed, viewChild, TemplateRef } from '@angular/core';
import {
  TTable,
  TSpace,
  TConfigProvider,
  enUS,
  mergeGlobalConfig,
} from '@tdesign-ng/components';

@Component({
  selector: 'demo-config-provider-table',
  imports: [TConfigProvider, TTable, TSpace],
  template: `
    <ng-template #expand>
      <svg class="t-icon" viewBox="0 0 24 24" width="1em" height="1em">
        <path
          d="m9 5 7 7-7 7"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        />
      </svg>
    </ng-template>
    <ng-template #sort>
      <svg class="t-icon" viewBox="0 0 24 24" width="1em" height="1em">
        <path d="m5 8 7 8 7-8Z" fill="currentColor" />
      </svg>
    </ng-template>
    <t-config-provider [globalConfig]="config()">
      <t-space direction="vertical" style="width: 100%">
        <t-table [data]="[]" [columns]="columns" bordered rowKey="property" />
        <t-table
          [data]="data"
          [columns]="columns"
          expandedRow="This is expanded row info"
          expandOnRowClick
          rowKey="property"
        />
      </t-space>
    </t-config-provider>
  `,
})
export class DemoConfigProviderTable {
  private readonly expand = viewChild<TemplateRef<unknown>>('expand');
  private readonly sort = viewChild<TemplateRef<unknown>>('sort');
  protected readonly config = computed(() =>
    mergeGlobalConfig(enUS, {
      table: { expandIcon: this.expand(), sortIcon: this.sort() },
    }),
  );
  protected readonly columns = [
    { colKey: 'type', title: 'Type', sorter: true },
    { colKey: 'platform', title: 'Platform' },
    { colKey: 'property', title: 'Property', sorter: true },
  ];
  protected readonly data = [
    { type: 'Array', platform: 'Angular', property: 'A' },
    { type: 'String', platform: 'React', property: 'B' },
    { type: 'Object', platform: 'Miniprogram', property: 'C' },
  ];
}
