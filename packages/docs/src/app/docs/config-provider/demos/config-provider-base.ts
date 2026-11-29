// @docs-demo-full-source
import { Component } from '@angular/core';
import {
  TConfigProvider,
  enUS,
  mergeGlobalConfig,
} from '@tdesign-ng/components';

@Component({
  selector: 'demo-config-provider-base',
  imports: [TConfigProvider],
  template: `
    <t-config-provider [globalConfig]="config">
      <p>
        在业务功能最外层使用 t-config-provider，通过 globalConfig
        设置组件文案和通用配置。
      </p>
      <p>
        English:
        <code
          >import {{ '{' }} enUS {{ '}' }} from '{{
            '@tdesign-ng/components'
          }}';</code
        >
      </p>
      <p>
        中文：<code
          >import {{ '{' }} zhCN {{ '}' }} from '{{
            '@tdesign-ng/components'
          }}';</code
        >
      </p>
    </t-config-provider>
  `,
})
export class DemoConfigProviderBase {
  protected readonly config = mergeGlobalConfig(enUS, {
    calendar: {},
    table: {},
    pagination: {},
  });
}
