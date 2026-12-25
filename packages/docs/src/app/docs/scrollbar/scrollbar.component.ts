import { Component } from '@angular/core';
import { ApiTable } from '../../api/api-table.component';
import { DemoBlock } from '../demo-block';
import { PageNav } from '../page-nav';
import { DemoScrollbarAutoExpand } from './demos/scrollbar-auto-expand';
import { DemoScrollbarBasic } from './demos/scrollbar-basic';
import { DemoScrollbarContainer } from './demos/scrollbar-container';
import { DemoScrollbarDisabled } from './demos/scrollbar-disabled';
import { DemoScrollbarMethods } from './demos/scrollbar-methods';
import { DemoScrollbarScroll } from './demos/scrollbar-scroll';
import { DemoScrollbarStep } from './demos/scrollbar-step';
import { DemoScrollbarVisibility } from './demos/scrollbar-visibility';

@Component({
  selector: 'scrollbar-docs',
  imports: [
    ApiTable,
    DemoBlock,
    PageNav,
    DemoScrollbarBasic,
    DemoScrollbarVisibility,
    DemoScrollbarAutoExpand,
    DemoScrollbarStep,
    DemoScrollbarDisabled,
    DemoScrollbarContainer,
    DemoScrollbarMethods,
    DemoScrollbarScroll,
  ],
  template: `
    <article class="docs-page">
      <h1 class="docs-page__title">滚动条 Scrollbar</h1>
      <p class="docs-page__lead">
        滚动条用于替代原生滚动条：包裹任意内容，隐藏浏览器滚动条，按内容尺寸绘制可拖拽的滑块与轨道。
        该组件为 TDesign 官方 1.21.0 新增（本仓库基线 1.21.1）：支持 visibility 三态、autoExpand 轨道加宽、
        step 滚轮与键盘步进、disabled、container 尺寸、实例方法 scrollTo / scrollToEdge / getValues 与 (scroll) 事件。
        结构与样式全部来自 vendor：.t-scrollbar &gt; .t-scrollbar__wrap &gt; .t-scrollbar__view &gt; 内容。
      </p>

      <docs-demo
        id="scrollbar-basic"
        title="基础滚动"
        description="container.height 固定高度，内容超出后出现滑块；默认 visibility='hover'，悬停或拖拽时显示。"
      >
        <demo-scrollbar-basic />
      </docs-demo>

      <docs-demo
        id="scrollbar-visibility"
        title="滑块可见性"
        description="visibility：always 常显、hover 悬停 / 拖拽时显示（默认）、hide 隐藏（不渲染滑块）。"
      >
        <demo-scrollbar-visibility />
      </docs-demo>

      <docs-demo
        id="scrollbar-auto-expand"
        title="轨道自动加宽"
        description="autoExpand（默认 true）：悬停轨道或拖拽时轨道从 8px 加宽到 12px；false 时宽度不变。"
      >
        <demo-scrollbar-auto-expand />
      </docs-demo>

      <docs-demo
        id="scrollbar-step"
        title="步进与键盘"
        description="step 同时作用于滚轮与方向键：传了对应轴数值才拦截（Ctrl + 滚轮不拦截）；wrap 的 tabindex 让方向键可用。"
      >
        <demo-scrollbar-step />
      </docs-demo>

      <docs-demo
        id="scrollbar-disabled"
        title="禁用"
        description="disabled 时根节点加 t-scrollbar--disabled（wrap overflow hidden），不渲染滑块、不响应任何滚动交互。"
      >
        <demo-scrollbar-disabled />
      </docs-demo>

      <docs-demo
        id="scrollbar-container"
        title="容器尺寸与 autoresize"
        description="container 支持 height / maxHeight / width / maxWidth（数字按 px）；只给 maxHeight 时 autoresize=true 的根高度取 auto，false 取 maxHeight；尺寸变化由 ResizeObserver 重算滑块。"
      >
        <demo-scrollbar-container />
      </docs-demo>

      <docs-demo
        id="scrollbar-methods"
        title="实例方法"
        description="模板引用可调用 scrollTo(x, y) / scrollTo({ top, left, behavior }) / scrollToEdge('left' | 'right' | 'top' | 'bottom') / getValues()（返回 8 个数值）。"
      >
        <demo-scrollbar-methods />
      </docs-demo>

      <docs-demo
        id="scrollbar-scroll"
        title="滚动事件"
        description="(scroll) 事件载荷与上游 onScroll 一致：{ scrollTop, scrollLeft }。"
      >
        <demo-scrollbar-scroll />
      </docs-demo>

      <h2 class="docs-section__title" id="scrollbar-api">API</h2>
      <div class="api-table__scroll">
        <api-table component="TScrollbar" />
      </div>

      <docs-page-nav current="/scrollbar" />
    </article>
  `,
})
export class ScrollbarDocs {}
