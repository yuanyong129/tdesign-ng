import { Component } from '@angular/core';
import { ApiTable } from '../../api/api-table.component';
import { DemoBlock } from '../demo-block';
import { PageNav } from '../page-nav';
import { DemoConfigProviderBase } from './demos/config-provider-base';

@Component({
  selector: 'config-provider-docs',
  imports: [ApiTable, DemoBlock, PageNav, DemoConfigProviderBase],
  template: `
    <article class="docs-page">
      <h1 class="docs-page__title">全局特性配置</h1>
      <p class="docs-page__lead">
        通过 ConfigProvider 的 globalConfig 统一配置组件文案。以下按官方全局特性配置的主题说明 Angular 当前可用范围。
      </p>

      <docs-demo
        id="config-provider-base"
        title="国际化配置"
        description="切换二维码的过期、刷新和已扫描文案。Angular 当前通过配置对象提供文案，尚未提供官方 Vue 的内置语言包。"
      >
        <demo-config-provider-base />
      </docs-demo>

      <h2 class="docs-section__title" id="config-components">组件文案配置</h2>
      <p>目前接入的是 QRCode：qrcode.expiredText、qrcode.refreshText 和 qrcode.scannedText，均为可选字符串，未设置时使用组件内置文案。</p>
      <p>官方示例中的 Pagination、Input 密码框、DatePicker、Calendar、Dialog、Popconfirm、Table 等全局文案尚未在 Angular 接入。配置对象允许其他键，但不代表相应组件已经消费这些配置。</p>
      <h2 class="docs-section__title" id="config-scope">配置范围与生命周期</h2>
      <p>请在应用根部使用一个 t-config-provider。当前 TConfigService 为根级共享服务，配置会作用于所有读取该服务的组件，并非独立子树隔离；不要使用多个或嵌套 Provider。globalConfig 更新时替换配置，Provider 销毁时恢复默认值。</p>
      <h2 class="docs-section__title" id="config-attach">全局浮层挂载节点</h2>
      <p>官方提供 globalConfig.attach 统一设置挂载节点；Angular 当前尚未接入。请使用各组件已支持的 attach 配置，具体取值见对应组件 API。</p>
      <h2 class="docs-section__title" id="config-animation">全局动画配置</h2>
      <p>官方 globalConfig.animation 的 include / exclude 配置尚未在 Angular 生效。</p>
      <h2 class="docs-section__title" id="config-prefix">全局组件前缀</h2>
      <p>Angular 当前固定使用 t- 选择器和 TDesign 样式前缀，globalConfig.classPrefix 尚未生效。仅修改 Less 前缀不能同步修改组件生成的类名。</p>
      <p><a href="https://tdesign.tencent.com/vue-next/components/config-provider" target="_blank" rel="noreferrer">查看官方全局特性配置</a></p>

      <h2 class="docs-section__title" id="config-provider-api">API</h2>
      <div class="api-table__scroll">
        <api-table component="TConfigProvider" />
      </div>

      <docs-page-nav current="/config-provider" />
    </article>
  `,
})
export class ConfigProviderDocs {}
