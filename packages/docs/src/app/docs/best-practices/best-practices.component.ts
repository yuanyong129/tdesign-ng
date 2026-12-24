import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageNav } from '../page-nav';

/**
 * 最佳实践：只汇总仓库已经确认的接入事实，不重复组件 API 与主题页的长表。
 */
@Component({
  selector: 'best-practices-docs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, PageNav],
  template: `
    <article class="docs-page">
      <h1 class="docs-page__title">最佳实践</h1>
      <p class="docs-page__lead">
        按推荐顺序接入样式、图标、语言包与表单校验，并了解主题和 SSR 的当前边界。
        组件 API 以各组件页为准；本文只补充容易踩坑的全局约定。
      </p>

      <h2 class="docs-section__title" id="styles">样式接入：两行必须同时引</h2>
      <p>
        全局 less 里先引入完整样式入口，再引入组件包的 bridge。两行缺一不可：前者提供 tdesign-common 的
        设计令牌、reset 和组件样式，后者把 Angular 宿主元素接到上游 <code>.t-*</code> 类；少一行会出现“有 DOM 没样式”。
      </p>
      <pre><code>{{ styles }}</code></pre>
      <p>
        按需引入时，<code>theme.less</code> 只有令牌，<code>global.less</code> 是令牌 + 全局工具类，
        <code>components/*.less</code> 只有组件样式，<code>reset.less</code> 可选；无论怎么拆，bridge 都要放在最后。
        不想用 less 时可用 <code>dist/index.css</code> + <code>bridge.css</code>。各入口的完整差异见
        <a routerLink="/theme">自定义主题</a>。
      </p>

      <h2 class="docs-section__title" id="icons">图标：精选 71 个 vs 全量 2358 个</h2>
      <p>
        主入口 <code>&#64;tdesign-ng/icons</code> 自带 71 个精选图标（<code>TD_ICON_NAMES</code>），
        直接使用 <code>&lt;t-icon name="add" /&gt;</code> 即可。需要上游全部 2358 个图标时，才导入次级入口
        <code>&#64;tdesign-ng/icons/full</code>，并在 <code>main.ts</code> 或 <code>app.config.ts</code>
        尽早调用一次注册；注册是幂等的：
      </p>
      <pre><code>{{ icons }}</code></pre>
      <p>
        全量图标生成物约 1.42 MB 源码（TS），构建后的包体小于源码；只在确实需要全量图标时引入，避免把整个注册表打进主包。
        图标名称与上游一致，可通过 <code>TD_ICON_NAMES</code> / <code>TD_ICON_NAMES_FULL</code> 查询。
        完整的画廊、搜索与复制示例见 <a routerLink="/icon">图标 Icon</a>。
      </p>

      <h2 class="docs-section__title" id="theme">主题与深色：先读约定再覆盖</h2>
      <p>
        改主题优先覆盖 <code>--td-*</code> CSS 变量（运行时、可局部、兼容预编译 CSS），Less 变量是构建期别名，
        取舍见 <a routerLink="/theme">自定义主题</a>；深色模式只在根节点设置
        <code>theme-mode="dark"</code> / <code>.dark</code>，当前 vendor 不支持任意容器局部切换，详见
        <a routerLink="/dark-mode">深色模式</a>。
      </p>

      <h2 class="docs-section__title" id="locale">语言包：ConfigProvider 与 TConfigService</h2>
      <p>
        <code>&#64;tdesign-ng/components</code> 从包入口导出 8 种内置语言包：
        <code>zhCN</code>、<code>zhTW</code>、<code>enUS</code>、<code>koKR</code>、<code>jaJP</code>、
        <code>ruRU</code>、<code>itIT</code>、<code>arKW</code>，默认 <code>zhCN</code>。
        在业务模板根节点包一层 <code>t-config-provider</code>，用 <code>globalConfig</code> 设置语言包：
      </p>
      <pre><code>{{ localeProvider }}</code></pre>
      <p>
        也可以用 <code>TConfigService</code> 在应用级命令式设置（根服务默认合并简体中文）；嵌套 Provider
        会继承父级并按字段覆盖。优先级固定为：组件显式输入（例如表格的 <code>locale</code>、
        输入框的 <code>placeholder</code>）&gt; ConfigProvider / TConfigService 的 <code>globalConfig</code>
        &gt; 语言包默认值。完整语言表与配置示例见 <a routerLink="/config-provider">全局特性配置</a>。
      </p>
      <pre><code>{{ localeService }}</code></pre>

      <h2 class="docs-section__title" id="form">表单：rules 与 (validate)</h2>
      <p>
        用 <code>Form.rules</code> 按字段名配置 TDesign 规则（必填、类型、长度、正则、自定义 <code>validator</code> 等），
        用 <code>(validate)</code> 接收校验结果；单个 <code>form-item</code> 的 <code>rules</code> 会覆盖表单级同名规则。
        TDesign 的控件实现 ControlValueAccessor，因此同一个 Form 里可以混用模板表单 <code>ngModel</code> 与
        响应式表单 <code>formControl</code>，校验引擎不变。
      </p>
      <pre><code>{{ form }}</code></pre>
      <p>
        完整示例、异步校验与重置/提交行为见 <a routerLink="/form">表单 Form</a>。
      </p>

      <h2 class="docs-section__title" id="ssr">SSR 注意：目前只确认了图标守卫</h2>
      <p>
        现在可以确认 <code>TIcon</code> 在创建 SVG 时做了环境守卫：
        <code>typeof document === 'undefined' || typeof DOMParser === 'undefined'</code> 时直接返回空，
        图标注册表模块顶层也不访问 <code>document</code>，因此纯 Node 环境导入不会因图标而崩溃。
        但这一守卫只说明缺少 DOM / DOMParser 时不会抛错；在 SSR 的 DOM 仿真环境中是否能产出 SVG、水合是否正确，
        尚未验收，不能据此宣称图标页已经支持 SSR。
      </p>
      <pre><code>{{ ssr }}</code></pre>
      <p>
        这不等于整库已支持 SSR：弹层、测量和服务式 API 仍有直接访问 <code>document</code> / <code>window</code>
        的路径，完整 SSR / 水合仍在后续质量任务中。不要把“图标有守卫”当作开启 SSR 的依据；本页所在版本也未宣称 SSR 验收通过。
      </p>

      <docs-page-nav current="/best-practices" />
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
  `,
})
export class BestPracticesDocs {
  protected readonly styles = `// styles.less：两行必须同时引，缺一行就是裸 DOM
@import '@tdesign-ng/styles/index.less';
@import '@tdesign-ng/components/bridge.less';`;

  protected readonly icons = `// 只有确实需要上游全部 2358 个图标时才引这个次级入口
import { registerAllTDesignIcons } from '@tdesign-ng/icons/full';

registerAllTDesignIcons(); // main.ts / app.config.ts，越早越好`;

  protected readonly localeProvider = `import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TConfigProvider, enUS } from '@tdesign-ng/components';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, TConfigProvider],
  template: \`
    <t-config-provider [globalConfig]="locale">
      <router-outlet />
    </t-config-provider>
  \`,
})
export class AppComponent {
  protected readonly locale = enUS;
}`;

  protected readonly localeService = `import { inject } from '@angular/core';
import { TConfigService, enUS } from '@tdesign-ng/components';

export class AppComponent {
  private readonly config = inject(TConfigService);
  constructor() {
    this.config.setConfig(enUS);
  }
}`;

  protected readonly form = `protected readonly rules = {
  email: [{ required: true, message: '请输入邮箱', trigger: 'blur' }],
};

// 模板：模板表单与响应式表单可混用
<t-form [rules]="rules" (validate)="onValidate($event)">
  <t-form-item name="email" label="邮箱">
    <t-input name="email" [(ngModel)]="model.email" />
  </t-form-item>
</t-form>`;

  protected readonly ssr = `// packages/icons/src/icon.component.ts
if (typeof document === 'undefined' || typeof DOMParser === 'undefined') return null;`;
}
