import { Component } from '@angular/core';
import { ApiTable } from '../../api/api-table.component';
import { DemoBlock } from '../demo-block';
import { PageNav } from '../page-nav';
import { DemoSplitBase } from './demos/split-base';
import { DemoSplitDraggerIcon } from './demos/split-dragger-icon';
import { DemoSplitEvents } from './demos/split-events';
import { DemoSplitLazy } from './demos/split-lazy';
import { DemoSplitMulti } from './demos/split-multi';
import { DemoSplitSize } from './demos/split-size';
import { DemoSplitVertical } from './demos/split-vertical';

@Component({
  selector: 'split-docs',
  imports: [
    ApiTable,
    DemoBlock,
    PageNav,
    DemoSplitBase,
    DemoSplitVertical,
    DemoSplitSize,
    DemoSplitMulti,
    DemoSplitLazy,
    DemoSplitDraggerIcon,
    DemoSplitEvents,
  ],
  template: `
    <article class="docs-page">
      <h1 class="docs-page__title">分割面板 Split</h1>
      <p class="docs-page__lead">
        分割面板用于把容器拆成可拖拽调整大小的多个面板。官方在 tdesign-vue-next 1.21.0 新增 Split，本仓库基线为 1.21.1；
        支持水平/垂直方向、defaultSize 与 min/max、lazy 延迟更新、自定义拖拽条图标以及 getSizes/reset/setSizes 实例方法。
      </p>

      <docs-demo
        id="split-base"
        title="基础用法"
        description="t-split 内放两个 t-split-panel，默认水平等分，拖拽中间分隔条即可调整。"
      >
        <demo-split-base />
      </docs-demo>

      <docs-demo
        id="split-vertical"
        title="垂直方向"
        description="direction 设为 vertical 后上下排列，分隔条与方向键也随方向切换。"
      >
        <demo-split-vertical />
      </docs-demo>

      <docs-demo
        id="split-size"
        title="面板尺寸与 min/max"
        description="defaultSize / min / max 支持 px 与百分比；panelSize 提供全局范围，面板级别配置优先。"
      >
        <demo-split-size />
      </docs-demo>

      <docs-demo
        id="split-multi"
        title="多面板"
        description="三个及以上面板会生成多个分隔条；面板 resizable=false 时相邻分隔条不可拖拽。"
      >
        <demo-split-multi />
      </docs-demo>

      <docs-demo
        id="split-lazy"
        title="延迟更新（lazy）"
        description="lazy 开启后拖拽中只移动拖拽条，松开鼠标才一次性更新面板尺寸，并触发 resizeEnd。"
      >
        <demo-split-lazy />
      </docs-demo>

      <docs-demo
        id="split-dragger-icon"
        title="自定义拖拽条图标"
        description="draggerIcon 支持字符串或模板，未传时显示内置圆点标识。"
      >
        <demo-split-dragger-icon />
      </docs-demo>

      <docs-demo
        id="split-events"
        title="事件与实例方法"
        description="resizeStart / resize / resizeEnd 都携带 sizes: number[]；模板引用可调用 getSizes() / reset() / setSizes()。"
      >
        <demo-split-events />
      </docs-demo>

      <h2 class="docs-section__title" id="split-api">API</h2>
      <div class="api-table__scroll">
        <api-table component="TSplit" />
        <api-table component="TSplitPanel" />
      </div>

      <docs-page-nav current="/split" />
    </article>
  `,
})
export class SplitDocs {}
