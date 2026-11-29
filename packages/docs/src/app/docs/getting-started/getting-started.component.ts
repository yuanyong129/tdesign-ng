import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TButton } from '@tdesign-ng/components';
import { version } from '../../../../../ng-components/package.json';
import { PageNav } from '../page-nav';

@Component({
  selector: 'getting-started-docs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TButton, PageNav],
  template: `
    <article class="docs-page">
      <h1 class="docs-page__title">快速开始</h1>
      <p class="docs-page__lead">TDesign Angular 是面向 Angular 的桌面端组件库。当前版本 v{{ version }}（pre-alpha）。</p>
      <h2 class="docs-section__title" id="requirements">环境要求</h2>
      <p>支持 Angular 19–23。应用中的 Angular Core、Common、Forms 和 CDK 应保持兼容版本。组件、样式和图标包请使用同一版本。</p>
      <h2 class="docs-section__title" id="installation">安装</h2>
      <p>在已有 Angular 项目中通过 npm 安装；CDK 使用与你的 Angular 主版本一致的版本。</p>
      <pre><code>{{ install }}</code></pre>
      <p>需要图标时安装图标包：</p>
      <pre><code>{{ icons }}</code></pre>
      <h2 class="docs-section__title" id="styles">引入样式</h2>
      <p>在全局 styles.less 中同时引入 TDesign 样式与 Angular 宿主桥接样式，顺序如下：</p>
      <pre><code>{{ less }}</code></pre>
      <p>使用 CSS 的项目可在 angular.json 的 build.options.styles 中加入以下文件，放在应用自定义样式之前：</p>
      <pre><code>{{ css }}</code></pre>
      <h2 class="docs-section__title" id="standalone">基础使用</h2>
      <p>在 standalone 组件的 imports 中导入需要的组件，即可在模板中使用。</p>
      <pre><code>{{ standalone }}</code></pre>
      <t-button theme="primary">开始使用 TDesign Angular</t-button>
      <h2 class="docs-section__title" id="ngmodule">NgModule 项目</h2>
      <p>也可以在业务 NgModule 的 imports 中导入逐组件模块，例如 TButtonModule。</p>
      <pre><code>{{ modules }}</code></pre>
      <h2 class="docs-section__title" id="on-demand">按需引入</h2>
      <p>组件通过具名导入参与构建工具的 tree-shaking；样式可只引入主题、全局基础样式和用到的组件。Angular 宿主桥接样式仍需引入。</p>
      <pre><code>{{ onDemand }}</code></pre>
      <h2 class="docs-section__title" id="configuration">全局配置</h2>
      <p>如需统一组件文案、语言和浮层挂载，在应用根部使用 ConfigProvider，参见<a routerLink="/config-provider">全局特性配置</a>。</p>
      <h2 class="docs-section__title" id="faq">常见问题</h2>
      <p><strong>组件没有样式：</strong>检查全局样式是否包含组件样式与 bridge 样式，以及是否已加入 Angular 构建配置。</p>
      <p><strong>模板提示未知元素：</strong>检查 standalone 组件或业务 NgModule 的 imports，安装包本身不会自动注册组件。</p>
      <p><strong>需要哪些浏览器：</strong>请遵循所用 Angular 版本的浏览器支持范围；本项目尚未发布独立的浏览器兼容性测试矩阵。</p>
      <p>本项目 API 仍在演进，升级前请查看<a routerLink="/changelog">更新日志</a>。本页参照<a href="https://tdesign.tencent.com/vue-next/getting-started" target="_blank" rel="noreferrer">官方快速开始</a>的安装与使用结构，示例采用 Angular API。</p>
      <docs-page-nav current="/getting-started" />
    </article>
  `,
  styles: `pre { overflow-x: auto; padding: 20px; border-radius: 6px; background: var(--td-bg-color-secondarycontainer); color: var(--td-text-color-primary); line-height: 1.7; margin: 16px 0 24px; } p { line-height: 1.8; margin: 16px 0; }`,
})
export class GettingStartedDocs {
  protected readonly version = version;
  protected readonly install = `npm install @tdesign-ng/components@${version} @tdesign-ng/styles@${version}\n# 以 Angular 19 为例；其他版本使用对应主版本的 CDK\nnpm install @angular/cdk@19`;
  protected readonly icons = `npm install @tdesign-ng/icons@${version}`;
  protected readonly less = `@import '@tdesign-ng/styles/index.less';\n@import '@tdesign-ng/components/bridge.less';`;
  protected readonly css = `"styles": [\n  "node_modules/@tdesign-ng/styles/dist/index.css",\n  "node_modules/@tdesign-ng/components/bridge.css",\n  "src/styles.css"\n]`;
  protected readonly standalone = `import { Component } from '@angular/core';\nimport { TButton } from '@tdesign-ng/components';\n\n@Component({\n  selector: 'app-root',\n  standalone: true,\n  imports: [TButton],\n  template: '<t-button theme="primary">开始使用</t-button>',\n})\nexport class AppComponent {}`;
  protected readonly modules = `import { NgModule } from '@angular/core';\nimport { TButtonModule } from '@tdesign-ng/components';\n\n@NgModule({ imports: [TButtonModule] })\nexport class FeatureModule {}`;
  protected readonly onDemand = `@import '@tdesign-ng/styles/theme.less';\n@import '@tdesign-ng/styles/reset.less';\n@import '@tdesign-ng/styles/global.less';\n@import '@tdesign-ng/styles/components/button.less';\n@import '@tdesign-ng/components/bridge.less';`;
}
