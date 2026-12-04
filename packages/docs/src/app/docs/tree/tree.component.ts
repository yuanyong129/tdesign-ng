import { Component } from '@angular/core';
import { ApiTable } from '../../api/api-table.component';
import { DemoBlock } from '../demo-block';
import type { DemoConfigSchema } from '../demo-config';
import { PageNav } from '../page-nav';
import { DemoTreeBase } from './demos/tree-base';
import { DemoTreeCheckable } from './demos/tree-checkable';
import { DemoTreeConfig } from './demos/tree-config';
import { DemoTreeDrag } from './demos/tree-drag';
import { DemoTreeFilter } from './demos/tree-filter';
import { DemoTreeLazy } from './demos/tree-lazy';
import { DemoTreeOperations } from './demos/tree-operations';
import { DemoTreeVirtual } from './demos/tree-virtual';

@Component({
  selector: 'tree-docs',
  imports: [
    ApiTable,
    DemoBlock,
    PageNav,
    DemoTreeConfig,
    DemoTreeBase,
    DemoTreeCheckable,
    DemoTreeLazy,
    DemoTreeFilter,
    DemoTreeDrag,
    DemoTreeOperations,
    DemoTreeVirtual,
  ],
  template: `
    <article class="docs-page">
      <h1 class="docs-page__title">树形控件 Tree</h1>
      <p class="docs-page__lead">
        树形控件用层级结构展示数据，支持展开收起、勾选联动、激活行与懒加载，可通过模板自定义节点文案与展开图标；
        还支持 filter 过滤（命中/路径用真实 vendor 类高亮）、原生拖拽排序（before / inside / after 三种落点）、
        节点操作区模板，以及 virtual / lazy 两种大数据量滚动。
      </p>

      <docs-demo id="tree-config" [config]="treeConfig">
        <demo-tree-config />
      </docs-demo>

      <docs-demo
        id="tree-base"
        title="基础用法"
        description="data 提供树形数据，defaultExpanded 指定默认展开的节点；activable 开启激活态，hover 与 line 分别控制悬停高亮和连接线。"
      >
        <demo-tree-base />
      </docs-demo>

      <docs-demo
        id="tree-checkable"
        title="可勾选与父子联动"
        description="checkable 显示复选框，默认父子联动，父节点全选或半选由子节点推导；valueMode 为 parentFirst 时父级全选的回传父级值，否则只回传叶子值。"
      >
        <demo-tree-checkable />
      </docs-demo>

      <docs-demo
        id="tree-lazy"
        title="懒加载"
        description="节点的 children 为 true 时表示子节点待加载，展开该节点会调用 load 回调，回调返回（或 resolve）子节点数组后自动渲染。"
      >
        <demo-tree-lazy />
      </docs-demo>

      <docs-demo
        id="tree-filter"
        title="过滤"
        description="filter 收到 TreeNodeModel，命中节点加 t-tree__item--matched、命中路径加 t-tree__item--locked；allowFoldNodeOnFilter 控制是否自动展开命中路径。"
      >
        <demo-tree-filter />
      </docs-demo>

      <docs-demo
        id="tree-drag"
        title="拖拽排序"
        description="draggable 开启原生拖拽，allowDrop 校验落点，drop 上下文提供 dragNode / dropNode / dropPosition（-1 之前、0 内部、1 之后）。"
      >
        <demo-tree-drag />
      </docs-demo>

      <docs-demo
        id="tree-operations"
        title="节点操作区"
        description="tTreeOperations 模板渲染在 .t-tree__operations 中，点击不会触发节点激活或展开；是否显示由模板决定。"
      >
        <demo-tree-operations />
      </docs-demo>

      <docs-demo
        id="tree-virtual"
        title="大数据量滚动"
        description="scroll.type 为 virtual 时按固定行高窗口化渲染（需要 height / maxHeight），lazy 则按滚动逐段追加渲染。"
      >
        <demo-tree-virtual />
      </docs-demo>

      <h2 class="docs-section__title" id="tree-api">API</h2>
      <div class="api-table__scroll">
        <api-table component="TTree" />
      </div>

      <docs-page-nav current="/tree" />
    </article>
  `,
})
export class TreeDocs {
  protected readonly treeConfig: DemoConfigSchema = {
    controls: [
      { key: 'checkable', label: 'checkable', type: 'switch' },
      { key: 'checkStrictly', label: 'checkStrictly', type: 'switch' },
      { key: 'hover', label: 'hover', type: 'switch' },
      { key: 'line', label: 'line', type: 'switch' },
      { key: 'expandAll', label: 'expandAll', type: 'switch' },
    ],
  };
}
