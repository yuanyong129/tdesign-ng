import { Component, signal } from '@angular/core';
import { TButtonModule, TScrollbarModule, TSpaceModule } from '@tdesign-ng/components';

@Component({
  selector: 'demo-scrollbar-container',
  imports: [TScrollbarModule, TButtonModule, TSpaceModule],
  template: `
    <t-space direction="vertical" [size]="12">
      <t-space [size]="8">
        <t-button size="small" (click)="add()">追加 5 条</t-button>
        <t-button size="small" theme="default" variant="outline" (click)="reset()">重置为 4 条</t-button>
      </t-space>
      <t-scrollbar [container]="{ maxHeight: 160 }" [autoresize]="true" visibility="always">
        <div style="padding: 8px 12px">
          @for (line of lines(); track line) {
            <p style="margin: 0 0 8px">第 {{ line }} 条：共 {{ lines().length }} 条</p>
          }
        </div>
      </t-scrollbar>
    </t-space>
    <p class="demo-hint">
      container 只给了 {{ '{ maxHeight: 160 }' }}，autoresize=true 时根节点 height 取 auto：内容少时随内容增高，
      超过 160px 后封顶并出现滑块；点「追加 / 重置」可看到 ResizeObserver 重新计算滑块尺寸与位置。
      autoresize=false 时同样的配置根节点 height 直接取 maxHeight（160px）。
    </p>
  `,
})
export class DemoScrollbarContainer {
  protected readonly lines = signal<number[]>(Array.from({ length: 4 }, (_, index) => index + 1));

  protected add(): void {
    const current = this.lines();
    const start = current.length ? current[current.length - 1] : 0;
    this.lines.set([...current, ...Array.from({ length: 5 }, (_, index) => start + index + 1)]);
  }

  protected reset(): void {
    this.lines.set(Array.from({ length: 4 }, (_, index) => index + 1));
  }
}
