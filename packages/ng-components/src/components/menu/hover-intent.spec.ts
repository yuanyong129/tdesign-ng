import { describe, expect, it } from 'vitest';

import { corridor, returnTarget, triangleToEdge } from './hover-intent';
import type { HoverRect } from './hover-intent';

const rect = (left: number, top: number, width: number, height: number) => ({
  getBoundingClientRect: () => ({
    left,
    top,
    right: left + width,
    bottom: top + height,
    width,
    height,
  }),
});

describe('triangleToEdge', () => {
  it('横向主轴（a、b 同 x）按比例判断是否落在三角形内', () => {
    const contains = triangleToEdge([0, 0], [10, 0], [10, 10]);
    expect(contains({ clientX: 5, clientY: 5 })).toBe(true);
    expect(contains({ clientX: 5, clientY: 0 })).toBe(true);
    // 上游有 ±1px 的容差
    expect(contains({ clientX: 5, clientY: 6 })).toBe(true);
    expect(contains({ clientX: 5, clientY: 7 })).toBe(false);
    expect(contains({ clientX: -1, clientY: 5 })).toBe(false);
    expect(contains({ clientX: 11, clientY: 5 })).toBe(false);
  });

  it('纵向主轴（a、b 同 y）同样按比例判断', () => {
    const contains = triangleToEdge([0, 0], [0, 10], [10, 10]);
    expect(contains({ clientX: 5, clientY: 5 })).toBe(true);
    expect(contains({ clientX: 0, clientY: 10 })).toBe(true);
    expect(contains({ clientX: -1, clientY: 5 })).toBe(true);
    expect(contains({ clientX: -2, clientY: 5 })).toBe(false);
    expect(contains({ clientX: 11, clientY: 5 })).toBe(false);
    expect(contains({ clientX: 5, clientY: 11 })).toBe(false);
  });
});

describe('corridor', () => {
  const target: HoverRect = { left: 100, right: 200, top: 100, bottom: 200 };

  it('指针在目标矩形内部或矩形无效时返回 undefined', () => {
    expect(corridor({ clientX: 150, clientY: 150 }, target)).toBeUndefined();
    expect(corridor({ clientX: 50, clientY: 150 }, { left: 100, right: 100, top: 100, bottom: 200 })).toBeUndefined();
    expect(corridor({ clientX: 50, clientY: 150 }, { left: 100, right: 200, top: 100, bottom: 100 })).toBeUndefined();
  });

  it('指针在右侧时，走廊覆盖到矩形右侧上下角的两个三角形', () => {
    const contains = corridor({ clientX: 300, clientY: 150 }, target)!;
    expect(contains({ clientX: 300, clientY: 150 })).toBe(true);
    expect(contains({ clientX: 200, clientY: 150 })).toBe(true);
    expect(contains({ clientX: 250, clientY: 140 })).toBe(true);
    expect(contains({ clientX: 250, clientY: 160 })).toBe(true);
    expect(contains({ clientX: 250, clientY: 120 })).toBe(false);
    expect(contains({ clientX: 250, clientY: 180 })).toBe(false);
    expect(contains({ clientX: 90, clientY: 150 })).toBe(false);
  });

  it('指针在左上方时，走廊覆盖矩形可见的两条边', () => {
    const contains = corridor({ clientX: 50, clientY: 50 }, target)!;
    expect(contains({ clientX: 50, clientY: 50 })).toBe(true);
    expect(contains({ clientX: 100, clientY: 100 })).toBe(true);
    expect(contains({ clientX: 200, clientY: 100 })).toBe(true);
    expect(contains({ clientX: 100, clientY: 200 })).toBe(true);
    // 矩形反方向（右下）不在走廊内
    expect(contains({ clientX: 220, clientY: 220 })).toBe(false);
    expect(contains({ clientX: 150, clientY: 150 })).toBe(false);
  });

  it('指针在矩形正上方时，走廊收窄为指向顶边的三角形', () => {
    const contains = corridor({ clientX: 150, clientY: 50 }, target)!;
    expect(contains({ clientX: 150, clientY: 50 })).toBe(true);
    expect(contains({ clientX: 100, clientY: 100 })).toBe(true);
    expect(contains({ clientX: 200, clientY: 100 })).toBe(true);
    expect(contains({ clientX: 100, clientY: 50 })).toBe(false);
    expect(contains({ clientX: 150, clientY: 150 })).toBe(false);
  });
});

describe('returnTarget', () => {
  it('向右展开时取父项靠右的一半区域（宽度 min(width, max(height, width / 2))）', () => {
    expect(returnTarget(rect(0, 0, 100, 40), 'right')).toEqual({
      left: 50,
      right: 100,
      top: 0,
      bottom: 40,
    });
  });

  it('向左 / 向上 / 向下分别取对应一侧的深度区域', () => {
    expect(returnTarget(rect(0, 0, 80, 30), 'left')).toEqual({ left: 0, right: 40, top: 0, bottom: 30 });
    expect(returnTarget(rect(0, 0, 80, 30), 'bottom')).toEqual({ left: 0, right: 80, top: 0, bottom: 30 });
    expect(returnTarget(rect(0, 10, 80, 30), 'top')).toEqual({ left: 0, right: 80, top: 10, bottom: 40 });
  });

  it('纵向父项的高度大于宽度时，按高度的一半取深度', () => {
    expect(returnTarget(rect(0, 0, 40, 100), 'right')).toEqual({
      left: 0,
      right: 40,
      top: 0,
      bottom: 100,
    });
  });

  it('未知方向返回 undefined', () => {
    expect(returnTarget(rect(0, 0, 100, 40), 'top-left')).toBeUndefined();
    expect(returnTarget(rect(0, 0, 100, 40), undefined)).toBeUndefined();
  });
});
