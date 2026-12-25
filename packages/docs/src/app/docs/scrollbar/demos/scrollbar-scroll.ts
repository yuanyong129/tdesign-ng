import { Component, signal } from '@angular/core';
import { TScrollbarModule, type ScrollbarScrollEvent } from '@tdesign-ng/components';

@Component({
  selector: 'demo-scrollbar-scroll',
  imports: [TScrollbarModule],
  template: `
    <t-scrollbar [container]="{ height: 150 }" (scroll)="handleScroll($event)">
      <div style="padding: 8px 12px">
        @for (line of lines; track line) {
          <p style="margin: 0 0 8px">第 {{ line }} 行：滚动这里观察下方数据。</p>
        }
      </div>
    </t-scrollbar>
    <p class="demo-hint">
      (scroll) 事件载荷与上游 onScroll 一致：{{ '{ scrollTop, scrollLeft }' }}。已触发 {{ count() }} 次，
      最近一次：scrollTop = {{ last().scrollTop }}, scrollLeft = {{ last().scrollLeft }}。
    </p>
  `,
})
export class DemoScrollbarScroll {
  protected readonly lines = Array.from({ length: 14 }, (_, index) => index + 1);

  protected readonly count = signal(0);

  protected readonly last = signal<ScrollbarScrollEvent>({ scrollTop: 0, scrollLeft: 0 });

  protected handleScroll(event: ScrollbarScrollEvent): void {
    this.count.update((value) => value + 1);
    this.last.set(event);
  }
}
