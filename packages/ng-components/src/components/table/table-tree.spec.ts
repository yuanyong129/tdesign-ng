import { describe, expect, it } from 'vitest';

import { collectTableTreeKeys, collectTableTreeRows, flattenTableTree } from './table-tree';
import type { TableRow } from './table.types';

const data: TableRow[] = [
  {
    id: 'a',
    children: [{ id: 'a1' }, { id: 'a2', children: [{ id: 'a2-1' }] }],
  },
  { id: 'b' },
];

describe('flattenTableTree', () => {
  it('未展开时只输出父节点，展开后按深度优先展开且带 level / parent / path', () => {
    const collapsed = flattenTableTree(data, {
      rowKey: 'id',
      childrenKey: 'children',
      isExpanded: () => false,
    });
    expect(collapsed.map((entry) => entry.key)).toEqual(['a', 'b']);
    expect(collapsed[0].hasChildren).toBe(true);
    expect(collapsed[0].expanded).toBe(false);
    expect(collapsed[1].hasChildren).toBe(false);

    const expanded = flattenTableTree(data, {
      rowKey: 'id',
      childrenKey: 'children',
      isExpanded: (key) => key === 'a' || key === 'a2',
    });
    expect(expanded.map((entry) => entry.key)).toEqual(['a', 'a1', 'a2', 'a2-1', 'b']);
    expect(expanded.map((entry) => entry.level)).toEqual([0, 1, 1, 2, 0]);
    expect(expanded[3].parent).toBe(data[0]['children'][1]);
    expect(expanded[3].path.map((row) => row['id'])).toEqual(['a', 'a2']);
  });

  it('支持自定义 childrenKey，非数组 children 按叶子处理', () => {
    const custom: TableRow[] = [
      { id: 1, nodes: [{ id: 2 }] },
      { id: 3, nodes: null },
    ];
    const rows = flattenTableTree(custom, {
      rowKey: 'id',
      childrenKey: 'nodes',
      isExpanded: () => true,
    });
    expect(rows.map((entry) => entry.key)).toEqual([1, 2, 3]);
    expect(rows[2].hasChildren).toBe(false);
  });
});

describe('collectTableTreeKeys / collectTableTreeRows', () => {
  it('递归收集 key，branchesOnly 只收有子节点的', () => {
    expect(collectTableTreeKeys(data, { rowKey: 'id', childrenKey: 'children' })).toEqual([
      'a',
      'a1',
      'a2',
      'a2-1',
      'b',
    ]);
    expect(
      collectTableTreeKeys(data, { rowKey: 'id', childrenKey: 'children', branchesOnly: true }),
    ).toEqual(['a', 'a2']);
  });

  it('递归收集行数据，忽略展开状态（用于选中 / 展开行回填）', () => {
    expect(collectTableTreeRows(data, 'children').map((row) => row['id'])).toEqual([
      'a',
      'a1',
      'a2',
      'a2-1',
      'b',
    ]);
  });
});
