import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TList, TListItemTemplate } from '@tdesign-ng/components';
import type { ListScrollOptions } from '@tdesign-ng/components';

interface DemoRow {
  id: number;
  title: string;
  desc: string;
}

@Component({
  selector: 'demo-list-virtual',
  standalone: true,
  imports: [TList, TListItemTemplate],
  template: `
    <t-list
      [items]="items"
      [scroll]="scroll"
      [height]="360"
      [split]="true"
      header="1000 条数据（虚拟滚动）"
      footer="只渲染可视区 + buffer 行"
    >
      <ng-template tListItem let-item let-index="index">
        <div style="display: flex; align-items: center; gap: 12px; width: 100%; min-width: 0">
          <span style="width: 64px; flex: none; color: var(--td-text-color-placeholder)">#{{ index + 1 }}</span>
          <span style="font-weight: 500">{{ item.title }}</span>
          <span style="margin-left: auto; color: var(--td-text-color-secondary)">{{ item.desc }}</span>
        </div>
      </ng-template>
    </t-list>
    <p class="demo-hint">
      容器高 360px、行高 46px、buffer 10 行：任意时刻 DOM 里只有约 20 行；滚动位置与 (scrollChange) 保持可用；
      窗口化后 Tab 只会落在已渲染的行上，长列表里的行内焦点控件请配合键盘滚动或改用分页。
    </p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemoListVirtual {
  protected readonly scroll: ListScrollOptions = {
    type: 'virtual',
    rowHeight: 46,
    bufferSize: 10,
  };

  protected readonly items: DemoRow[] = Array.from({ length: 1000 }, (_, index) => ({
    id: index + 1,
    title: `列表项 ${index + 1}`,
    desc: `这是第 ${index + 1} 条数据的描述`,
  }));
}
