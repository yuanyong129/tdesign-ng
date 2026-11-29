import { CascaderItemValue, CascaderKeys, CascaderNode, CascaderOption } from './cascader.types';

/** 默认字段名。 */
export const CASCADER_DEFAULT_KEYS: Required<CascaderKeys> = {
  label: 'label',
  value: 'value',
  children: 'children',
  disabled: 'disabled',
};

/** `options` 展开后的树，节点复用同一个对象，便于用引用做展开 / 选中判断。 */
export interface CascaderTree {
  roots: CascaderNode[];
  nodes: CascaderNode[];
  byValue: Map<CascaderItemValue, CascaderNode>;
  /** 节点 → 该节点下所有叶子节点（叶子自身返回自己）。 */
  leaves: Map<CascaderNode, CascaderNode[]>;
}

/**
 * 把级联选项展开成带父路径的节点树。
 * Angular 侧没有 Vue 的 TreeStore，选中 / 展开都基于这份索引计算。
 */
export function buildCascaderTree(
  options: CascaderOption[],
  keys: CascaderKeys,
  loaded: Map<CascaderOption, CascaderOption[]> = new Map(),
): CascaderTree {
  const nodes: CascaderNode[] = [];
  const byValue = new Map<CascaderItemValue, CascaderNode>();
  const fields = { ...CASCADER_DEFAULT_KEYS, ...keys };
  const ancestors = new Set<CascaderOption>();
  const leaves = new Map<CascaderNode, CascaderNode[]>();

  const walk = (
    items: CascaderOption[],
    parent: CascaderNode | null,
    level: number,
    parentPath: CascaderOption[],
    parentPathNodes: CascaderNode[],
  ): CascaderNode[] =>
    items.flatMap((option) => {
      if (!option || typeof option !== 'object' || ancestors.has(option)) return [];
      const value = option[fields.value] as CascaderItemValue;
      if (!['string', 'number', 'bigint'].includes(typeof value) || typeof value === 'number' && !Number.isFinite(value) || byValue.has(value)) return [];
      const node: CascaderNode = {
        data: option,
        disabled: !!parent?.disabled || !!option[fields.disabled],
        getPath: () => node.pathNodes.slice(),
        getChildren: () => node.children.slice(),
        option,
        value,
        label: String(option[fields.label] ?? value),
        level,
        path: [...parentPath, option],
        pathNodes: [],
        parent,
        children: [],
      };
      node.pathNodes = [...parentPathNodes, node];
      nodes.push(node);
      byValue.set(value, node);

      const inline = option[fields.children];
      const children = Array.isArray(inline) && inline.length ? inline : loaded.get(option);
      ancestors.add(option);
      node.children = children?.length
        ? walk(children, node, level + 1, node.path, node.pathNodes)
        : [];
      ancestors.delete(option);

      if (node.children.length) {
        leaves.set(node, node.children.flatMap((child) => leaves.get(child) ?? []));
      } else {
        leaves.set(node, [node]);
      }
      return node;
    });

  const roots = walk(options, null, 0, [], []);
  return { roots, nodes, byValue, leaves };
}

/** 回显用完整路径：`广东省 / 深圳市 / 南山区`。 */
export function pathLabel(node: CascaderNode): string {
  return node.pathNodes.map((item) => item.label).join(' / ');
}

/** 搜索列表用完整路径：`广东省/深圳市/南山区`（与上游 filter 的拼接一致）。 */
export function searchLabel(node: CascaderNode): string {
  return node.pathNodes.map((item) => item.label).join('/');
}
