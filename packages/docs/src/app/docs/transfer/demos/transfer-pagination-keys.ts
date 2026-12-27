import { Component, signal } from '@angular/core';
import { TTransfer } from '@tdesign-ng/components';
import type {
  TransferCheckboxProps,
  TransferItem,
  TransferKeys,
  TransferPageChangeEvent,
  TransferPagination,
  TransferValue,
} from '@tdesign-ng/components';

@Component({
  selector: 'demo-transfer-pagination-keys',
  imports: [TTransfer],
  template: `
    <div style="max-width: 760px">
      <t-transfer
        [(targetValue)]="targetValue"
        [data]="data"
        [keys]="keys"
        [search]="true"
        [pagination]="pagination"
        [checkboxProps]="checkboxProps"
        (pageChange)="onPageChange($event)"
      />
      <p class="demo-hint">右侧值：{{ format(targetValue()) }}</p>
      <p class="demo-hint">最近分页：{{ lastPage() }}</p>
      <p class="demo-hint">
        keys 使用 name / id / locked 映射字段（与 Select / Tree 的 keys 写法一致）；pagination 传数组时左右两侧
        独立配置每页条数，搜索或移动导致当前页超出范围时会自动回到最后一页；pageChange 给出
        current / previous / pageSize / type。
      </p>
    </div>
  `,
})
export class DemoTransferPaginationKeys {
  protected readonly keys: TransferKeys = { label: 'name', value: 'id', disabled: 'locked' };

  protected readonly checkboxProps: TransferCheckboxProps = {
    name: 'transfer-user',
    title: '选择该用户',
  };

  protected readonly pagination: TransferPagination[] = [
    { pageSize: 5, showJumper: true },
    { pageSize: 4 },
  ];

  protected readonly targetValue = signal<TransferValue[]>(['u3', 'u7']);

  protected readonly lastPage = signal('尚未翻页');

  protected onPageChange(event: TransferPageChangeEvent): void {
    this.lastPage.set(
      `${event.type === 'source' ? '左侧' : '右侧'}：第 ${event.previous} → ${event.current} 页，每页 ${event.pageSize} 条`,
    );
  }

  protected format(value: TransferValue[]): string {
    return value.length ? value.join('、') : '（空）';
  }

  protected readonly data: TransferItem[] = Array.from({ length: 18 }, (_, index) => ({
    id: `u${index + 1}`,
    name: `用户 ${String(index + 1).padStart(2, '0')}`,
    city: index % 2 ? '上海' : '深圳',
    locked: index === 13,
  }));
}
