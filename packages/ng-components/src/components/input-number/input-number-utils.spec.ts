import { describe, expect, it } from 'vitest';

import {
  addNumber,
  canAddNumber,
  canInputNumber,
  canReduceNumber,
  canSetValue,
  compareNumber,
  formatThousandths,
  formatUnCompleteNumber,
  getMaxOrMinValidateResult,
  getStepValue,
  isInputNumber,
  putInRangeNumber,
  resolveBlurClamp,
  subtractNumber,
  toFixedNumber,
} from './input-number-utils';

describe('isInputNumber', () => {
  it('接受整数、小数、正负号与科学计数法', () => {
    expect(isInputNumber('1')).toBe(true);
    expect(isInputNumber('-1.5')).toBe(true);
    expect(isInputNumber('.5')).toBe(true);
    expect(isInputNumber('-.5')).toBe(true);
    expect(isInputNumber('+1')).toBe(true);
    expect(isInputNumber('1e3')).toBe(true);
    expect(isInputNumber('1E-3')).toBe(true);
    expect(isInputNumber(42)).toBe(true);
  });

  it('拒绝空串、纯符号、不完整小数与非数字', () => {
    expect(isInputNumber('')).toBe(false);
    expect(isInputNumber('.')).toBe(false);
    expect(isInputNumber('1.')).toBe(false);
    expect(isInputNumber('abc')).toBe(false);
    expect(isInputNumber('1 2')).toBe(false);
    expect(isInputNumber('0x10')).toBe(false);
    expect(isInputNumber(Number.NaN)).toBe(false);
  });
});

describe('compareNumber', () => {
  it('普通模式按数值比较', () => {
    expect(compareNumber(1, 2)).toBeLessThan(0);
    expect(compareNumber(2, 1)).toBeGreaterThan(0);
    expect(compareNumber(1, 1)).toBe(0);
    expect(compareNumber('1.5', 1.5)).toBe(0);
  });

  it('largeNumber 模式按字符串精确比较，避免超过 2^53 的精度丢失', () => {
    expect(compareNumber('9007199254740993', '9007199254740992', true)).toBeGreaterThan(0);
    // 普通 Number 比较在同样输入下会认为相等
    expect(compareNumber('9007199254740993', '9007199254740992', false)).toBe(0);
    expect(compareNumber('1.10', '1.1', true)).toBe(0);
    expect(compareNumber('0.1', '0.2', true)).toBeLessThan(0);
  });

  it('largeNumber 遇到非法字符串时回退 Number 比较', () => {
    expect(Number.isNaN(compareNumber('a', 'b', true))).toBe(true);
  });
});

describe('addNumber / subtractNumber', () => {
  it('普通模式规避浮点误差', () => {
    expect(addNumber(0.1, 0.2)).toBe(0.3);
    expect(subtractNumber(0.3, 0.1)).toBe(0.2);
    expect(addNumber(1.005, 0.995)).toBe(2);
    expect(subtractNumber(1, 2)).toBe(-1);
  });

  it('largeNumber 模式用 BigInt 精确运算并返回字符串', () => {
    expect(addNumber('9007199254740993', '1', true)).toBe('9007199254740994');
    expect(addNumber('0.1', '0.2', true)).toBe('0.3');
    expect(addNumber('1.5', '2.25', true)).toBe('3.75');
    expect(subtractNumber('1', '0.9', true)).toBe('0.1');
    expect(subtractNumber('0', '1', true)).toBe('-1');
  });

  it('largeNumber 遇到非法值时回退 Number 计算', () => {
    expect(Number.isNaN(addNumber('a', 1, true))).toBe(true);
  });
});

describe('toFixedNumber', () => {
  it('数字形式按四舍五入保留小数位', () => {
    expect(toFixedNumber(1.234, 2)).toBe('1.23');
    expect(toFixedNumber(1.235, 2)).toBe('1.24');
    expect(toFixedNumber(1.239, 2)).toBe('1.24');
    expect(toFixedNumber(1.005, 2)).toBe('1.01');
    expect(toFixedNumber(-1.235, 2)).toBe('-1.24');
    expect(toFixedNumber(2.5, 0)).toBe('3');
  });

  it('小数位不足时补零，省略配置时原样输出', () => {
    expect(toFixedNumber(1.2, 3)).toBe('1.200');
    expect(toFixedNumber(1.2, 0)).toBe('1');
    expect(toFixedNumber(1.2)).toBe('1.2');
  });

  it('对象形式 enableRound=false 时直接截断', () => {
    expect(toFixedNumber(1.239, { places: 2, enableRound: false })).toBe('1.23');
    expect(toFixedNumber(1.2, { places: 2, enableRound: false })).toBe('1.20');
    expect(toFixedNumber(1.6, { places: -1, enableRound: true })).toBe('2');
  });

  it('非法输入原样返回', () => {
    expect(toFixedNumber('abc', 2)).toBe('abc');
  });
});

describe('canAddNumber / canReduceNumber', () => {
  it('空值视为可继续加减，到边界返回 false', () => {
    expect(canAddNumber(undefined, 5)).toBe(true);
    expect(canAddNumber('', 5)).toBe(true);
    expect(canAddNumber(0, 5)).toBe(true);
    expect(canAddNumber(5, 5)).toBe(false);
    expect(canReduceNumber(undefined, 0)).toBe(true);
    expect(canReduceNumber(0, 0)).toBe(false);
    expect(canReduceNumber(1, 0)).toBe(true);
  });

  it('largeNumber 且字符串输入时按精确比较', () => {
    expect(canAddNumber('9007199254740992', '9007199254740993', true)).toBe(true);
    expect(canAddNumber('9007199254740993', '9007199254740993', true)).toBe(false);
    expect(canReduceNumber('9007199254740993', '9007199254740992', true)).toBe(true);
  });
});

describe('putInRangeNumber', () => {
  it('空值返回 undefined，非法值回落到 lastValue', () => {
    expect(putInRangeNumber('', { max: 10, min: 0 })).toBeUndefined();
    expect(putInRangeNumber(undefined, { max: 10, min: 0 })).toBeUndefined();
    expect(putInRangeNumber('abc', { max: 10, min: 0, lastValue: 3 })).toBe(3);
  });

  it('普通模式夹到 [min, max]，0 不会被当作空值', () => {
    expect(putInRangeNumber(-5, { max: 10, min: 0 })).toBe(0);
    expect(putInRangeNumber(15, { max: 10, min: 0 })).toBe(10);
    expect(putInRangeNumber(5, { max: 10, min: 0 })).toBe(5);
    expect(putInRangeNumber(0, { max: 10, min: 1 })).toBe(1);
  });

  it('largeNumber 模式返回字符串边界值', () => {
    expect(putInRangeNumber('15', { max: '10', min: '0', largeNumber: true })).toBe('10');
    expect(putInRangeNumber('-1', { max: '10', min: '0', largeNumber: true })).toBe('0');
    expect(putInRangeNumber('5', { max: '10', min: '0', largeNumber: true })).toBe('5');
  });
});

describe('getMaxOrMinValidateResult', () => {
  it('返回超出上界 / 低于下界 / undefined', () => {
    expect(getMaxOrMinValidateResult({ value: 11, max: 10, min: 0 })).toBe('exceed-maximum');
    expect(getMaxOrMinValidateResult({ value: -1, max: 10, min: 0 })).toBe('below-minimum');
    expect(getMaxOrMinValidateResult({ value: 5, max: 10, min: 0 })).toBeUndefined();
    expect(getMaxOrMinValidateResult({ value: undefined, max: 10, min: 0 })).toBeUndefined();
    expect(getMaxOrMinValidateResult({ value: '', max: 10, min: 0 })).toBeUndefined();
  });

  it('largeNumber 模式按精确比较', () => {
    expect(
      getMaxOrMinValidateResult({
        value: '9007199254740993',
        max: '9007199254740992',
        min: '0',
        largeNumber: true,
      }),
    ).toBe('exceed-maximum');
  });
});

describe('resolveBlurClamp', () => {
  it('below-minimum 且值非空时夹到 min：普通数字与 largeNumber 字符串都生效', () => {
    expect(resolveBlurClamp(5, { min: 10, max: 100 })).toBe(10);
    expect(resolveBlurClamp(-3, { min: 0, max: 100 })).toBe(0);
    // 官方 1.21.0：largeNumber 模式下值是字符串，below-minimum 只要非空就夹到 min（不再被 isValidNumber 拦掉）
    expect(resolveBlurClamp('5', { min: '10', max: '100', largeNumber: true })).toBe('10');
    expect(
      resolveBlurClamp('5', { min: '100000000000000000', max: '900000000000000000', largeNumber: true }),
    ).toBe('100000000000000000');
  });

  it('exceed-maximum 夹到 max（大数模式按精确比较）', () => {
    expect(resolveBlurClamp(150, { min: 0, max: 100 })).toBe(100);
    expect(
      resolveBlurClamp('9007199254740993', { min: '0', max: '9007199254740992', largeNumber: true }),
    ).toBe('9007199254740992');
  });

  it('空值不夹取，区间内或无法比较时返回 null', () => {
    expect(resolveBlurClamp('', { min: '10', max: '100', largeNumber: true })).toBeNull();
    expect(resolveBlurClamp('', { min: 10, max: 100 })).toBeNull();
    expect(resolveBlurClamp(undefined, { min: 10, max: 100 })).toBeNull();
    expect(resolveBlurClamp(50, { min: 10, max: 100 })).toBeNull();
    expect(resolveBlurClamp('50', { min: '10', max: '100', largeNumber: true })).toBeNull();
    expect(resolveBlurClamp('-', { min: 10, max: 100 })).toBeNull();
  });
});

describe('getStepValue', () => {
  it('步长非正时原样返回 lastValue', () => {
    expect(getStepValue({ op: 'add', step: 0, lastValue: 3, max: 10, min: 0 })).toBe(3);
    expect(getStepValue({ op: 'reduce', step: -1, lastValue: 3, max: 10, min: 0 })).toBe(3);
  });

  it('按步长加减，lastValue 为空时夹进范围', () => {
    expect(getStepValue({ op: 'add', step: 2, lastValue: 1, max: 10, min: 0 })).toBe(3);
    expect(getStepValue({ op: 'reduce', step: 2, lastValue: 3, max: 10, min: 0 })).toBe(1);
    expect(getStepValue({ op: 'add', step: 10, lastValue: undefined, max: 5, min: 0 })).toBe(5);
    expect(getStepValue({ op: 'add', step: '0.1', lastValue: 0.2, max: 1, min: 0 })).toBe(0.3);
  });

  it('lastValue 已存在时不做范围钳制（与上游一致）', () => {
    expect(getStepValue({ op: 'reduce', step: 1, lastValue: 0, max: 10, min: 0 })).toBe(-1);
  });

  it('largeNumber 模式返回字符串', () => {
    expect(
      getStepValue({ op: 'add', step: '0.1', lastValue: '0.2', max: '1', min: '0', largeNumber: true }),
    ).toBe('0.3');
  });
});

describe('canInputNumber', () => {
  it('空值合法，00 开头 / 空白 / 多个小数点或 e 非法', () => {
    expect(canInputNumber('')).toBe(true);
    expect(canInputNumber(null)).toBe(true);
    expect(canInputNumber(undefined)).toBe(true);
    expect(canInputNumber('00')).toBe(false);
    expect(canInputNumber('00.1')).toBe(false);
    expect(canInputNumber('1 2')).toBe(false);
    expect(canInputNumber('1.2.3')).toBe(false);
    expect(canInputNumber('1e2e3')).toBe(false);
  });

  it('允许输入过程中的特殊结尾字符', () => {
    expect(canInputNumber('-')).toBe(true);
    expect(canInputNumber('.')).toBe(true);
    expect(canInputNumber('1.')).toBe(true);
    expect(canInputNumber('1e')).toBe(true);
    expect(canInputNumber('1e+')).toBe(true);
    expect(canInputNumber('abc')).toBe(false);
  });

  it('科学计数法与符号位置校验', () => {
    expect(canInputNumber('1e+2')).toBe(true);
    expect(canInputNumber('1e-2')).toBe(true);
    expect(canInputNumber('1-2')).toBe(false);
    expect(canInputNumber('-1')).toBe(true);
    expect(canInputNumber('+1')).toBe(true);
  });
});

describe('canSetValue', () => {
  it('NaN 不可写，空 lastValue 时只接受非空值', () => {
    expect(canSetValue(Number.NaN, 1)).toBe(false);
    expect(canSetValue('abc', 1)).toBe(false);
    expect(canSetValue(1, undefined)).toBe(true);
    expect(canSetValue('', undefined)).toBe(false);
  });

  it('清空总是可写，相同数值不重复写', () => {
    expect(canSetValue('', 1)).toBe(true);
    expect(canSetValue(1, 1)).toBe(false);
    expect(canSetValue('1.0', 1)).toBe(false);
    expect(canSetValue(2, 1)).toBe(true);
  });
});

describe('formatThousandths', () => {
  it('去掉合法千分位，其他字符串原样返回', () => {
    expect(formatThousandths('1,234')).toBe('1234');
    expect(formatThousandths('1,234,567.89')).toBe('1234567.89');
    expect(formatThousandths('-1,234.56')).toBe('-1234.56');
    expect(formatThousandths('+1,000')).toBe('+1000');
    expect(formatThousandths('1234')).toBe('1234');
    expect(formatThousandths('1,23')).toBe('1,23');
    expect(formatThousandths('')).toBe('');
  });
});

describe('formatUnCompleteNumber', () => {
  it('空值 / 无数字返回 undefined，去掉输入中的悬空符号', () => {
    expect(formatUnCompleteNumber('')).toBeUndefined();
    expect(formatUnCompleteNumber(null)).toBeUndefined();
    expect(formatUnCompleteNumber(undefined)).toBeUndefined();
    expect(formatUnCompleteNumber('abc')).toBeUndefined();
    expect(formatUnCompleteNumber('.')).toBeUndefined();
    expect(formatUnCompleteNumber('1.')).toBe(1);
    expect(formatUnCompleteNumber('1e')).toBe(1);
    expect(formatUnCompleteNumber('-1')).toBe(-1);
    expect(formatUnCompleteNumber('001')).toBe(1);
  });

  it('按小数位配置格式化，isToFixed 决定返回字符串还是数字', () => {
    expect(formatUnCompleteNumber('1.239', { decimalPlaces: 2 })).toBe(1.24);
    expect(formatUnCompleteNumber('1.2', { decimalPlaces: 2, isToFixed: true })).toBe('1.20');
    expect(formatUnCompleteNumber('1.2', { decimalPlaces: 2 })).toBe(1.2);
    expect(formatUnCompleteNumber('1.2', { largeNumber: true, decimalPlaces: 2 })).toBe('1.20');
  });
});
