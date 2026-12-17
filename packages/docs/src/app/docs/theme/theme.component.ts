import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DemoBlock } from '../demo-block';
import { PageNav } from '../page-nav';
import { DemoThemeBrand } from './demos/theme-brand';
import { DemoThemeFont } from './demos/theme-font';

/**
 * 自定义主题：只讲仓库真实的样式接入与 token 覆盖方式。
 * 视觉仍 100% 来自 tdesign-common，本页只负责说明入口与覆盖点。
 */
@Component({
  selector: 'theme-docs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DemoBlock, PageNav, DemoThemeBrand, DemoThemeFont],
  template: `
    <article class="docs-page">
      <h1 class="docs-page__title">自定义主题</h1>
      <p class="docs-page__lead">
        TDesign Angular 的颜色、字号、圆角都来自 tdesign-common 的 <code>--td-*</code> 设计令牌。
        自定义主题只覆盖令牌，不改组件视觉实现；这样升级样式包时不会和官方样式打架。
      </p>

      <h2 class="docs-section__title" id="style-entry">样式接入</h2>
      <p>
        <code>&#64;tdesign-ng/styles</code> 是 tdesign-common less 源码的组装层，不是另一套 CSS。
        在应用的全局 less 中引入样式后，务必再引入组件包的宿主桥接样式（它只负责把 Angular 宿主元素
        映射到上游 <code>.t-*</code> 类，不重画视觉）：
      </p>
      <pre><code>{{ lessSetup }}</code></pre>

      <table class="theme-entry-table">
        <thead>
          <tr>
            <th>入口</th>
            <th>包含内容</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><code>&#64;tdesign-ng/styles/index.less</code></td>
            <td>设计令牌 + 全局工具类 + reset + 73 个组件样式，一行可用（推荐）</td>
          </tr>
          <tr>
            <td><code>&#64;tdesign-ng/styles/theme.less</code></td>
            <td>只有设计令牌：明/暗色 <code>--td-*</code>、字体、圆角、尺寸；不含 reset 和组件样式</td>
          </tr>
          <tr>
            <td><code>&#64;tdesign-ng/styles/components/index.less</code></td>
            <td>只有 73 个组件样式；令牌、reset、全局工具类需要你自己引入</td>
          </tr>
          <tr>
            <td><code>&#64;tdesign-ng/styles/reset.less</code></td>
            <td>tdesign-common 的 reset（normalize 风格）；按项目需要自行引入</td>
          </tr>
          <tr>
            <td><code>&#64;tdesign-ng/styles/global.less</code></td>
            <td>设计令牌 + 全局工具类；不含 reset 和组件样式</td>
          </tr>
          <tr>
            <td><code>&#64;tdesign-ng/styles/dist/*.css</code></td>
            <td>预编译的 index / theme / reset / global / components（均有 .min.css），不想用 less 时使用</td>
          </tr>
        </tbody>
      </table>

      <p>
        按需引入时，先引令牌和全局基础，再引具体组件，最后接 bridge。例如只使用 Button：
      </p>
      <pre><code>{{ lessOnDemand }}</code></pre>

      <h2 class="docs-section__title" id="css-vars">覆盖 CSS 变量（推荐）</h2>
      <p>
        最直接的方式是在 <code>:root</code> 或某个容器上覆盖 <code>--td-*</code> 变量。变量会在运行时继承，
        既能全局生效，也能像下面两个 demo 一样只作用于一个区域；使用预编译 <code>dist/*.css</code> 时同样有效。
      </p>
      <pre><code>{{ cssVars }}</code></pre>
      <p>
        品牌色通常需要同时覆盖 hover / active / focus / light 等派生值，否则交互态仍会回到默认蓝色。
        如果要在深色模式也使用同一套品牌色，请分别在
        <code>:root, :root[theme-mode='light']</code> 与 <code>:root[theme-mode='dark']</code> 下覆盖，
        因为 vendor 的深色选择器优先级更高。
      </p>

      <docs-demo
        id="theme-brand"
        title="覆盖品牌色"
        description="只在这个 demo 容器上覆盖 --td-brand-color 及其派生变量，没有修改任何 .t-button 样式。"
      >
        <demo-theme-brand />
      </docs-demo>

      <docs-demo
        id="theme-font"
        title="覆盖字体大小"
        description="覆盖 --td-font-body-medium 等字体令牌，按钮和输入框的字号随之变化。"
      >
        <demo-theme-font />
      </docs-demo>

      <h2 class="docs-section__title" id="less-vars">覆盖 Less 变量（构建期）</h2>
      <p>
        tdesign-common 的 <code>_variables.less</code> 还提供一组 Less 别名，例如
        <code>&#64;brand-color</code>、<code>&#64;brand-color-hover</code>、<code>&#64;font-body-medium</code>；
        它们默认指向 <code>var(--td-*)</code>。在用 less 自行编译时，可以在同一份 less 文件里重定义这些别名：
      </p>
      <pre><code>{{ lessVars }}</code></pre>
      <p>
        这种写法会在组件编译时把别名展开成固定值，适合“品牌色在构建期就确定”的场景；代价是这些位置之后不再跟随
        CSS 变量变化。因此优先推荐 CSS 变量；只有需要兼容既有 less 构建、或确实要烘焙固定值时再用 Less 变量。
        预编译的 <code>dist/*.css</code> 不接受 Less 覆盖。
      </p>

      <h2 class="docs-section__title" id="constraint">边界：视觉 100% 来自 tdesign-common</h2>
      <ul class="theme-constraint-list">
        <li>
          不要在业务里写 <code>.t-button</code>、<code>.t-input</code> 等内部类名的覆盖样式；这些类属于上游，
          升级时会漂移。改主题只改 <code>--td-*</code> 令牌或上游 Less 别名。
        </li>
        <li>
          <code>&#64;tdesign-ng/components/bridge.less</code> 只做 Angular 宿主到上游类名的映射，不产生新的视觉规则；
          自定义主题不等于自定义组件 CSS。
        </li>
        <li>
          令牌的完整清单以 <code>packages/styles/vendor/tdesign-common/style/web/theme/</code> 为准：
          <code>_light.less</code> / <code>_dark.less</code> 是明暗色，另有 <code>_font.less</code>、
          <code>_radius.less</code>、<code>_size.less</code>。
        </li>
        <li>
          主题只改变设计令牌；若某个组件的布局或交互行为不符合预期，应在上游组件实现里解决，而不是在文档站写覆盖。
          更多暗色约定见 <a routerLink="/dark-mode">深色模式</a>。
        </li>
      </ul>

      <docs-page-nav current="/theme" />
    </article>
  `,
  styles: `
    h2 {
      margin-top: 40px;
    }

    p {
      margin: 16px 0;
      line-height: 1.8;
    }

    pre {
      overflow-x: auto;
      margin: 16px 0 24px;
      padding: 20px;
      border-radius: 6px;
      background: var(--td-bg-color-secondarycontainer);
      color: var(--td-text-color-primary);
      line-height: 1.7;
    }

    code {
      font-family: var(--td-font-family-mono, ui-monospace, monospace);
      font-size: 13px;
    }

    .theme-entry-table {
      width: 100%;
      margin: 16px 0 24px;
      border-collapse: collapse;
      font-size: 13px;
      line-height: 22px;
    }

    .theme-entry-table th,
    .theme-entry-table td {
      padding: 10px 12px;
      border: 1px solid var(--td-component-border);
      text-align: left;
      vertical-align: top;
    }

    .theme-entry-table th {
      background: var(--td-bg-color-secondarycontainer);
      color: var(--td-text-color-primary);
      font-weight: 500;
    }

    .theme-entry-table td {
      color: var(--td-text-color-secondary);
    }

    .theme-constraint-list {
      margin: 16px 0;
      padding-left: 20px;
      color: var(--td-text-color-secondary);
      line-height: 1.8;
    }

    .theme-constraint-list li + li {
      margin-top: 8px;
    }

    @media (max-width: 600px) {
      .theme-entry-table {
        table-layout: fixed;
      }

      .theme-entry-table code {
        word-break: break-all;
      }
    }
  `,
})
export class ThemeDocs {
  protected readonly lessSetup = `// styles.less
@import '@tdesign-ng/styles/index.less';
@import '@tdesign-ng/components/bridge.less';`;

  protected readonly lessOnDemand = `// 只使用 Button 时
@import '@tdesign-ng/styles/global.less';
@import '@tdesign-ng/styles/reset.less'; // 可选
@import '@tdesign-ng/styles/components/button.less';
@import '@tdesign-ng/components/bridge.less';`;

  protected readonly cssVars = `:root {
  --td-brand-color: #6f42c1;
  --td-brand-color-hover: #5a32a3;
  --td-brand-color-active: #4a2788;
  --td-brand-color-focus: #d9cdf5;
  --td-brand-color-light: #f3efff;
}`;

  protected readonly lessVars = `@import '@tdesign-ng/styles/index.less';
@brand-color: #6f42c1;
@brand-color-hover: #5a32a3;
@brand-color-active: #4a2788;`;
}
