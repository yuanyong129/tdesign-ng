import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DemoBlock } from '../demo-block';
import { PageNav } from '../page-nav';
import { DemoDarkMode } from './demos/dark-mode-demo';

/**
 * 深色模式：vendor 的暗色令牌只挂在根节点，本页按实际选择器与文档站实现说明。
 */
@Component({
  selector: 'dark-mode-docs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DemoBlock, PageNav, DemoDarkMode],
  template: `
    <article class="docs-page">
      <h1 class="docs-page__title">深色模式</h1>
      <p class="docs-page__lead">
        深色模式复用 tdesign-common 的暗色设计令牌：在根节点设置
        <code>theme-mode="dark"</code> 后，组件读取到的 <code>--td-*</code> 变量切换为暗色值。
      </p>

      <h2 class="docs-section__title" id="usage">如何启用</h2>
      <p>
        应用里只需在 <code>&lt;html&gt;</code>（即 <code>document.documentElement</code>）上切换属性；
        深色时同时同步 <code>.dark</code> 类（vendor 同时提供两种选择器，文档站也保持两者一致）：
      </p>
      <pre><code>{{ toggleCode }}</code></pre>
      <p>
        如需在首次渲染前就避免浅色闪烁，可把同样的设置放到 <code>index.html</code> 的
        <code>&lt;head&gt;</code> 内联脚本里，并先读取持久化值或 <code>prefers-color-scheme</code>：
      </p>
      <pre><code>{{ initialCode }}</code></pre>

      <h2 class="docs-section__title" id="scope">作用范围：只认根节点</h2>
      <p>
        vendor 的令牌选择器是 <code>:root, :root[theme-mode='light']</code> 与
        <code>:root.dark, :root[theme-mode='dark']</code>。因此：
      </p>
      <ul class="dark-notes">
        <li>
          <strong>正确：</strong>在 <code>&lt;html&gt;</code> 上设置 <code>theme-mode</code> / <code>dark</code>；
          整棵组件树都会继承暗色令牌。
        </li>
        <li>
          <strong>无效：</strong>把 <code>theme-mode="dark"</code> 加在 <code>&lt;div&gt;</code> 或某个 demo 容器上；
          当前 vendor 没有容器级的 <code>[theme-mode='dark']</code> 选择器，局部容器不会切换 TDesign 令牌。
        </li>
        <li>
          如果只需要局部暗色预览，需要自行准备一份 scoped 的令牌副本；这超出了本库的默认能力，也不属于
          “样式 100% 来自 tdesign-common”。
        </li>
      </ul>
      <p>
        覆盖范围：<code>_light.less</code> 与 <code>_dark.less</code> 目前各定义 133 个同名
        <code>--td-*</code> 变量（品牌、功能色、文字/背景、边框、阴影等），暗色文件对浅色文件没有缺失项；
        另外 <code>_font.less</code>、<code>_radius.less</code>、<code>_size.less</code> 的尺寸令牌在两种模式下共用。
        个别组件若仍出现不随主题变化的局部颜色，应视为上游组件 less 的硬编码问题，按组件线处理，而不是在 docs 层覆盖类名。
      </p>

      <h2 class="docs-section__title" id="docs-switch">和文档站主题开关的区别</h2>
      <p>
        文档站右上角的主题开关只是文档站外壳自己的状态：它根据
        <code>tdesign-docs-theme</code> 和系统 <code>prefers-color-scheme</code> 决定明暗，写入
        <code>localStorage</code>，并在渲染前就把根节点的 <code>theme-mode</code> / <code>dark</code> 设好。
        它不会为业务应用提供主题 Provider，也不会持久化到业务应用；业务应用需要按上面的方式自己维护根节点状态。
      </p>
      <p>
        相比之下，下面的 demo 演示的是业务侧最原始的切换方式：直接改根节点，不写
        <code>localStorage</code>，也不修改文档站开关的状态。因此它会连同文档站导航、页脚一起变暗，离开页面时会恢复演示前的根节点状态。
      </p>

      <docs-demo
        id="dark-mode-demo"
        title="切换根节点主题"
        description="按钮直接修改 document.documentElement 的 theme-mode / dark；这是全页生效的演示，不是局部容器预览。"
      >
        <demo-dark-mode />
      </docs-demo>

      <h2 class="docs-section__title" id="in-practice">建议接入方式</h2>
      <ul class="dark-notes">
        <li>在应用状态中维护当前主题（例如 Angular signal），切换时同步根节点属性和 <code>localStorage</code>。</li>
        <li>在 <code>index.html</code> 的首屏脚本里读取同一份缓存并先套用，避免路由渲染时闪白。</li>
        <li>
          如果品牌色需要在暗色下保持同一个色相，分别覆盖
          <code>:root, :root[theme-mode='light']</code> 与
          <code>:root[theme-mode='dark']</code> 下的品牌变量；不要只覆盖根节点的浅色规则。
        </li>
        <li>更多 token 覆盖与样式入口差异见 <a routerLink="/theme">自定义主题</a>。</li>
      </ul>

      <docs-page-nav current="/dark-mode" />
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

    .dark-notes {
      margin: 16px 0;
      padding-left: 20px;
      color: var(--td-text-color-secondary);
      line-height: 1.8;
    }

    .dark-notes li + li {
      margin-top: 8px;
    }

    .dark-notes strong {
      color: var(--td-text-color-primary);
    }
  `,
})
export class DarkModeDocs {
  protected readonly toggleCode = `document.documentElement.setAttribute('theme-mode', dark ? 'dark' : 'light');
document.documentElement.classList.toggle('dark', dark);`;

  protected readonly initialCode = `<script>
  // 首屏渲染前套用；实际应用可先读 localStorage 或 prefers-color-scheme
  document.documentElement.setAttribute('theme-mode', 'dark');
  document.documentElement.classList.add('dark');
</script>`;
}
