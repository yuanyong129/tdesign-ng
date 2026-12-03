import { Component, computed, signal } from '@angular/core';
import {
  TButton,
  TTableModule,
  type TableColumn,
  type TableFilterChangeEvent,
  type TableFilterValue,
  type TableRow,
} from '@tdesign-ng/components';

@Component({
  selector: 'demo-table-attach',
  imports: [TButton, TTableModule],
  template: `
    <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px">
      <t-button
        size="small"
        variant="outline"
        type="button"
        (click)="attach.set(attach() ? undefined : '#table-filter-attach')"
      >
        {{ attach() ? '恢复默认挂载' : '挂到下面容器' }}
      </t-button>
      <span class="demo-hint">当前挂载：{{ attach() || 'body（默认 CDK 容器）' }}</span>
    </div>

    <t-table
      [data]="data()"
      [columns]="columns"
      rowKey="id"
      [attach]="attach()"
      [filterValue]="filterValue()"
      (filterChange)="handleFilterChange($event)"
    />

    <div
      id="table-filter-attach"
      style="margin-top: 16px; padding: 12px; min-height: 96px; border: 1px dashed var(--td-component-border); border-radius: 6px; color: var(--td-text-color-placeholder)"
    >
      筛选弹层的挂载容器（attach = '#table-filter-attach'）
    </div>

    <p class="demo-hint">
      attach 只作用于表格里真实存在的筛选弹层，取值与 TPopup 完全一致：同一文档的元素、选择器或返回节点的函数；
      目标无效时回退到默认容器。切换挂载点后重新打开筛选弹层即可看到它渲染到下面的虚线区域里。
    </p>
  `,
})
export class DemoTableAttach {
  protected readonly attach = signal<string | undefined>(undefined);
  protected readonly filterValue = signal<TableFilterValue>({});

  protected readonly columns: TableColumn[] = [
    { colKey: 'name', title: '姓名', width: 140 },
    {
      colKey: 'status',
      title: '状态',
      width: 160,
      filter: {
        type: 'single',
        list: [
          { label: '在职', value: '在职' },
          { label: '离职', value: '离职' },
        ],
      },
    },
    {
      colKey: 'role',
      title: '角色',
      width: 180,
      filter: {
        type: 'multiple',
        showConfirmAndReset: true,
        list: [
          { label: '前端工程师', value: '前端工程师' },
          { label: '后端工程师', value: '后端工程师' },
        ],
      },
    },
  ];

  private readonly allRows: TableRow[] = [
    { id: 1, name: '李四', role: '后端工程师', status: '在职' },
    { id: 2, name: '张三', role: '前端工程师', status: '在职' },
    { id: 3, name: '赵六', role: '前端工程师', status: '离职' },
    { id: 4, name: '王五', role: '后端工程师', status: '在职' },
  ];

  protected readonly data = computed(() => this.allRows.filter((row) => this.matches(row)));

  protected handleFilterChange(event: TableFilterChangeEvent): void {
    this.filterValue.set(event.filterValue);
  }

  private matches(row: TableRow): boolean {
    const filterValue = this.filterValue();
    const status = filterValue['status'];
    if (typeof status === 'string' && status && row['status'] !== status) return false;
    const role = filterValue['role'];
    if (Array.isArray(role) && role.length && !role.includes(row['role'])) return false;
    return true;
  }
}
