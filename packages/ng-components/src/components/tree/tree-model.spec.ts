import { describe, expect, it } from 'vitest';

import {
  EMPTY_TREE_NODE_STATE,
  TREE_DEFAULT_KEYS,
  TreeNodeModel,
  buildTree,
  checkableLeavesOf,
  collectCheckableLeaves,
  deriveCheckedKeys,
  isNodeChecked,
  isNodeDisabled,
} from './tree-model';
import type { TreeNode, TreeNodeState } from './tree-model';
import type { TreeOption, TreeValue } from './tree.types';

const DATA: TreeOption[] = [
  {
    value: 'a',
    label: 'A',
    children: [
      { value: 'a1', label: 'A1' },
      { value: 'a2', label: 'A2' },
    ],
  },
  {
    value: 'b',
    label: 'B',
    children: [
      { value: 'b1', label: 'B1' },
      { value: 'b2', label: 'B2', disabled: true },
    ],
  },
  { value: 'c', label: 'C' },
];

const INDEX = buildTree(DATA, TREE_DEFAULT_KEYS);

function node(value: string): TreeNode {
  const found = INDEX.byValue.get(value);
  if (!found) throw new Error(`missing node ${value}`);
  return found;
}

function valuesOf(nodes: readonly TreeNode[]): TreeValue[] {
  return nodes.map((item) => item.value);
}

function modelValues(nodes: readonly TreeNodeModel[]): TreeValue[] {
  return nodes.map((item) => item.value);
}

function leafSet(...values: string[]): Set<TreeValue> {
  return new Set<TreeValue>(values);
}

function modelOf(value: string, state: Partial<TreeNodeState> = {}): TreeNodeModel {
  return new TreeNodeModel(INDEX, node(value), { ...EMPTY_TREE_NODE_STATE, ...state }, () => EMPTY_TREE_NODE_STATE);
}

describe('buildTree', () => {
  // B4 发现后由 lead 修复：`nodes` 必须先序排列（父在子前），否则 Tree 展开后子行会渲染在父行上方。
  it('nodes 按先序排列（父在子前，深度优先）', () => {
    expect(valuesOf(INDEX.nodes)).toEqual(['a', 'a1', 'a2', 'b', 'b1', 'b2', 'c']);
  });

  it('先序记录节点，roots / 层级 / 父指针 / 路径仍然正确', () => {
    expect(valuesOf(INDEX.nodes)).toEqual(['a', 'a1', 'a2', 'b', 'b1', 'b2', 'c']);
    expect(INDEX.roots).toHaveLength(3);
    expect(INDEX.nodes).toHaveLength(7);
    expect(node('a').level).toBe(0);
    expect(node('a1').level).toBe(1);
    expect(node('c').level).toBe(0);
    expect(node('a1').parent).toBe(node('a'));
    expect(node('a').parent).toBeNull();
    expect(node('a2').index).toBe(1);
    expect(node('b').index).toBe(1);
  });

  it('path / pathNodes 是从根到自身的链路', () => {
    expect(node('a1').path).toHaveLength(2);
    expect(node('a1').path[0]).toBe(DATA[0]);
    expect(node('a1').path[1]).toBe((DATA[0].children as TreeOption[])[0]);
    expect(valuesOf(node('a1').pathNodes)).toEqual(['a', 'a1']);
    expect(node('a').pathNodes).toHaveLength(1);
  });

  it('叶子标记与 leaves 映射：叶子返回自身，分支返回全部后代叶子', () => {
    expect(node('a').leaf).toBe(false);
    expect(node('a1').leaf).toBe(true);
    expect(node('c').leaf).toBe(true);
    expect(valuesOf(INDEX.leaves.get(node('a')) ?? [])).toEqual(['a1', 'a2']);
    expect(valuesOf(INDEX.leaves.get(node('b')) ?? [])).toEqual(['b1', 'b2']);
    expect(valuesOf(INDEX.leaves.get(node('c')) ?? [])).toEqual(['c']);
  });

  it('byValue / byData 建立双向索引，label 缺省为空串', () => {
    expect(node('b2').label).toBe('B2');
    expect(INDEX.byData.get(DATA[2])).toBe(node('c'));
    expect(buildTree([{ value: 'x' }], TREE_DEFAULT_KEYS).byValue.get('x')?.label).toBe('');
  });

  it('缺省 value 自动生成稳定序号，且不影响显式 value', () => {
    const generated = buildTree([{ label: 'X' }, { value: 'y', label: 'Y' }], TREE_DEFAULT_KEYS);
    expect(generated.roots[0].value).toBe('__td_tree_node_0');
    expect(generated.roots[1].value).toBe('y');
    expect(generated.byValue.get('__td_tree_node_0')).toBe(generated.roots[0]);
  });

  it('children: true 是懒节点：leaf=false、children=[]，loadedChildren 可覆盖', () => {
    const lazy = buildTree([{ value: 'lz', label: 'LZ', children: true }], TREE_DEFAULT_KEYS);
    expect(lazy.roots[0].lazy).toBe(true);
    expect(lazy.roots[0].leaf).toBe(false);
    expect(lazy.roots[0].children).toHaveLength(0);

    const loaded = buildTree(
      [{ value: 'lz', label: 'LZ', children: true }],
      TREE_DEFAULT_KEYS,
      new Map([[<TreeValue>'lz', [{ value: 'lz1', label: 'LZ1' }]]]),
    );
    expect(loaded.roots[0].lazy).toBe(false);
    expect(loaded.roots[0].leaf).toBe(false);
    expect(valuesOf(loaded.roots[0].children)).toEqual(['lz1']);
    expect(valuesOf(loaded.leaves.get(loaded.roots[0]) ?? [])).toEqual(['lz1']);
  });

  it('keys 可映射 value / label / children / disabled', () => {
    const keys = { value: 'id', label: 'name', children: 'kids', disabled: 'off' };
    const index = buildTree(
      [
        {
          id: 'x',
          name: 'X',
          off: true,
          kids: [{ id: 'x1', name: 'X1', off: false }],
        },
      ],
      keys,
    );
    expect(index.roots[0].value).toBe('x');
    expect(index.roots[0].label).toBe('X');
    expect(index.roots[0].disabled).toBe(true);
    expect(index.roots[0].children[0].value).toBe('x1');
    expect(index.roots[0].children[0].level).toBe(1);
    expect(index.roots[0].children[0].disabled).toBe(false);
  });
});

describe('isNodeDisabled', () => {
  it('自身或任一祖先禁用都算禁用', () => {
    expect(isNodeDisabled(node('b2'))).toBe(true);
    expect(isNodeDisabled(node('b1'))).toBe(false);
    expect(isNodeDisabled(node('a'))).toBe(false);
    const inherited = buildTree(
      [{ value: 'p', disabled: true, children: [{ value: 'pc' }] }],
      TREE_DEFAULT_KEYS,
    );
    expect(isNodeDisabled(inherited.roots[0].children[0])).toBe(true);
  });

  it('treeDisabled 为 true 时全部禁用', () => {
    expect(isNodeDisabled(node('a'), true)).toBe(true);
    expect(isNodeDisabled(node('a1'), true)).toBe(true);
  });
});

describe('collectCheckableLeaves', () => {
  it('分支节点收集可勾选叶子，禁用分支整枝跳过', () => {
    expect(valuesOf(collectCheckableLeaves(node('a')))).toEqual(['a1', 'a2']);
    expect(valuesOf(collectCheckableLeaves(node('b')))).toEqual(['b1']);
    expect(valuesOf(collectCheckableLeaves(node('c')))).toEqual(['c']);
  });

  it('禁用节点返回空数组', () => {
    expect(collectCheckableLeaves(node('b2'))).toEqual([]);
    const disabledParent = buildTree(
      [{ value: 'p', disabled: true, children: [{ value: 'pc' }] }],
      TREE_DEFAULT_KEYS,
    ).roots[0];
    expect(collectCheckableLeaves(disabledParent)).toEqual([]);
  });
});

describe('checkableLeavesOf', () => {
  it('默认包含禁用叶子，onlyEnabled 过滤禁用叶子', () => {
    expect(valuesOf(checkableLeavesOf(node('b'), INDEX))).toEqual(['b1', 'b2']);
    expect(valuesOf(checkableLeavesOf(node('b'), INDEX, true))).toEqual(['b1']);
    expect(valuesOf(checkableLeavesOf(node('a'), INDEX, true))).toEqual(['a1', 'a2']);
  });

  it('onlyEnabled + treeDisabled 时没有可参与叶子', () => {
    expect(checkableLeavesOf(node('a'), INDEX, true, true)).toEqual([]);
  });
});

describe('isNodeChecked', () => {
  it('参与判定的叶子全部勾选才算全选', () => {
    expect(isNodeChecked(node('a'), INDEX, leafSet('a1', 'a2'))).toBe(true);
    expect(isNodeChecked(node('a'), INDEX, leafSet('a1'))).toBe(false);
    expect(isNodeChecked(node('b'), INDEX, leafSet('b1'))).toBe(false);
    expect(isNodeChecked(node('a1'), INDEX, leafSet('a1'))).toBe(true);
  });

  it('onlyEnabled 只看未禁用叶子', () => {
    expect(isNodeChecked(node('b'), INDEX, leafSet('b1'), true)).toBe(true);
    expect(isNodeChecked(node('b'), INDEX, leafSet('b1', 'b2'), true)).toBe(true);
    expect(isNodeChecked(node('b'), INDEX, leafSet('b2'), true)).toBe(false);
  });
});

describe('deriveCheckedKeys', () => {
  /** 顺序受 buildTree 节点顺序影响，比较时按值排序，避免把已知的顺序缺陷写进断言。 */
  const sorted = (values: TreeValue[]): TreeValue[] =>
    [...values].sort((left, right) => String(left).localeCompare(String(right)));

  it('onlyLeaf 只回传叶子值', () => {
    expect(sorted(deriveCheckedKeys(INDEX, leafSet('a1', 'a2', 'b1'), 'onlyLeaf'))).toEqual(
      sorted(['a1', 'a2', 'b1']),
    );
    expect(deriveCheckedKeys(INDEX, leafSet(), 'onlyLeaf')).toEqual([]);
  });

  it('parentFirst 父级全选时回传父级，否则回传已选叶子（禁用叶子也会回传）', () => {
    expect(sorted(deriveCheckedKeys(INDEX, leafSet('a1', 'a2', 'b1'), 'parentFirst'))).toEqual(
      sorted(['a', 'b1']),
    );
    expect(sorted(deriveCheckedKeys(INDEX, leafSet('a1', 'b1', 'b2'), 'parentFirst'))).toEqual(
      sorted(['a1', 'b2', 'b']),
    );
  });

  it('all 回传所有勾选节点（父与子）', () => {
    expect(sorted(deriveCheckedKeys(INDEX, leafSet('a1', 'a2'), 'all'))).toEqual(
      sorted(['a', 'a1', 'a2']),
    );
    expect(deriveCheckedKeys(INDEX, leafSet('c'), 'all')).toEqual(['c']);
  });

  it('checkAllAffectedBy=onlyEnabled 时禁用叶子不参与全选判定', () => {
    // b2 禁用且未勾选：默认 all 认为 b 未全选，onlyEnabled 认为 b 全选
    expect(sorted(deriveCheckedKeys(INDEX, leafSet('b1'), 'parentFirst', false, 'all'))).toEqual(['b1']);
    expect(deriveCheckedKeys(INDEX, leafSet('b1'), 'parentFirst', false, 'onlyEnabled')).toEqual(['b']);
    // 禁用叶子也勾选时，两种口径都认为父级全选；parentFirst 仍会把禁用叶子作为回传点
    expect(sorted(deriveCheckedKeys(INDEX, leafSet('b1', 'b2'), 'parentFirst', false, 'all'))).toEqual(
      sorted(['b2', 'b']),
    );
  });

  it('treeDisabled 下 parentFirst 把每个勾选节点都作为回传点', () => {
    expect(sorted(deriveCheckedKeys(INDEX, leafSet('a1', 'a2'), 'parentFirst', true))).toEqual(
      sorted(['a', 'a1', 'a2']),
    );
  });
});

describe('TreeNodeModel', () => {
  it('暴露节点的只读字段与运行时状态', () => {
    const model = modelOf('a', {
      expanded: true,
      checked: true,
      indeterminate: false,
      actived: true,
      loading: false,
      visible: true,
    });
    expect(model.value).toBe('a');
    expect(model.label).toBe('A');
    expect(model.level).toBe(0);
    expect(model.disabled).toBe(false);
    expect(model.expanded).toBe(true);
    expect(model.checked).toBe(true);
    expect(model.indeterminate).toBe(false);
    expect(model.actived).toBe(true);
    expect(model.visible).toBe(true);
    expect(model.getIndex()).toBe(0);
    expect(model.getLevel()).toBe(0);
  });

  it('getChildren 支持浅取与深取，叶子 / 懒节点返回 false', () => {
    expect(modelValues(modelOf('a').getChildren(false) as TreeNodeModel[])).toEqual(['a1', 'a2']);
    expect(modelValues(modelOf('a').getChildren(true) as TreeNodeModel[])).toEqual(['a1', 'a2']);
    expect(modelOf('a1').getChildren(false)).toBe(false);
    const lazy = buildTree([{ value: 'lz', children: true }], TREE_DEFAULT_KEYS);
    const lazyModel = new TreeNodeModel(
      lazy,
      lazy.roots[0],
      EMPTY_TREE_NODE_STATE,
      () => EMPTY_TREE_NODE_STATE,
    );
    expect(lazyModel.getChildren(false)).toBe(false);
  });

  it('parent / parents / path / root / siblings 关系正确', () => {
    expect(modelOf('a1').getParent()?.value).toBe('a');
    expect(modelOf('a').getParent()).toBeNull();
    expect((modelOf('a1').getParents() as TreeNodeModel[]).map((item) => item.value)).toEqual(['a']);
    expect((modelOf('a1').getPath() as TreeNodeModel[]).map((item) => item.value)).toEqual(['a', 'a1']);
    expect(modelOf('a1').getRoot()?.value).toBe('a');
    expect((modelOf('a1').getSiblings() as TreeNodeModel[]).map((item) => item.value)).toEqual(['a1', 'a2']);
    expect((modelOf('a').getSiblings() as TreeNodeModel[]).map((item) => item.value)).toEqual(['a', 'b', 'c']);
  });

  it('isFirst / isLast / isLeaf 按兄弟与层级判断', () => {
    expect(modelOf('a').isFirst()).toBe(true);
    expect(modelOf('a').isLast()).toBe(false);
    expect(modelOf('c').isLast()).toBe(true);
    expect(modelOf('a1').isFirst()).toBe(true);
    expect(modelOf('a2').isLast()).toBe(true);
    expect(modelOf('a').isLeaf()).toBe(false);
    expect(modelOf('c').isLeaf()).toBe(true);
  });

  it('getChildren 产出的模型复用 stateOf 的运行时状态', () => {
    const states = new Map<TreeValue, TreeNodeState>([
      ['a', { ...EMPTY_TREE_NODE_STATE, checked: true, expanded: true }],
      ['a1', { ...EMPTY_TREE_NODE_STATE, checked: true }],
    ]);
    const stateOf = (value: TreeValue): TreeNodeState => states.get(value) ?? EMPTY_TREE_NODE_STATE;
    const model = new TreeNodeModel(INDEX, node('a'), stateOf('a'), stateOf);
    const children = model.getChildren(false) as TreeNodeModel[];
    expect(children[0].checked).toBe(true);
    expect(children[1].checked).toBe(false);
    expect(model.getParent()).toBeNull();
  });
});
