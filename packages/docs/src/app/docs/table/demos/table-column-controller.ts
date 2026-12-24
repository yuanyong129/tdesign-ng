import { Component, signal } from '@angular/core';
import {
  TTableModule,
  type TableColumn,
  type TableColumnChangeEvent,
  type TableColumnController,
  type TableRow,
} from '@tdesign-ng/components';

@Component({
  selector: 'demo-table-column-controller',
  imports: [TTableModule],
  template: `
    <t-table
      [data]="data"
      [columns]="columns"
      rowKey="id"
      [columnController]="columnController"
      (columnChange)="handleColumnChange($event)"
      (displayColumnsChange)="handleDisplayColumnsChange($event)"
    />
    <p class="demo-hint">
      点右上角「列配置」打开弹层：勾选 / 取消列只改弹层里的草稿（每次变化触发 (columnChange)），点「确认」才写入显示列并触发
      (displayColumnsChange)；「取消」、右上角关闭、点遮罩或按 Esc 都会丢弃草稿。弹层内列变更 {{ columnChanges() }} 次{{
        lastColumnChange() ? '（最近：' + lastColumnChange() + '）' : ''
      }}；已确认的显示列：{{ lastDisplayColumns().length ? lastDisplayColumns().join('、') : '（尚未确认，显示全部列）' }}。
      未传 displayColumns 时由组件内部维护显示列；需要受控可传 [displayColumns] 并监听 (displayColumnsChange)。
    </p>
  `,
})
export class DemoTableColumnController {
  protected readonly columnController: TableColumnController = { placement: 'top-right' };

  protected readonly columnChanges = signal(0);

  protected readonly lastColumnChange = signal('');

  protected readonly lastDisplayColumns = signal<string[]>([]);

  protected readonly columns: TableColumn[] = [
    { colKey: 'name', title: '姓名', width: 140 },
    { colKey: 'role', title: '角色', width: 160 },
    { colKey: 'department', title: '部门', width: 160 },
    { colKey: 'status', title: '状态', width: 120 },
    { colKey: 'email', title: '邮箱' },
  ];

  protected readonly data: TableRow[] = [
    { id: 1, name: '李四', role: '后端工程师', department: '研发部', status: '在职', email: 'lisi@example.com' },
    { id: 2, name: '张三', role: '前端工程师', department: '研发部', status: '在职', email: 'zhangsan@example.com' },
    { id: 3, name: '赵六', role: '设计师', department: '设计部', status: '离职', email: 'zhaoliu@example.com' },
    { id: 4, name: '王五', role: '前端工程师', department: '设计部', status: '在职', email: 'wangwu@example.com' },
  ];

  protected handleColumnChange(event: TableColumnChangeEvent): void {
    this.columnChanges.update((count) => count + 1);
    const title = event.currentColumn?.title ?? '全选';
    this.lastColumnChange.set(`${title} ${event.type === 'check' ? '勾选' : '取消勾选'}`);
  }

  protected handleDisplayColumnsChange(keys: string[]): void {
    this.lastDisplayColumns.set(keys);
  }
}
