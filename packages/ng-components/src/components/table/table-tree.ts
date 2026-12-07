import type { TableRow, TableRowValue } from './table.types';

/** 扁平化后的树形行：可见行列表里的一项。 */
export interface FlatTableTreeRow<T extends TableRow = TableRow> {
  /** 行数据 */
  row: T;
  /** 行 key */
  key: TableRowValue;
  /** 层级，根节点为 0 */
  level: number;
  /** 父行数据 */
  parent?: T;
  /** 从根到父级的路径 */
  path: T[];
  /** 是否有子节点 */
  hasChildren: boolean;
  /** 当前是否展开 */
  expanded: boolean;
}

/** 扁平化参数。 */
export interface FlattenTableTreeOptions {
  /** 行 key 字段名 */
  rowKey: string;
  /** 子节点字段名 */
  childrenKey: string;
  /** 某个 key 是否展开 */
  isExpanded: (key: TableRowValue) => boolean;
}

/** 收集树节点的 key。 */
export interface CollectTableTreeKeysOptions {
  /** 行 key 字段名 */
  rowKey: string;
  /** 子节点字段名 */
  childrenKey: string;
  /** 只收集有子节点的 key（用于 defaultExpandAll） */
  branchesOnly?: boolean;
}

/** 取某一行的子节点数组，非数组按空处理。 */
export function tableTreeChildren<T extends TableRow>(row: T | undefined, childrenKey: string): T[] {
  const value = row?.[childrenKey];
  return Array.isArray(value) ? (value as T[]) : [];
}

/**
 * 把树形数据扁平化成「当前可见」的行列表。
 *
 * 只依赖 `isExpanded` 判断展开状态，不修改原数据；未展开的父节点的子孙不会出现。
 * 行的 `level` / `parent` / `path` 用于缩进与 `rowState`。
 */
export function flattenTableTree<T extends TableRow>(
  rows: readonly T[],
  options: FlattenTableTreeOptions,
): FlatTableTreeRow<T>[] {
  const result: FlatTableTreeRow<T>[] = [];

  const walk = (items: readonly T[], level: number, parent: T | undefined, path: T[]): void => {
    for (const row of items) {
      if (!row || typeof row !== 'object') continue;
      const key = row[options.rowKey] as TableRowValue;
      const children = tableTreeChildren(row, options.childrenKey);
      const hasChildren = children.length > 0;
      const expanded = hasChildren && options.isExpanded(key);
      result.push({ row, key, level, parent, path, hasChildren, expanded });
      if (expanded) walk(children, level + 1, row, [...path, row]);
    }
  };

  walk(rows, 0, undefined, []);
  return result;
}

/** 递归收集所有节点的 key（含子孙），`branchesOnly` 时只收有子节点的。 */
export function collectTableTreeKeys<T extends TableRow>(
  rows: readonly T[],
  options: CollectTableTreeKeysOptions,
): TableRowValue[] {
  const result: TableRowValue[] = [];

  const walk = (items: readonly T[]): void => {
    for (const row of items) {
      if (!row || typeof row !== 'object') continue;
      const children = tableTreeChildren(row, options.childrenKey);
      if (!options.branchesOnly || children.length > 0) result.push(row[options.rowKey] as TableRowValue);
      if (children.length) walk(children);
    }
  };

  walk(rows);
  return result;
}

/** 递归收集所有行数据（忽略展开状态，用于选中 / 展开行的数据回填）。 */
export function collectTableTreeRows<T extends TableRow>(rows: readonly T[], childrenKey: string): T[] {
  const result: T[] = [];

  const walk = (items: readonly T[]): void => {
    for (const row of items) {
      if (!row || typeof row !== 'object') continue;
      result.push(row);
      const children = tableTreeChildren(row, childrenKey);
      if (children.length) walk(children);
    }
  };

  walk(rows);
  return result;
}
