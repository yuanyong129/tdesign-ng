import { Component, signal } from '@angular/core';
import { TButton, TTableModule, type TableColumn, type TableRow } from '@tdesign-ng/components';

@Component({
  selector: 'demo-table-lazy-load',
  imports: [TButton, TTableModule],
  template: `
    <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px">
      <t-button size="small" variant="outline" type="button" (click)="mounted.set(!mounted())">
        {{ mounted() ? '卸载表格' : '重新挂载表格' }}
      </t-button>
      <span class="demo-hint">lazyLoad 的表体在滚动进入可视区之前不会渲染</span>
    </div>

    <div
      style="height: 320px; padding: 12px; border: 1px dashed var(--td-component-border); border-radius: 6px; color: var(--td-text-color-placeholder)"
    >
      ↓ 向下滚动，表格进入可视区域后才会渲染
    </div>

    @if (mounted()) {
      <t-table
        [data]="data"
        [columns]="columns"
        rowKey="id"
        [lazyLoad]="true"
        [height]="'280px'"
      />
    }

    <p class="demo-hint">
      lazyLoad 决定「整张表要不要渲染」：首屏只留一个空容器，IntersectionObserver 观察到它进入可视区域后再渲染表头与行；
      行很多时再叠加 scroll.type='virtual' 做行窗口渲染，两者职责不同。点「卸载表格」可以重新观察一次，方便确认首屏 DOM。
    </p>
  `,
})
export class DemoTableLazyLoad {
  protected readonly mounted = signal(true);

  protected readonly columns: TableColumn[] = [
    { colKey: 'id', title: '序号', width: 80 },
    { colKey: 'name', title: '姓名', width: 140 },
    { colKey: 'role', title: '角色', width: 180 },
    { colKey: 'city', title: '城市', width: 140 },
  ];

  protected readonly data: TableRow[] = Array.from({ length: 40 }, (_, index) => ({
    id: index + 1,
    name: `成员 ${index + 1}`,
    role: index % 2 ? '后端工程师' : '前端工程师',
    city: index % 3 ? '深圳' : '上海',
  }));
}
