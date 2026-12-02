import { Component, signal } from '@angular/core';
import { TTree } from '@tdesign-ng/components';
import type { TreeDragEvent, TreeDropEvent, TreeDropPosition, TreeOption, TreeValue } from '@tdesign-ng/components';

/** 从树里摘掉一个节点（返回新树，不修改输入）。 */
function removeNode(nodes: TreeOption[], value: TreeValue): { nodes: TreeOption[]; removed: TreeOption | null } {
  const result: TreeOption[] = [];
  let removed: TreeOption | null = null;
  for (const item of nodes) {
    if (item.value === value) {
      removed = item;
      continue;
    }
    if (Array.isArray(item.children)) {
      const inner = removeNode(item.children, value);
      if (inner.removed) removed = inner.removed;
      result.push({ ...item, children: inner.nodes });
    } else {
      result.push(item);
    }
  }
  return { nodes: result, removed };
}

/** 把节点插到目标节点的 before / inside / after。 */
function insertNode(
  nodes: TreeOption[],
  target: TreeValue,
  position: TreeDropPosition,
  node: TreeOption,
): TreeOption[] {
  const result: TreeOption[] = [];
  for (const item of nodes) {
    if (item.value === target) {
      if (position < 0) result.push(node, item);
      else if (position > 0) result.push(item, node);
      else
        result.push({
          ...item,
          children: [...(Array.isArray(item.children) ? item.children : []), node],
        });
      continue;
    }
    if (Array.isArray(item.children)) {
      result.push({ ...item, children: insertNode(item.children, target, position, node) });
    } else {
      result.push(item);
    }
  }
  return result;
}

@Component({
  selector: 'demo-tree-drag',
  imports: [TTree],
  template: `
    <div style="max-width: 380px">
      <t-tree
        [data]="data()"
        [draggable]="true"
        [allowDrop]="allowDrop"
        [hover]="true"
        [defaultExpanded]="['east', 'south']"
        (dragStart)="onDragStart($event)"
        (drop)="onDrop($event)"
      />
    </div>
    <p class="demo-hint">最近动作：{{ action() }}</p>
    <p class="demo-hint">
      原生 HTML5 拖拽（鼠标 / 触控板）：行上 1/4 是 before、中间是 inside、下 1/4 是 after，
      分别加 <code>t-tree__item--tip-top</code> / <code>--tip-highlight</code> / <code>--tip-bottom</code>。
      禁止拖到自己的后代、自己身上，以及被 allowDrop 拒绝的落点（本示例禁止 inside 华东区域）。
      组件只发 (drop) 上下文、不改写 data，由调用方重组数据；键盘无法拖拽，键盘用户需要业务另提供排序入口。
    </p>
  `,
})
export class DemoTreeDrag {
  protected readonly data = signal<TreeOption[]>(this.initialData());
  protected readonly action = signal('尚未拖拽');

  /** 禁止把节点拖进华东区域内部（before / after 仍允许）。 */
  protected readonly allowDrop = (context: TreeDropEvent): boolean =>
    !(context.dropNode.value === 'east' && context.dropPosition === 0);

  protected onDragStart(event: TreeDragEvent): void {
    this.action.set(`开始拖拽：${event.node.label}`);
  }

  protected onDrop(event: TreeDropEvent): void {
    const target = event.dropNode.value;
    const { nodes, removed } = removeNode(this.data(), event.dragNode.value);
    if (!removed) return;
    this.data.set(insertNode(nodes, target, event.dropPosition, removed));
    const where = event.dropPosition < 0 ? '之前' : event.dropPosition > 0 ? '之后' : '内部';
    this.action.set(`把「${event.dragNode.label}」放到「${event.dropNode.label}」${where}`);
  }

  private initialData(): TreeOption[] {
    return [
      {
        value: 'east',
        label: '华东区域',
        children: [
          { value: 'east-sh', label: '上海' },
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
      { value: 'oversea', label: '海外区域' },
    ];
  }
}
