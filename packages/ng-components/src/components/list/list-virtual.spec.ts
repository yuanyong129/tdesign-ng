import { describe, expect, it } from 'vitest';

import {
  LIST_DEFAULT_ROW_HEIGHT,
  LIST_VIRTUAL_DEFAULT_HEIGHT,
  visibleRange,
} from './list-virtual';

describe('visibleRange', () => {
  it('总数 0 时全部为 0', () => {
    expect(visibleRange(0, 50, 0, 300, 5)).toEqual({
      start: 0,
      end: 0,
      offset: 0,
      totalHeight: 0,
      visibleCount: 0,
    });
    expect(visibleRange(0, 50, 120, 300, 5).totalHeight).toBe(0);
  });

  it('常规窗口：可视行 + 上下 buffer', () => {
    // 1000 条、行高 50、scrollTop 5000、视口 300：第 100 行起，可视 6 行，buffer 3
    expect(visibleRange(1000, 50, 5000, 300, 3)).toEqual({
      start: 97,
      end: 109,
      offset: 4850,
      totalHeight: 50000,
      visibleCount: 12,
    });
  });

  it('顶部时 start 夹到 0', () => {
    expect(visibleRange(100, 50, 0, 200, 5)).toEqual({
      start: 0,
      end: 9,
      offset: 0,
      totalHeight: 5000,
      visibleCount: 9,
    });
  });

  it('滚到底时不越过数组末尾', () => {
    // totalHeight 50000、视口 200 → 最大 scrollTop 49800；首行 996，可视 4 行
    const range = visibleRange(1000, 50, 49800, 200, 5);
    expect(range.start).toBe(991);
    expect(range.end).toBe(1000);
    expect(range.visibleCount).toBe(9);
    expect(range.offset).toBe(49550);
  });

  it('scrollTop 超过最大值时按最大值夹取', () => {
    expect(visibleRange(100, 50, 999999, 200, 2)).toEqual(
      visibleRange(100, 50, 4800, 200, 2),
    );
  });

  it('buffer 大于总数时窗口覆盖全部', () => {
    expect(visibleRange(10, 50, 0, 100, 999)).toEqual({
      start: 0,
      end: 10,
      offset: 0,
      totalHeight: 500,
      visibleCount: 10,
    });
  });

  it('行高为 0 / 负数 / NaN 时回落到默认行高', () => {
    for (const rowHeight of [0, -10, Number.NaN, Number.POSITIVE_INFINITY]) {
      const range = visibleRange(10, rowHeight, 0, LIST_DEFAULT_ROW_HEIGHT * 2, 0);
      expect(range.totalHeight).toBe(10 * LIST_DEFAULT_ROW_HEIGHT);
      expect(range.end).toBe(2);
    }
  });

  it('总数为负数 / 小数 / NaN 时归一化', () => {
    expect(visibleRange(-5, 50, 0, 100, 0).totalHeight).toBe(0);
    expect(visibleRange(Number.NaN, 50, 0, 100, 0).totalHeight).toBe(0);
    expect(visibleRange(3.9, 50, 0, 100, 0)).toEqual({
      start: 0,
      end: 2,
      offset: 0,
      totalHeight: 150,
      visibleCount: 2,
    });
  });

  it('视口高度 0 时至少渲染一行', () => {
    const range = visibleRange(100, 50, 1000, 0, 0);
    expect(range.start).toBe(20);
    expect(range.end).toBe(21);
    expect(range.visibleCount).toBe(1);
  });

  it('负 scrollTop / 负 buffer 不会产生负下标或负区间', () => {
    const range = visibleRange(100, 50, -200, 200, -5);
    expect(range.start).toBe(0);
    expect(range.end).toBe(4);
    expect(range.offset).toBe(0);
  });

  it('非有限 viewportHeight 按 0 处理', () => {
    const range = visibleRange(50, 50, 0, Number.NaN, 2);
    expect(range.start).toBe(0);
    expect(range.end).toBe(3);
  });

  it('默认常量与 vendor 行高核对值一致', () => {
    expect(LIST_DEFAULT_ROW_HEIGHT).toBe(46);
    expect(LIST_VIRTUAL_DEFAULT_HEIGHT).toBe(300);
  });
});
