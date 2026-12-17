import { Component, signal } from '@angular/core';
import {
  TTableModule,
  type TableAsyncLoadingClickEvent,
  type TableColumn,
  type TableRow,
} from '@tdesign-ng/components';

@Component({
  selector: 'demo-table-async-loading',
  imports: [TTableModule],
  template: `
    <t-table
      [data]="data()"
      [columns]="columns"
      rowKey="id"
      [asyncLoading]="asyncLoading()"
      (asyncLoadingClick)="handleAsyncLoadingClick($event)"
    />
    <p class="demo-hint">
      asyncLoading='load-more' 时表尾渲染可点击的「点击加载更多」；点击后切换为 'loading' 显示加载中，约 0.8 秒后追加下一页数据，
      全部加载完后设为 undefined 不再渲染。当前状态：{{ asyncLoading() ?? '（已完成，无加载区）' }}，共 {{ data().length }} 行。
    </p>
  `,
})
export class DemoTableAsyncLoading {
  private readonly pageSize = 5;

  private readonly totalRows = 13;

  protected readonly asyncLoading = signal<'loading' | 'load-more' | undefined>('load-more');

  protected readonly columns: TableColumn[] = [
    { colKey: 'id', title: '序号', width: 100 },
    { colKey: 'name', title: '名称' },
    { colKey: 'owner', title: '负责人', width: 160 },
  ];

  protected readonly data = signal<TableRow[]>(this.buildRows(0, this.pageSize));

  protected handleAsyncLoadingClick(event: TableAsyncLoadingClickEvent): void {
    if (event.status !== 'load-more' || this.asyncLoading() !== 'load-more') return;
    this.asyncLoading.set('loading');
    setTimeout(() => {
      const next = this.buildRows(this.data().length, this.pageSize);
      this.data.update((rows) => [...rows, ...next]);
      this.asyncLoading.set(this.data().length >= this.totalRows ? undefined : 'load-more');
    }, 800);
  }

  private buildRows(from: number, count: number): TableRow[] {
    const rows: TableRow[] = [];
    for (let index = from; index < Math.min(from + count, this.totalRows); index += 1) {
      rows.push({ id: index + 1, name: `条目 ${index + 1}`, owner: index % 2 === 0 ? '张三' : '李四' });
    }
    return rows;
  }
}
