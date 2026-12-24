import { Component, signal } from '@angular/core';
import { TTableModule, type TableColumn, type TableDragSortContext, type TableRow } from '@tdesign-ng/components';

@Component({
  selector: 'demo-table-drag-sort',
  imports: [TTableModule],
  template: `
    <t-table
      [data]="data()"
      [columns]="columns"
      rowKey="id"
      dragSort="row"
      [beforeDragSort]="beforeDragSort"
      (dragSort)="handleDragSort($event)"
    />
    <p class="demo-hint">
      行拖拽排序（dragSort="row"，原生 HTML5 拖拽）：拖住任意一行拖到另一行上松开即可换位，数据顺序随之变化。
      beforeDragSort 返回 false 会取消落位（示例禁止拖动「王五」）。当前顺序：{{ order() }}；最近操作：{{ action() }}。
    </p>
  `,
})
export class DemoTableDragSort {
  protected readonly data = signal<TableRow[]>([
    { id: 1, name: '李四', role: '后端工程师', email: 'lisi@example.com' },
    { id: 2, name: '张三', role: '前端工程师', email: 'zhangsan@example.com' },
    { id: 3, name: '赵六', role: '设计师', email: 'zhaoliu@example.com' },
    { id: 4, name: '王五', role: '产品经理', email: 'wangwu@example.com' },
  ]);

  protected readonly order = signal('1、2、3、4');

  protected readonly action = signal('（暂无）');

  protected readonly columns: TableColumn[] = [
    { colKey: 'id', title: '序号', width: 90 },
    { colKey: 'name', title: '姓名', width: 160 },
    { colKey: 'role', title: '角色' },
    { colKey: 'email', title: '邮箱' },
  ];

  protected readonly beforeDragSort = (context: TableDragSortContext): boolean => {
    if (context.sort === 'row' && context.current['name'] === '王五') {
      this.action.set('已取消：不允许拖动「王五」');
      return false;
    }
    return true;
  };

  protected handleDragSort(event: TableDragSortContext): void {
    if (event.sort !== 'row') return;
    this.data.set(event.newData);
    this.order.set(event.newData.map((row) => row['id']).join('、'));
    this.action.set(
      `把「${event.current['name']}」从第 ${event.currentIndex + 1} 行移到第 ${event.targetIndex + 1} 行「${event.target['name']}」的位置`,
    );
  }
}
