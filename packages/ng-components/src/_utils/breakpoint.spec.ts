import { describe, expect, it } from 'vitest';

import {
  BREAKPOINTS,
  BREAKPOINT_MIN_WIDTH,
  FALLBACK_VIEWPORT_WIDTH,
  TViewportService,
  matchBreakpoint,
} from './breakpoint';

describe('matchBreakpoint', () => {
  it('每个断点的最小宽度都命中自身', () => {
    expect(matchBreakpoint(BREAKPOINT_MIN_WIDTH.xs)).toBe('xs');
    expect(matchBreakpoint(BREAKPOINT_MIN_WIDTH.sm)).toBe('sm');
    expect(matchBreakpoint(BREAKPOINT_MIN_WIDTH.md)).toBe('md');
    expect(matchBreakpoint(BREAKPOINT_MIN_WIDTH.lg)).toBe('lg');
    expect(matchBreakpoint(BREAKPOINT_MIN_WIDTH.xl)).toBe('xl');
    expect(matchBreakpoint(BREAKPOINT_MIN_WIDTH.xxl)).toBe('xxl');
  });

  it('刚好差 1px 时回落到上一档', () => {
    expect(matchBreakpoint(BREAKPOINT_MIN_WIDTH.sm - 1)).toBe('xs');
    expect(matchBreakpoint(BREAKPOINT_MIN_WIDTH.md - 1)).toBe('sm');
    expect(matchBreakpoint(BREAKPOINT_MIN_WIDTH.lg - 1)).toBe('md');
    expect(matchBreakpoint(BREAKPOINT_MIN_WIDTH.xl - 1)).toBe('lg');
    expect(matchBreakpoint(BREAKPOINT_MIN_WIDTH.xxl - 1)).toBe('xl');
  });

  it('小于最小断点与超大宽度分别落在两端', () => {
    expect(matchBreakpoint(0)).toBe('xs');
    expect(matchBreakpoint(319)).toBe('xs');
    expect(matchBreakpoint(9999)).toBe('xxl');
  });

  it('断点顺序与最小宽度表单调递增', () => {
    expect([...BREAKPOINTS]).toEqual(['xs', 'sm', 'md', 'lg', 'xl', 'xxl']);
    const widths = BREAKPOINTS.map((breakpoint) => BREAKPOINT_MIN_WIDTH[breakpoint]);
    expect(widths).toEqual([...widths].sort((left, right) => left - right));
  });
});

describe('TViewportService', () => {
  it('无 window 的环境（SSR / Node）回落到最大断点宽度', () => {
    const service = new TViewportService();
    expect(service.width()).toBe(FALLBACK_VIEWPORT_WIDTH);
    expect(service.breakpoint()).toBe('xxl');
  });
});
