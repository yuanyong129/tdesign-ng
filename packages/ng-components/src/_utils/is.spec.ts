import { describe, expect, it } from 'vitest';

import { cn } from './class-name';
import { isArray, isBoolean, isDate, isNull, isNumber, isObject, isPromise, isRegExp, isString } from './is';

describe('cn', () => {
  it('拼接待真值的字符串与数字', () => {
    expect(cn('a', 1, 'b')).toBe('a 1 b');
  });

  it('跳过假值', () => {
    expect(cn('a', null, undefined, false, '', 0)).toBe('a');
  });

  it('展开数组并递归处理对象键', () => {
    expect(cn(['a', ['b']], { c: true, d: false, e: 1 })).toBe('a b c e');
  });

  it('没有入参时返回空串', () => {
    expect(cn()).toBe('');
  });
});

describe('is', () => {
  it('区分基础类型', () => {
    expect(isArray([])).toBe(true);
    expect(isArray({})).toBe(false);
    expect(isBoolean(false)).toBe(true);
    expect(isString('')).toBe(true);
    expect(isNumber(1)).toBe(true);
    expect(isNumber(Number.NaN)).toBe(false);
    expect(isNull(null)).toBe(true);
    expect(isObject({})).toBe(true);
    expect(isObject([])).toBe(false);
    expect(isDate(new Date())).toBe(true);
    expect(isRegExp(/a/)).toBe(true);
  });

  it('识别 Promise', () => {
    expect(isPromise(Promise.resolve(1))).toBe(true);
    expect(isPromise({ then() {} })).toBe(false);
  });
});
