import { Component, signal } from '@angular/core';
import { TButton, TTree } from '@tdesign-ng/components';
import type { TreeOption, TreeValue } from '@tdesign-ng/components';

function removeNode(nodes: TreeOption[], value: TreeValue): TreeOption[] {
  const result: TreeOption[] = [];
  for (const item of nodes) {
    if (item.value === value) continue;
    result.push(
      Array.isArray(item.children)
        ? { ...item, children: removeNode(item.children, value) }
        : item,
    );
  }
  return result;
}

function renameNode(nodes: TreeOption[], value: TreeValue): TreeOption[] {
  return nodes.map((item) => {
    if (item.value === value) {
      const label = String(item.label ?? '');
      const marked = label.endsWith('（重点）');
      return { ...item, label: marked ? label.replace('（重点）', '') : `${label}（重点）` };
    }
    return Array.isArray(item.children)
      ? { ...item, children: renameNode(item.children, value) }
      : item;
  });
}

@Component({
  selector: 'demo-tree-operations',
  imports: [TButton, TTree],
  template: `
    <div style="max-width: 420px">
      <t-tree
        [data]="data()"
        [hover]="true"
        [activable]="true"
        [expandOnClickNode]="true"
        [defaultExpanded]="['tech']"
      >
        <ng-template tTreeOperations let-node>
          @if (!node.disabled) {
            <t-button size="small" variant="text" (click)="rename(node.value)">标记</t-button>
            <t-button size="small" variant="text" (click)="remove(node.value)">删除</t-button>
          }
        </ng-template>
      </t-tree>
    </div>
    <p class="demo-hint">最近操作：{{ action() }}</p>
    <p class="demo-hint">
      操作区渲染在节点的 <code>.t-tree__operations</code> 里，点击不会触发节点激活 / 展开（示例同时打开了
      activable 与 expandOnClickNode 验证）。vendor 没有「hover 才显示」的样式规则，是否显示、以及是否给禁用节点
      显示操作区由模板自行决定：示例里禁用节点不渲染操作区。
    </p>
  `,
})
export class DemoTreeOperations {
  protected readonly data = signal<TreeOption[]>([
    {
      value: 'tech',
      label: '技术部',
      children: [
        { value: 'fe', label: '前端组' },
        { value: 'be', label: '后端组' },
        { value: 'qa', label: '测试组', disabled: true },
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
  ]);
  protected readonly action = signal('尚未操作');

  protected rename(value: TreeValue): void {
    this.data.update((nodes) => renameNode(nodes, value));
    this.action.set(`标记 / 取消标记：${String(value)}`);
  }

  protected remove(value: TreeValue): void {
    this.data.update((nodes) => removeNode(nodes, value));
    this.action.set(`删除：${String(value)}`);
  }
}
