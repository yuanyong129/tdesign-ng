import { describe, expect, it } from 'vitest';

import zhCN from '../../locale/zh_CN';
import enUS from '../../locale/en_US';
import { formatConfigText, mergeGlobalConfig } from './config-provider.service';
import type { TGlobalConfig } from './config-provider.types';

describe('formatConfigText', () => {
  it('按 count 选择单复数变体并替换占位符', () => {
    const template = 'no items | 1 item | {count} items';
    expect(formatConfigText(template, { count: 0 })).toBe('no items');
    expect(formatConfigText(template, { count: 1 })).toBe('1 item');
    expect(formatConfigText(template, { count: 12 })).toBe('12 items');
    expect(formatConfigText('{size} 条/页', { size: 20 })).toBe('20 条/页');
  });

  it('支持函数形式、空值与未匹配的占位符', () => {
    expect(formatConfigText((values) => `n=${values['count']}`, { count: 2 })).toBe('n=2');
    expect(formatConfigText(undefined, { count: 1 })).toBe('');
    expect(formatConfigText('{unknown}', {})).toBe('{unknown}');
  });
});

describe('mergeGlobalConfig', () => {
  it('嵌套对象逐层合并，数组与标量整体替换', () => {
    const merged = mergeGlobalConfig(zhCN, enUS);
    expect(merged.datePicker?.confirm).toBe('Confirm');
    expect(merged.datePicker?.weekdays?.[0]).toBe('Mon');
    expect(merged.pagination?.page).toBe('');
    // 覆盖包里没有的 section 保留基础语言包
    expect(merged.upload?.progress?.successText).toBe('Success');
  });

  it('undefined 不覆盖基础值，且不修改输入对象', () => {
    const base: TGlobalConfig = { table: { empty: '暂无数据', confirmText: '确认' } };
    const merged = mergeGlobalConfig(base, { table: { empty: undefined } });
    expect(merged.table?.empty).toBe('暂无数据');
    expect(merged.table?.confirmText).toBe('确认');
    expect(base.table?.empty).toBe('暂无数据');
  });

  it('空覆盖直接返回基础语言包（默认 zhCN 文案）', () => {
    const merged = mergeGlobalConfig(zhCN, undefined);
    expect(merged.datePicker?.placeholder?.date).toBe('请选择日期');
    expect(merged.timePicker?.now).toBe('此刻');
    expect(merged.table?.empty).toBe('暂无数据');
  });
});
