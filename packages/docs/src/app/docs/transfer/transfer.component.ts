import { Component } from '@angular/core';
import { ApiTable } from '../../api/api-table.component';
import { DemoBlock } from '../demo-block';
import { PageNav } from '../page-nav';
import { DemoTransferBase } from './demos/transfer-base';
import { DemoTransferDisabled } from './demos/transfer-disabled';
import { DemoTransferDraggable } from './demos/transfer-draggable';
import { DemoTransferPaginationKeys } from './demos/transfer-pagination-keys';
import { DemoTransferSearch } from './demos/transfer-search';
import { DemoTransferTree } from './demos/transfer-tree';

@Component({
  selector: 'transfer-docs',
  imports: [
    ApiTable,
    DemoBlock,
    PageNav,
    DemoTransferBase,
    DemoTransferSearch,
    DemoTransferDisabled,
    DemoTransferPaginationKeys,
    DemoTransferTree,
    DemoTransferDraggable,
  ],
  template: `
    <article class="docs-page">
      <h1 class="docs-page__title">穿梭框 Transfer</h1>
      <p class="docs-page__lead">
        双栏列表之间移动数据，支持搜索过滤、全选、自定义标题与底部内容、单向移动与禁用状态；
        还支持列表内分页（复用 TPagination）、自定义字段名（keys）、树形穿梭（嵌套数据 + 父子勾选联动）
        与目标列表拖拽排序。
      </p>

      <docs-demo
        id="transfer-base"
        title="基础用法"
        description="data 提供数据，targetValue 控制右侧列表的值，选中后点击中间按钮即可移动。"
      >
        <demo-transfer-base />
      </docs-demo>

      <docs-demo
        id="transfer-search"
        title="搜索"
        description="search 开启两侧搜索框，searchPlaceholder 设置占位文案，search 事件返回输入内容与来源。"
      >
        <demo-transfer-search />
      </docs-demo>

      <docs-demo
        id="transfer-disabled"
        title="禁用状态"
        description="disabled 禁用整个穿梭框，数据项的 disabled 只禁用该项。"
      >
        <demo-transfer-disabled />
      </docs-demo>

      <docs-demo
        id="transfer-pagination-keys"
        title="分页与自定义字段"
        description="pagination 给两侧列表分别配置每页条数（复用 TPagination），keys 把 label / value / disabled 映射到业务字段。"
      >
        <demo-transfer-pagination-keys />
      </docs-demo>

      <docs-demo
        id="transfer-tree"
        title="树形穿梭"
        description="tree 打开树形模式：嵌套数据、展开/折叠、父子勾选联动，勾选与移动的都取叶子值；搜索保留命中节点与祖先。"
      >
        <demo-transfer-tree />
      </docs-demo>

      <docs-demo
        id="transfer-draggable"
        title="目标列表拖拽排序"
        description="targetDraggable 用原生拖拽重排右侧列表：落在目标行上/中/下分别插入到之前/原位置/之后，禁用项不可拖动。"
      >
        <demo-transfer-draggable />
      </docs-demo>

      <h2 class="docs-section__title" id="transfer-api">API</h2>
      <div class="api-table__scroll">
        <api-table component="TTransfer" />
      </div>

      <docs-page-nav current="/transfer" />
    </article>
  `,
})
export class TransferDocs {}
