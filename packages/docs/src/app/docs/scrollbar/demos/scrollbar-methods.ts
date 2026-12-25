import { Component, signal, viewChild } from '@angular/core';
import {
  TButtonModule,
  TScrollbar,
  TScrollbarModule,
  TSpaceModule,
  type PositionValues,
} from '@tdesign-ng/components';

@Component({
  selector: 'demo-scrollbar-methods',
  imports: [TScrollbarModule, TButtonModule, TSpaceModule],
  template: `
    <t-space direction="vertical" [size]="12">
      <t-space [size]="8" style="flex-wrap: wrap">
        <t-button size="small" (click)="scrollToPoint()">scrollTo(0, 120)</t-button>
        <t-button size="small" variant="outline" (click)="scrollToOptions()">scrollTo({{ '{ top: 0, left: 0 }' }})</t-button>
        <t-button size="small" theme="primary" variant="outline" (click)="toEdge('bottom')">scrollToEdge('bottom')</t-button>
        <t-button size="small" theme="primary" variant="outline" (click)="toEdge('right')">scrollToEdge('right')</t-button>
        <t-button size="small" (click)="refreshValues()">getValues()</t-button>
      </t-space>
      <t-scrollbar #sb [container]="{ height: 170, width: 360 }" visibility="always">
        <div style="width: 720px; padding: 8px 12px">
          @for (line of lines; track line) {
            <p style="margin: 0 0 8px; white-space: nowrap">第 {{ line }} 行：横向与纵向都超出，用来演示 scrollTo / scrollToEdge。</p>
          }
        </div>
      </t-scrollbar>
      <p class="demo-hint">
        实例方法：scrollTo(x, y) / scrollTo({{ '{ top, left, behavior }' }}) / scrollToEdge('left' | 'right' | 'top' | 'bottom')
        / getValues()。getValues() 当前返回：{{ valuesText() }}。
      </p>
    </t-space>
  `,
})
export class DemoScrollbarMethods {
  protected readonly lines = Array.from({ length: 14 }, (_, index) => index + 1);

  private readonly scrollbar = viewChild<TScrollbar>('sb');

  protected readonly values = signal<PositionValues | null>(null);

  protected readonly valuesText = signal('（点击 getValues() 查看）');

  protected scrollToPoint(): void {
    this.scrollbar()?.scrollTo(0, 120);
    this.refreshValues();
  }

  protected scrollToOptions(): void {
    this.scrollbar()?.scrollTo({ top: 0, left: 0 });
    this.refreshValues();
  }

  protected toEdge(edge: 'bottom' | 'right'): void {
    this.scrollbar()?.scrollToEdge(edge);
    this.refreshValues();
  }

  protected refreshValues(): void {
    const value = this.scrollbar()?.getValues();
    if (!value) return;
    this.values.set(value);
    this.valuesText.set(
      `left=${Math.round(value.left)}, top=${Math.round(value.top)}, scrollLeft=${Math.round(value.scrollLeft)}, scrollTop=${Math.round(value.scrollTop)}, scrollWidth=${value.scrollWidth}, scrollHeight=${value.scrollHeight}, clientWidth=${value.clientWidth}, clientHeight=${value.clientHeight}`,
    );
  }
}
