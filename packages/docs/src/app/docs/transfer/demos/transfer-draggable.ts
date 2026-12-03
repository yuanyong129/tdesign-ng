import { Component, signal } from '@angular/core';
import { TTransfer } from '@tdesign-ng/components';
import type { TransferItem, TransferValue } from '@tdesign-ng/components';

@Component({
  selector: 'demo-transfer-draggable',
  imports: [TTransfer],
  template: `
    <div style="max-width: 760px">
      <t-transfer [(targetValue)]="targetValue" [data]="data" [targetDraggable]="true" />
      <p class="demo-hint">右侧顺序：{{ targetValue().join(' → ') }}</p>
      <p class="demo-hint">
        targetDraggable 只对右侧列表生效：用原生 HTML5 拖拽把一行拖到另一行的上 30% / 中间 / 下 30%，
        分别在目标之前 / 原位置 / 之后插入；拖拽只重排 targetValue，不会改变勾选值。禁用项（「归档」）不可拖动；
        拖到列表外松开会被 dragend 取消。键盘用户无法拖拽，需要业务提供额外排序入口。
      </p>
    </div>
  `,
})
export class DemoTransferDraggable {
  protected readonly targetValue = signal<TransferValue[]>(['a', 'b', 'c', 'd']);

  protected readonly data: TransferItem[] = [
    { value: 'a', label: '需求评审' },
    { value: 'b', label: '方案设计' },
    { value: 'c', label: '开发实现' },
    { value: 'd', label: '联调测试' },
    { value: 'e', label: '灰度发布' },
    { value: 'f', label: '归档', disabled: true },
    { value: 'g', label: '复盘' },
  ];
}
