import { Component, computed, signal } from '@angular/core';
import {
  TTableModule,
  type TableColumn,
  type TableFilterChangeEvent,
  type TableFilterValue,
  type TableRow,
} from '@tdesign-ng/components';

@Component({
  selector: 'demo-table-filter-row',
  imports: [TTableModule],
  template: `
    <t-table
      [data]="data()"
      [columns]="columns"
      rowKey="id"
      [filterValue]="filterValue()"
      (filterChange)="handleFilterChange($event)"
    />
    <p class="demo-hint">{{ hint() }}</p>
  `,
})
export class DemoTableFilterRow {
  protected readonly filterValue = signal<TableFilterValue>({});

  protected readonly columns: TableColumn[] = [
    { colKey: 'name', title: '姓名', width: 140 },
    {
      colKey: 'department',
      title: '部门',
      width: 160,
      filter: {
        type: 'single',
        // 结果行里该条件的展示名优先用 filter.label，缺省用列标题
        label: '所属部门',
        list: [
          { label: '研发部', value: '研发部' },
          { label: '设计部', value: '设计部' },
        ],
      },
    },
    {
      colKey: 'status',
      title: '状态',
      width: 160,
      filter: {
        type: 'multiple',
        list: [
          { label: '在职', value: '在职' },
          { label: '离职', value: '离职' },
        ],
      },
    },
    {
      colKey: 'email',
      title: '邮箱',
      filter: { type: 'input' },
    },
  ];

  private readonly allRows: TableRow[] = [
    { id: 1, name: '李四', department: '研发部', status: '在职', email: 'lisi@example.com' },
    { id: 2, name: '张三', department: '研发部', status: '在职', email: 'zhangsan@example.com' },
    { id: 3, name: '赵六', department: '设计部', status: '离职', email: 'zhaoliu@example.com' },
    { id: 4, name: '王五', department: '设计部', status: '在职', email: 'wangwu@example.com' },
    { id: 5, name: '孙七', department: '研发部', status: '离职', email: 'sunqi@example.com' },
  ];

  protected readonly data = computed(() => this.allRows.filter((row) => this.matches(row)));

  protected readonly hint = computed(() => {
    const active = Object.keys(this.filterValue()).filter((key) => {
      const value = this.filterValue()[key];
      return Array.isArray(value) ? value.length > 0 : !['', undefined, null, 'null'].includes(String(value));
    });
    return active.length
      ? `生效条件 ${active.length} 个：筛选仍在表头弹层里操作，表体第一行是筛选结果行，点「清空筛选」一次性重置（trigger: 'clear'）。`
      : '点表头漏斗在弹层里筛选；有生效条件后表体第一行会出现筛选结果行（默认内容 + 清空按钮）。t-table 的 filterRow 可替换或隐藏这一行。';
  });

  protected handleFilterChange(event: TableFilterChangeEvent): void {
    this.filterValue.set(event.filterValue);
  }

  private matches(row: TableRow): boolean {
    const filterValue = this.filterValue();

    const department = filterValue['department'];
    if (typeof department === 'string' && department && row['department'] !== department) return false;

    const status = filterValue['status'];
    if (Array.isArray(status) && status.length && !status.includes(row['status'])) return false;

    const email = filterValue['email'];
    if (typeof email === 'string' && email.trim()) {
      if (!String(row['email']).toLowerCase().includes(email.trim().toLowerCase())) return false;
    }

    return true;
  }
}
