import { Component, computed, inject, signal } from '@angular/core';
import { TTableModule } from '@tdesign-ng/components';
import type { TableColumn, TableRow, TableSelectChangeEvent, TableSize } from '@tdesign-ng/components';
import { DemoConfigStore } from '../../demo-config';

/** Table 配置卡：size/stripe/bordered/hover/loading/行选择开关。 */
@Component({
  selector: 'demo-table-config',
  imports: [TTableModule],
  template: `
    <t-table
      [data]="data"
      [columns]="columns()"
      rowKey="id"
      [size]="size()"
      [stripe]="stripe()"
      [bordered]="bordered()"
      [hover]="hover()"
      [loading]="loading()"
      [selectedRowKeys]="selectedRowKeys()"
      (selectChange)="onSelectChange($event)"
    />
  `,
})
export class DemoTableConfig {
  private readonly store = inject(DemoConfigStore);
  private readonly config = computed(() => this.store.values('table-config'));

  protected readonly selectedRowKeys = signal<Array<string | number>>([]);

  protected readonly columns = computed<TableColumn[]>(() => [
    ...(this.selection()
      ? [{ colKey: 'row-select', type: 'multiple' as const, width: 48 }]
      : []),
    { colKey: 'name', title: '姓名', width: 100 },
    { colKey: 'role', title: '角色', width: 100 },
  ]);

  protected readonly data: TableRow[] = [
    { id: 1, name: '张三', role: '前端工程师' },
    { id: 2, name: '李四', role: '后端工程师' },
    { id: 3, name: '王五', role: '设计师' },
  ];

  protected readonly size = computed<TableSize>(() => (this.config()['size'] as TableSize) ?? 'medium');
  protected readonly stripe = computed(() => this.config()['stripe'] === true);
  protected readonly bordered = computed(() => this.config()['bordered'] === true);
  protected readonly hover = computed(() => this.config()['hover'] !== false);
  protected readonly loading = computed(() => this.config()['loading'] === true);
  protected readonly selection = computed(() => this.config()['selection'] === true);

  protected onSelectChange(event: TableSelectChangeEvent): void {
    this.selectedRowKeys.set(event.selectedRowKeys);
  }
}
