import { Component, signal } from '@angular/core';
import { TTransfer } from '@tdesign-ng/components';
import type { TransferItem, TransferTreeProps, TransferValue } from '@tdesign-ng/components';

@Component({
  selector: 'demo-transfer-tree',
  imports: [TTransfer],
  template: `
    <div style="max-width: 760px">
      <t-transfer [(targetValue)]="targetValue" [data]="data" [tree]="tree" [search]="true" />
      <p class="demo-hint">右侧叶子值：{{ format(targetValue()) }}</p>
      <p class="demo-hint">
        tree 打开树形穿梭：嵌套数据 + 展开/折叠 + 父子勾选联动，勾选与移动的都是叶子节点值；
        defaultExpandAll 默认展开全部，checkStrictly 可关闭父子联动。搜索会保留命中节点及其祖先路径。
      </p>
    </div>
  `,
})
export class DemoTransferTree {
  protected readonly tree: TransferTreeProps = { defaultExpandAll: true };

  protected readonly targetValue = signal<TransferValue[]>(['fe-1', 'be-1']);

  protected format(value: TransferValue[]): string {
    return value.length ? value.join('、') : '（空）';
  }

  protected readonly data: TransferItem[] = [
    {
      value: 'tech',
      label: '技术部',
      children: [
        {
          value: 'fe',
          label: '前端',
          children: [
            { value: 'fe-1', label: '架构组' },
            { value: 'fe-2', label: '业务组' },
          ],
        },
        {
          value: 'be',
          label: '后端',
          children: [
            { value: 'be-1', label: '平台组' },
            { value: 'be-2', label: '数据组' },
          ],
        },
      ],
    },
    {
      value: 'design',
      label: '设计部',
      children: [
        { value: 'ux', label: '交互组' },
        { value: 'ui', label: '视觉组' },
      ],
    },
    { value: 'ops', label: '运维组' },
  ];
}
