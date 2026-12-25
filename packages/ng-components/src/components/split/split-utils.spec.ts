import { describe, expect, it } from 'vitest';

import {
  fitSplitSizes,
  getDefaultSplitSizes,
  getSplitPanelBounds,
  isSplitDividerResizable,
  parseSplitSize,
  resizeSplitSizes,
} from './split-utils';
import type { SplitPanelSizing } from './split-utils';

const panel = (value: Partial<SplitPanelSizing> = {}): SplitPanelSizing => ({ ...value });

describe('parseSplitSize', () => {
  it('数字按 px 原样返回，字符串带/不带 px 按数值解析', () => {
    expect(parseSplitSize(200, 600)).toBe(200);
    expect(parseSplitSize('120px', 600)).toBe(120);
    expect(parseSplitSize('120', 600)).toBe(120);
    expect(parseSplitSize(' 80px ', 600)).toBe(80);
  });

  it('百分比按总尺寸换算', () => {
    expect(parseSplitSize('50%', 600)).toBe(300);
    expect(parseSplitSize('12.5%', 800)).toBe(100);
    expect(parseSplitSize('50%', 0)).toBe(0);
    expect(parseSplitSize('50% ', 600)).toBe(300);
  });

  it('auto / 空值 / 非法值返回 undefined', () => {
    expect(parseSplitSize('auto', 600)).toBeUndefined();
    expect(parseSplitSize(' auto ', 600)).toBeUndefined();
    expect(parseSplitSize(undefined, 600)).toBeUndefined();
    expect(parseSplitSize('', 600)).toBeUndefined();
    expect(parseSplitSize('   ', 600)).toBeUndefined();
    expect(parseSplitSize('abc', 600)).toBeUndefined();
    expect(parseSplitSize('%', 600)).toBeUndefined();
  });
});

describe('getSplitPanelBounds', () => {
  it('面板自身 min/max 优先，支持 px 与百分比', () => {
    expect(getSplitPanelBounds(panel({ min: '10%', max: '50%' }), undefined, 600)).toEqual({
      min: 60,
      max: 300,
    });
    expect(getSplitPanelBounds(panel({ min: 50, max: 200 }), { min: 100, max: 400 }, 600)).toEqual({
      min: 50,
      max: 200,
    });
  });

  it('面板未配置时继承全局 panelSize', () => {
    expect(getSplitPanelBounds(panel(), { min: 100, max: 400 }, 600)).toEqual({
      min: 100,
      max: 400,
    });
  });

  it('都未配置时 min=0 / max=Infinity', () => {
    expect(getSplitPanelBounds(panel(), undefined, 600)).toEqual({ min: 0, max: Infinity });
  });

  it('负数 min 夹到 0，max 小于 min 时夹到 min', () => {
    expect(getSplitPanelBounds(panel({ min: -20 }), undefined, 600)).toEqual({
      min: 0,
      max: Infinity,
    });
    expect(getSplitPanelBounds(panel({ min: 200, max: 100 }), undefined, 600)).toEqual({
      min: 200,
      max: 200,
    });
  });
});

describe('getDefaultSplitSizes', () => {
  it('取 defaultSize，缺省为 auto', () => {
    expect(
      getDefaultSplitSizes([panel({ defaultSize: 100 }), panel({ defaultSize: '30%' }), panel()]),
    ).toEqual([100, '30%', 'auto']);
  });
});

describe('isSplitDividerResizable', () => {
  const panels = [
    panel({ resizable: true }),
    panel({ resizable: false }),
    panel({ resizable: true }),
  ];

  it('相邻两个面板都允许拖拽才可拖', () => {
    expect(isSplitDividerResizable(panels, 0)).toBe(false);
    expect(isSplitDividerResizable(panels, 1)).toBe(false);
    expect(isSplitDividerResizable([panel(), panel()], 0)).toBe(true);
    expect(isSplitDividerResizable([panel({ resizable: false }), panel()], 0)).toBe(false);
  });

  it('越界 index 返回 false', () => {
    expect(isSplitDividerResizable(panels, -1)).toBe(false);
    expect(isSplitDividerResizable(panels, 2)).toBe(false);
  });
});

describe('fitSplitSizes', () => {
  it('全部 auto 时等分容器空间', () => {
    expect(fitSplitSizes(['auto', 'auto'], [panel(), panel()], 600)).toEqual([300, 300]);
    expect(fitSplitSizes(['auto', 'auto', 'auto'], [panel(), panel(), panel()], 600)).toEqual([
      200, 200, 200,
    ]);
  });

  it('px 与百分比混合时剩余空间给 auto', () => {
    expect(
      fitSplitSizes([200, '50%', 'auto'], [panel(), panel(), panel()], 600),
    ).toEqual([200, 300, 100]);
  });

  it('没有 auto 且总和不等于容器时按比例缩放', () => {
    expect(fitSplitSizes([100, 100], [panel(), panel()], 600)).toEqual([300, 300]);
    expect(fitSplitSizes([100, 200], [panel(), panel()], 600)).toEqual([200, 400]);
    expect(fitSplitSizes([0, 0], [panel(), panel()], 600)).toEqual([300, 300]);
  });

  it('按面板 max 夹取后把差值补给仍可伸缩的面板', () => {
    expect(
      fitSplitSizes(['auto', 'auto'], [panel({ max: 200 }), panel()], 600),
    ).toEqual([200, 400]);
  });

  it('所有面板都到 max 时剩余空间不再分配（与上游一致）', () => {
    expect(
      fitSplitSizes(['auto', 'auto'], [panel({ max: 200 }), panel({ max: 200 })], 600),
    ).toEqual([200, 200]);
  });

  it('全局 panelSize min/max 生效', () => {
    expect(
      fitSplitSizes(['auto', 'auto'], [panel(), panel()], 600, { min: 100, max: 250 }),
    ).toEqual([250, 250]);
    expect(
      fitSplitSizes(['auto', 'auto'], [panel(), panel()], 600, { min: 100, max: 400 }),
    ).toEqual([300, 300]);
  });

  it('百分比 min/max 按容器总尺寸换算', () => {
    expect(
      fitSplitSizes(['auto', 'auto'], [panel({ min: '20%', max: '40%' }), panel()], 600),
    ).toEqual([240, 360]);
  });

  it('min 夹取会把空间从另一个面板挪回来', () => {
    expect(
      fitSplitSizes([500, 'auto'], [panel(), panel()], 600, { min: 150 }),
    ).toEqual([450, 150]);
  });

  it('没有面板时返回空数组', () => {
    expect(fitSplitSizes([], [], 600)).toEqual([]);
    expect(fitSplitSizes(['auto'], [], 600)).toEqual([]);
  });
});

describe('resizeSplitSizes', () => {
  it('偏移只改动相邻两个面板', () => {
    expect(resizeSplitSizes([300, 300], 0, 50, [panel(), panel()], 600)).toEqual([350, 250]);
    expect(resizeSplitSizes([200, 200, 200], 1, 30, [panel(), panel(), panel()], 600)).toEqual([
      200, 230, 170,
    ]);
  });

  it('默认 min=0 / max=Infinity 把偏移夹在可分配范围内', () => {
    expect(resizeSplitSizes([300, 300], 0, -400, [panel(), panel()], 600)).toEqual([0, 600]);
    expect(resizeSplitSizes([300, 300], 0, 400, [panel(), panel()], 600)).toEqual([600, 0]);
  });

  it('面板 max 限制偏移', () => {
    const panels = [panel({ max: 400 }), panel({ max: 500 })];
    expect(resizeSplitSizes([300, 300], 0, 200, panels, 600)).toEqual([400, 200]);
    expect(resizeSplitSizes([300, 300], 0, -400, panels, 600)).toEqual([100, 500]);
  });

  it('全局 panelSize 与百分比边界限制偏移', () => {
    expect(
      resizeSplitSizes([300, 300], 0, -500, [panel(), panel()], 600, { min: 100 }),
    ).toEqual([100, 500]);
    expect(
      resizeSplitSizes([300, 300], 0, -500, [panel({ min: '20%' }), panel()], 600),
    ).toEqual([120, 480]);
  });

  it('不修改入参数组', () => {
    const source = [300, 300];
    const next = resizeSplitSizes(source, 0, 50, [panel(), panel()], 600);
    expect(source).toEqual([300, 300]);
    expect(next).not.toBe(source);
  });

  it('越界 index 原样返回副本', () => {
    const source = [300, 300];
    expect(resizeSplitSizes(source, -1, 50, [panel(), panel()], 600)).toEqual([300, 300]);
    expect(resizeSplitSizes(source, 1, 50, [panel(), panel()], 600)).toEqual([300, 300]);
  });
});
