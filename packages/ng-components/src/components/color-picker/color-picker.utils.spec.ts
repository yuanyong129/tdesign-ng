import { describe, expect, it } from 'vitest';

import { TD_COLOR_USED_COLORS_MAX_SIZE } from './color-picker.types';
import type { RgbaColor } from './color-picker.types';
import {
  clamp,
  formatColor,
  hslToRgb,
  hsvToRgb,
  isSameColor,
  parseColor,
  pushRecentColor,
  rgbToHex,
  rgbToHex8,
  rgbToHsl,
  rgbToHsv,
  toColorObject,
  toCssColor,
} from './color-picker.utils';

const RED: RgbaColor = { r: 255, g: 0, b: 0, a: 1 };
const GREEN: RgbaColor = { r: 0, g: 128, b: 0, a: 1 };
const BLUE: RgbaColor = { r: 0, g: 0, b: 255, a: 1 };
const WHITE: RgbaColor = { r: 255, g: 255, b: 255, a: 1 };
const BLACK: RgbaColor = { r: 0, g: 0, b: 0, a: 1 };
const GRAY: RgbaColor = { r: 128, g: 128, b: 128, a: 1 };

describe('clamp', () => {
  it('限制在闭区间内，NaN 回落到最小值', () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-1, 0, 10)).toBe(0);
    expect(clamp(11, 0, 10)).toBe(10);
    expect(clamp(Number.NaN, 3, 9)).toBe(3);
    expect(clamp(0.5, 0, 1)).toBe(0.5);
  });
});

describe('parseColor', () => {
  it('解析 3 / 4 / 6 / 8 位 hex，4 与 8 位带透明度', () => {
    expect(parseColor('#fff')).toEqual({ r: 255, g: 255, b: 255, a: 1 });
    expect(parseColor('#FF0080')).toEqual({ r: 255, g: 0, b: 128, a: 1 });
    expect(parseColor('#abcd')).toEqual({ r: 170, g: 187, b: 204, a: 221 / 255 });
    const alpha = parseColor('#ff000080');
    expect(alpha?.r).toBe(255);
    expect(alpha?.a).toBeCloseTo(128 / 255, 6);
  });

  it('拒绝非法 hex / 空值与无法识别的字符串', () => {
    expect(parseColor('#ff')).toBeNull();
    expect(parseColor('#gggggg')).toBeNull();
    expect(parseColor('red')).toBeNull();
    expect(parseColor('')).toBeNull();
    expect(parseColor('   ')).toBeNull();
    expect(parseColor(null)).toBeNull();
    expect(parseColor(undefined)).toBeNull();
  });

  it('解析 rgb / rgba，支持百分比、逗号与斜杠分隔、通道钳制', () => {
    expect(parseColor('rgb(255, 0, 0)')).toEqual(RED);
    expect(parseColor('rgba(1, 2, 3, 0.25)')).toEqual({ r: 1, g: 2, b: 3, a: 0.25 });
    expect(parseColor('rgb(100% 0% 0%)')).toEqual(RED);
    expect(parseColor('rgb(300, -20, 128)')).toEqual({ r: 255, g: 0, b: 128, a: 1 });
    expect(parseColor('rgb(1, 2, 3 / 50%)')).toEqual({ r: 1, g: 2, b: 3, a: 0.5 });
    expect(parseColor('rgb(1, 2)')).toBeNull();
    expect(parseColor('rgba(0, 0, 0, 2)')).toEqual({ r: 0, g: 0, b: 0, a: 1 });
  });

  it('解析 hsl / hsla，色相取模、百分比钳制', () => {
    expect(parseColor('hsl(0, 100%, 50%)')).toEqual(RED);
    expect(parseColor('hsl(120, 100%, 25%)')).toEqual(GREEN);
    expect(parseColor('hsl(480, 100%, 50%)')).toEqual({ r: 0, g: 255, b: 0, a: 1 });
    expect(parseColor('hsla(240, 100%, 50%, 0.5)')).toEqual({ r: 0, g: 0, b: 255, a: 0.5 });
    expect(parseColor('hsl(0, 120%, 150%)')).toEqual(WHITE);
  });

  it('解析 hsv / hsva', () => {
    expect(parseColor('hsv(0, 100%, 100%)')).toEqual(RED);
    expect(parseColor('hsva(120, 100%, 100%, 0.5)')).toEqual({ r: 0, g: 255, b: 0, a: 0.5 });
  });

  it('函数名大小写不敏感', () => {
    expect(parseColor('RGB(255, 0, 0)')).toEqual(RED);
    expect(parseColor('HSL(120, 100%, 25%)')).toEqual(GREEN);
  });
});

describe('rgbToHsv / hsvToRgb', () => {
  it('三原色的 hsv 分量', () => {
    expect(rgbToHsv(RED)).toEqual({ h: 0, s: 100, v: 100 });
    expect(rgbToHsv(GREEN).h).toBe(120);
    expect(rgbToHsv(BLUE).h).toBe(240);
    expect(rgbToHsv({ r: 255, g: 255, b: 0, a: 1 }).h).toBe(60);
  });

  it('灰阶 / 黑 / 白没有色相与饱和度', () => {
    const gray = rgbToHsv(GRAY);
    expect(gray.h).toBe(0);
    expect(gray.s).toBe(0);
    expect(gray.v).toBeCloseTo(50.2, 1);
    expect(rgbToHsv(BLACK)).toEqual({ h: 0, s: 0, v: 0 });
    expect(rgbToHsv(WHITE)).toEqual({ h: 0, s: 0, v: 100 });
  });

  it('hsv 转 rgb，色相越界取模、s / v / alpha 钳制', () => {
    expect(hsvToRgb({ h: 0, s: 100, v: 100 })).toEqual(RED);
    expect(hsvToRgb({ h: 120, s: 100, v: 100 })).toEqual({ r: 0, g: 255, b: 0, a: 1 });
    expect(hsvToRgb({ h: 360, s: 100, v: 100 })).toEqual(RED);
    expect(hsvToRgb({ h: -60, s: 100, v: 100 })).toEqual({ r: 255, g: 0, b: 255, a: 1 });
    expect(hsvToRgb({ h: 0, s: 0, v: 100 })).toEqual(WHITE);
    expect(hsvToRgb({ h: 0, s: 150, v: 150 })).toEqual(RED);
    expect(hsvToRgb({ h: 0, s: 100, v: 100 }, 2).a).toBe(1);
    expect(hsvToRgb({ h: 0, s: 100, v: 100 }, -1).a).toBe(0);
  });

  it('rgb → hsv → rgb 往返保持原色（整数通道）', () => {
    for (const color of [RED, GREEN, BLUE, WHITE, BLACK, GRAY]) {
      expect(hsvToRgb(rgbToHsv(color))).toEqual(color);
    }
  });
});

describe('rgbToHsl / hslToRgb', () => {
  it('三原色与黑白灰的 hsl 分量', () => {
    expect(rgbToHsl(RED)).toEqual({ h: 0, s: 100, l: 50 });
    expect(rgbToHsl(GREEN).h).toBe(120);
    expect(rgbToHsl(BLUE).h).toBe(240);
    expect(rgbToHsl(WHITE)).toEqual({ h: 0, s: 0, l: 100 });
    expect(rgbToHsl(BLACK)).toEqual({ h: 0, s: 0, l: 0 });
    expect(rgbToHsl(GRAY).l).toBeCloseTo(50.2, 1);
  });

  it('hsl 转 rgb 与往返一致', () => {
    expect(hslToRgb(0, 100, 50)).toEqual(RED);
    expect(hslToRgb(120, 100, 25)).toEqual(GREEN);
    expect(hslToRgb(360, 100, 50)).toEqual(RED);
    expect(hslToRgb(0, 0, 100)).toEqual(WHITE);
    const hsl = rgbToHsl(GRAY);
    expect(hslToRgb(hsl.h, hsl.s, hsl.l)).toEqual(GRAY);
  });
});

describe('rgbToHex / rgbToHex8', () => {
  it('输出大写 6 位 hex，并对通道取整与钳制', () => {
    expect(rgbToHex({ r: 255, g: 0, b: 128, a: 1 })).toBe('#FF0080');
    expect(rgbToHex({ r: 254.6, g: -5, b: 300, a: 1 })).toBe('#FF00FF');
  });

  it('8 位 hex 使用四舍五入后的 alpha 通道', () => {
    expect(rgbToHex8({ r: 255, g: 0, b: 0, a: 0.5 })).toBe('#FF000080');
    expect(rgbToHex8({ r: 255, g: 0, b: 0, a: 1 })).toBe('#FF0000FF');
    expect(rgbToHex8({ r: 255, g: 0, b: 0, a: 0 })).toBe('#FF000000');
  });
});

describe('formatColor', () => {
  it('按格式输出 rgb / hex / hsl / hsv / cmyk / css', () => {
    expect(formatColor(RED, 'RGB')).toBe('rgb(255, 0, 0)');
    expect(formatColor(RED, 'RGBA')).toBe('rgba(255, 0, 0, 1)');
    expect(formatColor(RED, 'HEX')).toBe('#FF0000');
    expect(formatColor(RED, 'HSL')).toBe('hsl(0, 100%, 50%)');
    expect(formatColor(RED, 'HSV')).toBe('hsv(0, 100%, 100%)');
    expect(formatColor(RED, 'CMYK')).toBe('cmyk(0%, 100%, 100%, 0%)');
    expect(formatColor(BLACK, 'CMYK')).toBe('cmyk(0%, 0%, 0%, 100%)');
    expect(formatColor(RED, 'CSS')).toBe('rgb(255, 0, 0)');
  });

  it('enableAlpha 且 alpha < 1 时升级到带透明度的格式', () => {
    // alpha 仍为 1 时不升级格式
    expect(formatColor(RED, 'RGB', true)).toBe('rgb(255, 0, 0)');
    expect(formatColor({ ...RED, a: 0.5 }, 'RGB', true)).toBe('rgba(255, 0, 0, 0.5)');
    expect(formatColor({ ...RED, a: 0.5 }, 'HEX', true)).toBe('#FF000080');
    expect(formatColor({ ...RED, a: 0.5 }, 'HEX8', true)).toBe('#FF000080');
    expect(formatColor({ ...RED, a: 0.5 }, 'HEX8')).toBe('#FF0000FF');
    expect(formatColor({ ...RED, a: 0.5 }, 'HSLA', true)).toBe('hsla(0, 100%, 50%, 0.5)');
    expect(formatColor({ ...RED, a: 0.5 }, 'HSVA', true)).toBe('hsva(0, 100%, 100%, 0.5)');
    expect(formatColor({ ...RED, a: 0.5 }, 'CSS', true)).toBe('rgba(255, 0, 0, 0.5)');
  });

  it('enableAlpha=false 时忽略透明度', () => {
    expect(formatColor({ ...RED, a: 0.5 }, 'HEX')).toBe('#FF0000');
    expect(formatColor({ ...RED, a: 0.5 }, 'RGB')).toBe('rgb(255, 0, 0)');
  });

  it('alpha 文案最多两位小数', () => {
    expect(formatColor({ ...RED, a: 1 / 3 }, 'RGBA', true)).toBe('rgba(255, 0, 0, 0.33)');
  });

  it('未知格式回落到 hex', () => {
    expect(formatColor(RED, 'UNKNOWN' as never)).toBe('#FF0000');
  });
});

describe('toColorObject', () => {
  it('一次性给出 css / hex / hex8 / hsl(a) / hsv(a) / rgb(a) 与 hsv 分量', () => {
    const object = toColorObject(RED);
    expect(object.alpha).toBe(1);
    expect(object.css).toBe('rgb(255, 0, 0)');
    expect(object.hex).toBe('#FF0000');
    expect(object.hex8).toBe('#FF0000FF');
    expect(object.rgb).toBe('rgb(255, 0, 0)');
    expect(object.rgba).toBe('rgba(255, 0, 0, 1)');
    expect(object.hsl).toBe('hsl(0, 100%, 50%)');
    expect(object.hsla).toBe('hsla(0, 100%, 50%, 1)');
    expect(object.hsv).toBe('hsv(0, 100%, 100%)');
    expect(object.hsva).toBe('hsva(0, 100%, 100%, 1)');
    expect(object.saturation).toBe(100);
    expect(object.value).toBe(100);
    expect(object.isGradient).toBe(false);
    expect(object.linearGradient).toBeUndefined();
  });

  it('enableAlpha 时 alpha 与 hex8 / rgba 跟随透明度', () => {
    const object = toColorObject({ ...RED, a: 0.5 }, 'RGB', true);
    expect(object.alpha).toBe(0.5);
    expect(object.hex8).toBe('#FF000080');
    expect(object.rgba).toBe('rgba(255, 0, 0, 0.5)');
    expect(object.css).toBe('rgba(255, 0, 0, 0.5)');
  });
});

describe('isSameColor', () => {
  it('按 8 位通道取整比较，alpha 允许 0.005 以内的误差', () => {
    expect(isSameColor(RED, { r: 255.4, g: 0.2, b: -0.4, a: 1 })).toBe(true);
    expect(isSameColor(RED, { r: 254, g: 0, b: 0, a: 1 })).toBe(false);
    expect(isSameColor(RED, { ...RED, a: 1.004 })).toBe(true);
    expect(isSameColor(RED, { ...RED, a: 0.9 })).toBe(false);
  });
});

describe('pushRecentColor', () => {
  it('插入头部、大小写去重并保留最新写法', () => {
    expect(pushRecentColor(['b', 'a'], 'c')).toEqual(['c', 'b', 'a']);
    expect(pushRecentColor(['#FFF', '#aaa'], '#fff')).toEqual(['#fff', '#aaa']);
    expect(pushRecentColor(['#abc'], '  #abc  ')).toEqual(['#abc']);
  });

  it('空字符串返回原数组，超过上限时截断', () => {
    const list = ['a'];
    expect(pushRecentColor(list, '   ')).toBe(list);
    const long = Array.from({ length: TD_COLOR_USED_COLORS_MAX_SIZE + 10 }, (_, index) => `#${index}`);
    const next = pushRecentColor(long, '#new');
    expect(next).toHaveLength(TD_COLOR_USED_COLORS_MAX_SIZE);
    expect(next[0]).toBe('#new');
  });
});

describe('toCssColor', () => {
  it('合法颜色原样返回，渐变不解析直接放行', () => {
    expect(toCssColor('#fff')).toBe('#fff');
    expect(toCssColor('rgb(1, 2, 3)')).toBe('rgb(1, 2, 3)');
    expect(toCssColor('linear-gradient(90deg, #000, #fff)')).toBe('linear-gradient(90deg, #000, #fff)');
  });

  it('空值与非法值使用 fallback', () => {
    expect(toCssColor(undefined)).toBe('transparent');
    expect(toCssColor(null, 'red')).toBe('red');
    expect(toCssColor('not-a-color', 'red')).toBe('red');
    expect(toCssColor('', 'blue')).toBe('blue');
  });
});
