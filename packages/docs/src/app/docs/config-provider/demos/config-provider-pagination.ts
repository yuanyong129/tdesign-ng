// @docs-demo-full-source
import { Component } from '@angular/core';
import {
  TPagination,
  TConfigProvider,
  type TGlobalConfig,
} from '@tdesign-ng/components';

@Component({
  selector: 'demo-config-provider-pagination',
  imports: [TConfigProvider, TPagination],
  template: `
    <t-config-provider [globalConfig]="config">
      <t-pagination [total]="36" showJumper [maxPageBtn]="5" />
    </t-config-provider>
  `,
})
export class DemoConfigProviderPagination {
  protected readonly config: TGlobalConfig = {
    pagination: {
      itemsPerPage: '{size} / page',
      jumpTo: 'jump to',
      page: '',
      total: 'Total {count} items',
    },
  };
}
