import { describe, expect, it } from 'vitest';

import {
  calcBarMetrics,
  keydownScrollDelta,
  normalizeContainerStyle,
  normalizeScrollToTarget,
  scrollEdgeTarget,
  toCssSize,
  wheelDistance,
} from './scrollbar-utils';

describe('calcBarMetrics', () => {
  it('内容未溢出时不显示滑块', () => {
    expect(calcBarMetrics(0, 100, 0, 20)).toEqual({ visible: false, size: 0, offset: 0 });
    expect(calcBarMetrics(100, 100, 0, 20)).toEqual({ visible: false, size: 0, offset: 0 });
    expect(calcBarMetrics(100, 80, 0, 20)).toEqual({ visible: false, size: 0, offset: 0 });
  });

  it('按 client²/scroll 计算尺寸，比例小于 thumbMinSize 时取 thumbMinSize 下限', () => {
    // 100 * 100 / 400 = 25 ≥ 20 → 25
    expect(calcBarMetrics(100, 400, 0, 20)).toEqual({ visible: true, size: 25, offset: 0 });
    // 100 * 100 / 1000 = 10 < 20 → 下限 20
    expect(calcBarMetrics(100, 1000, 0, 20)).toEqual({ visible: true, size: 20, offset: 0 });
    // 下限不超过 clientSize
    expect(calcBarMetrics(10, 1000, 0, 20)).toEqual({ visible: true, size: 10, offset: 0 });
  });

  it('偏移按滚动比例映射到 clientSize - size', () => {
    // size 25 → maxOffset 75；maxScroll 300；滚到一半 150 → 37.5
    expect(calcBarMetrics(100, 400, 150, 20)).toEqual({ visible: true, size: 25, offset: 37.5 });
    // 滚到底 → 正好到最大偏移
    expect(calcBarMetrics(100, 400, 300, 20)).toEqual({ visible: true, size: 25, offset: 75 });
  });

  it('thumbMinSize 变化会改变滑块尺寸', () => {
    expect(calcBarMetrics(100, 1000, 0, 20).size).toBe(20);
    expect(calcBarMetrics(100, 1000, 0, 40).size).toBe(40);
  });
});

describe('toCssSize / normalizeContainerStyle', () => {
  it('数字补 px，字符串原样', () => {
    expect(toCssSize(120)).toBe('120px');
    expect(toCssSize('50%')).toBe('50%');
    expect(toCssSize(undefined)).toBeUndefined();
  });

  it('未传 container 时没有样式', () => {
    expect(normalizeContainerStyle(undefined, true)).toEqual({ root: {}, wrap: {} });
  });

  it('height 优先；只给 maxHeight 时按 autoresize 取 auto 或 maxHeight', () => {
    expect(normalizeContainerStyle({ height: 200, maxHeight: 300, width: '100%', maxWidth: 640 }, true)).toEqual({
      root: { height: '200px', 'max-height': '300px', width: '100%', 'max-width': '640px' },
      wrap: { 'max-height': '300px', 'max-width': '640px' },
    });
    expect(normalizeContainerStyle({ maxHeight: 180 }, true)).toEqual({
      root: { height: 'auto', 'max-height': '180px' },
      wrap: { 'max-height': '180px' },
    });
    expect(normalizeContainerStyle({ maxHeight: 180 }, false)).toEqual({
      root: { height: '180px', 'max-height': '180px' },
      wrap: { 'max-height': '180px' },
    });
  });
});

describe('normalizeScrollToTarget / scrollEdgeTarget', () => {
  it('scrollTo(x, y) → { left, top }，y 缺省为 0', () => {
    expect(normalizeScrollToTarget(40, 120)).toEqual({ left: 40, top: 120 });
    expect(normalizeScrollToTarget(40)).toEqual({ left: 40, top: 0 });
  });

  it('scrollTo({ top, left, behavior }) 原样保留对象字段', () => {
    expect(normalizeScrollToTarget({ left: 10 })).toEqual({ left: 10 });
    expect(normalizeScrollToTarget({ top: 20, left: 30, behavior: 'instant' })).toEqual({
      top: 20,
      left: 30,
      behavior: 'instant',
    });
  });

  it('scrollToEdge 四向：left→0，right→scrollWidth，top→0，bottom→scrollHeight', () => {
    expect(scrollEdgeTarget('left', 800, 1200)).toEqual({ left: 0 });
    expect(scrollEdgeTarget('right', 800, 1200)).toEqual({ left: 800 });
    expect(scrollEdgeTarget('top', 800, 1200)).toEqual({ top: 0 });
    expect(scrollEdgeTarget('bottom', 800, 1200)).toEqual({ top: 1200 });
  });
});

describe('wheelDistance / keydownScrollDelta', () => {
  it('deltaMode 0 用原值，1 乘 16，2 乘 clientSize', () => {
    expect(wheelDistance(3, undefined, 200, 0)).toBe(3);
    expect(wheelDistance(3, undefined, 200, 1)).toBe(48);
    expect(wheelDistance(2, undefined, 200, 2)).toBe(400);
  });

  it('传 number step 时按 sign(distance) * step 步进，负 step 夹到 0', () => {
    expect(wheelDistance(10, 60, 200, 0)).toBe(60);
    expect(wheelDistance(-10, 60, 200, 0)).toBe(-60);
    expect(wheelDistance(10, -5, 200, 0)).toBe(0);
    expect(wheelDistance(0, 60, 200, 0)).toBe(0);
  });

  it('方向键：左右用 step.x，上下用 step.y，未给该轴数值或无 step 返回 null', () => {
    expect(keydownScrollDelta('ArrowLeft', { x: 40, y: 80 })).toEqual({ left: -40 });
    expect(keydownScrollDelta('ArrowRight', { x: 40, y: 80 })).toEqual({ left: 40 });
    expect(keydownScrollDelta('ArrowUp', { x: 40, y: 80 })).toEqual({ top: -80 });
    expect(keydownScrollDelta('ArrowDown', { x: 40, y: 80 })).toEqual({ top: 80 });
    expect(keydownScrollDelta('ArrowLeft', { y: 80 })).toBeNull();
    expect(keydownScrollDelta('ArrowDown', { x: 40 })).toBeNull();
    expect(keydownScrollDelta('Enter', { x: 40, y: 80 })).toBeNull();
    expect(keydownScrollDelta('ArrowLeft', undefined)).toBeNull();
    expect(keydownScrollDelta('ArrowLeft', { x: -10 })).toEqual({ left: 0 });
  });
});
