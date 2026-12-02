import { Component, signal } from '@angular/core';
import { TButton, TInput, TTree } from '@tdesign-ng/components';
import type { TreeNodeModel, TreeOption } from '@tdesign-ng/components';

@Component({
  selector: 'demo-tree-filter',
  imports: [TButton, TInput, TTree],
  template: `
    <div style="max-width: 380px">
      <t-input [(value)]="keyword" placeholder="输入关键字过滤节点" [clearable]="true" />
      <div style="display: flex; align-items: center; gap: 8px; margin: 8px 0">
        <t-button size="small" variant="outline" (click)="foldOnFilter.set(!foldOnFilter())">
          {{ foldOnFilter() ? 'allowFoldNodeOnFilter = true' : 'allowFoldNodeOnFilter = false' }}
        </t-button>
      </div>
      <t-tree
        [data]="data"
        [filter]="keyword().trim() ? matcher : undefined"
        [allowFoldNodeOnFilter]="foldOnFilter()"
        [defaultExpanded]="['east', 'east-sh']"
        [hover]="true"
        [line]="true"
      />
    </div>
    <p class="demo-hint">
      filter 收到的是 TreeNodeModel；命中节点加 <code>t-tree__item--matched</code>，仅用于展示路径的祖先加
      <code>t-tree__item--locked</code> 并置灰。allowFoldNodeOnFilter=false 时自动展开命中路径，
      =true 时只保留祖先已展开的命中项。
    </p>
  `,
})
export class DemoTreeFilter {
  protected readonly keyword = signal('');
  protected readonly foldOnFilter = signal(false);

  /** 过滤回调：只匹配 label 包含关键字的节点。 */
  protected readonly matcher = (node: TreeNodeModel): boolean => {
    const words = this.keyword().trim().toLowerCase();
    return words !== '' && node.label.toLowerCase().includes(words);
  };

  protected readonly data: TreeOption[] = [
    {
      value: 'east',
      label: '华东区域',
      children: [
        {
          value: 'east-sh',
          label: '上海',
          children: [
            { value: 'east-sh-pd', label: '浦东新区' },
            { value: 'east-sh-xh', label: '徐汇区' },
            { value: 'east-sh-hp', label: '黄浦区' },
          ],
        },
        { value: 'east-nj', label: '南京' },
        { value: 'east-hz', label: '杭州' },
      ],
    },
    {
      value: 'south',
      label: '华南区域',
      children: [
        { value: 'south-gz', label: '广州' },
        { value: 'south-sz', label: '深圳' },
        { value: 'south-zh', label: '珠海' },
      ],
    },
    {
      value: 'north',
      label: '华北区域',
      children: [
        { value: 'north-bj', label: '北京' },
        { value: 'north-tj', label: '天津' },
      ],
    },
  ];
}
