import { Component, signal } from '@angular/core';
import {
  TTableModule,
  type TableColumn,
  type TableRow,
  type TableTreeConfig,
  type TableTreeExpandChangeEvent,
} from '@tdesign-ng/components';

@Component({
  selector: 'demo-table-tree',
  imports: [TTableModule],
  template: `
    <t-table
      [data]="data"
      [columns]="columns"
      rowKey="id"
      [tree]="treeConfig"
      [defaultExpandedTreeNodes]="defaultExpanded"
      (treeExpandChange)="handleExpand($event)"
    />
    <p class="demo-hint">
      三层数据按 children 扁平化：默认展开「项目文档」，点击方块图标或行本身（expandTreeNodeOnClick）都能展开 / 收起；
      缩进每层 24px，叶子节点没有图标。最近一次操作：{{ lastAction() }}。
    </p>
  `,
})
export class DemoTableTree {
  protected readonly lastAction = signal('（暂无）');
  protected readonly treeConfig: TableTreeConfig = { expandTreeNodeOnClick: true };
  protected readonly defaultExpanded = ['1'];

  protected readonly columns: TableColumn[] = [
    { colKey: 'name', title: '名称', width: 260 },
    { colKey: 'owner', title: '负责人', width: 160 },
    { colKey: 'size', title: '大小', width: 120 },
  ];

  protected readonly data: TableRow[] = [
    {
      id: '1',
      name: '项目文档',
      owner: '李四',
      size: '-',
      children: [
        { id: '1-1', name: '设计稿', owner: '张三', size: '2.4 MB' },
        { id: '1-2', name: '接口说明', owner: '王五', size: '120 KB' },
      ],
    },
    {
      id: '2',
      name: '发布包',
      owner: '赵六',
      size: '18 MB',
      children: [
        {
          id: '2-1',
          name: 'v1.0.0',
          owner: '赵六',
          size: '8 MB',
          children: [{ id: '2-1-1', name: 'changelog', owner: '赵六', size: '12 KB' }],
        },
      ],
    },
    { id: '3', name: '图标资源', owner: '孙七', size: '4 MB' },
  ];

  protected handleExpand(event: TableTreeExpandChangeEvent): void {
    const action = event.rowState.expanded ? 'expand' : 'fold';
    this.lastAction.set(`${event.row['name']}（${action}，来源 ${event.trigger ?? '-'}）`);
  }
}
