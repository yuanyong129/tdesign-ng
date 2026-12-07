import { Component, signal } from '@angular/core';
import {
  TTableModule,
  type TableColumn,
  type TableRow,
  type TableSelectChangeEvent,
  type TableTreeConfig,
} from '@tdesign-ng/components';

@Component({
  selector: 'demo-table-tree-select',
  imports: [TTableModule],
  template: `
    <t-table
      [data]="data"
      [columns]="columns"
      rowKey="id"
      [tree]="treeConfig"
      [defaultExpandedTreeNodes]="defaultExpanded"
      [selectedRowKeys]="selected()"
      [reserveSelectedRowOnPaginate]="true"
      (selectChange)="handleSelect($event)"
    />
    <p class="demo-hint">
      父子关联（checkStrictly=false）：勾选父节点会级联勾选全部子孙，子节点全选后父节点变为选中、部分选中时是半选；
      已选 {{ selected().length }} 项：{{ selected().join('、') || '（空）' }}。
    </p>
  `,
})
export class DemoTableTreeSelect {
  protected readonly selected = signal<Array<string | number>>([]);
  protected readonly treeConfig: TableTreeConfig = { checkStrictly: false };
  protected readonly defaultExpanded = ['1'];

  protected readonly columns: TableColumn[] = [
    { colKey: 'row-select', type: 'multiple', width: 64 },
    { colKey: 'name', title: '名称', width: 240 },
    { colKey: 'owner', title: '负责人', width: 160 },
  ];

  protected readonly data: TableRow[] = [
    {
      id: '1',
      name: '项目文档',
      owner: '李四',
      children: [
        { id: '1-1', name: '设计稿', owner: '张三' },
        { id: '1-2', name: '接口说明', owner: '王五' },
      ],
    },
    {
      id: '2',
      name: '发布包',
      owner: '赵六',
      children: [
        { id: '2-1', name: 'v1.0.0', owner: '赵六' },
        { id: '2-2', name: 'v0.9.0', owner: '赵六' },
      ],
    },
    { id: '3', name: '图标资源', owner: '孙七' },
  ];

  protected handleSelect(event: TableSelectChangeEvent): void {
    this.selected.set(event.selectedRowKeys);
  }
}
