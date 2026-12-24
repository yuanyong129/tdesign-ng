import { describe, expect, it } from 'vitest';

import { swapDragArrayElement } from './table-drag';

describe('swapDragArrayElement', () => {
  it('向后拖拽把元素放到目标之后（落点在目标位置）', () => {
    expect(swapDragArrayElement(['a', 'b', 'c', 'd'], 0, 2)).toEqual(['b', 'c', 'a', 'd']);
  });

  it('向前拖拽把元素插到目标之前', () => {
    expect(swapDragArrayElement(['a', 'b', 'c', 'd'], 2, 0)).toEqual(['c', 'a', 'b', 'd']);
  });

  it('相邻互换且不修改原数组', () => {
    const source = ['a', 'b', 'c'];
    expect(swapDragArrayElement(source, 0, 1)).toEqual(['b', 'a', 'c']);
    expect(swapDragArrayElement(source, 1, 0)).toEqual(['b', 'a', 'c']);
    expect(source).toEqual(['a', 'b', 'c']);
  });
});
