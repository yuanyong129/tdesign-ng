import { Component, computed, signal } from '@angular/core';
import { TButton, TTree } from '@tdesign-ng/components';
import type { TreeOption, TreeScroll, TreeScrollType } from '@tdesign-ng/components';

@Component({
  selector: 'demo-tree-virtual',
  imports: [TButton, TTree],
  template: `
    <div style="display: flex; gap: 8px; margin-bottom: 8px">
      <t-button
        size="small"
        [theme]="type() === 'virtual' ? 'primary' : 'default'"
        variant="outline"
        (click)="type.set('virtual')"
      >
        virtual（固定行高窗口化）
      </t-button>
      <t-button
        size="small"
        [theme]="type() === 'lazy' ? 'primary' : 'default'"
        variant="outline"
        (click)="type.set('lazy')"
      >
        lazy（滚动追加渲染）
      </t-button>
    </div>
    <div style="max-width: 420px">
      <t-tree [data]="data" height="320px" [scroll]="scrollConfig()" [hover]="true" [line]="true" />
    </div>
    <p class="demo-hint">
      共 {{ data.length }} 个节点，容器高 320px。virtual 按 34px 固定行高只渲染窗口内约 20 行（含 buffer），
      需要配合 height / maxHeight；lazy 首次渲染 40 行、滚动到底部继续追加。树是变高节点：
      多行 label / 多行操作区不会被动态测量，请显式设置 rowHeight，否则窗口位置会有偏差。
    </p>
  `,
})
export class DemoTreeVirtual {
  protected readonly type = signal<TreeScrollType>('virtual');
  protected readonly scrollConfig = computed<TreeScroll>(() => ({
    type: this.type(),
    rowHeight: 34,
    bufferSize: 10,
  }));

  protected readonly data: TreeOption[] = Array.from({ length: 2000 }, (_, index) => ({
    value: `node-${index}`,
    label: `工单 ${String(index + 1).padStart(4, '0')} · 待处理`,
  }));
}
