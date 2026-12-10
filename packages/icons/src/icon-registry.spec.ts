import { describe, expect, it } from 'vitest';

import {
  clearTDesignIconCache,
  getRegisteredIconNames,
  hasTDesignIcon,
  readIconCache,
  registerTDesignIcons,
  resolveTDesignIcon,
  writeIconCache,
} from './icon-registry';

const source = (content: string) => ({ viewBox: '0 0 24 24', content });

/** 测试用的假 SVG 节点：注册表只缓存引用，不依赖 DOM。 */
const fakeSvg = { nodeName: 'svg' } as unknown as SVGSVGElement;

describe('icon registry', () => {
  it('默认包含 curated 图标', () => {
    const add = resolveTDesignIcon('add');
    expect(add?.viewBox).toBe('0 0 24 24');
    expect(typeof add?.content).toBe('string');
    expect(hasTDesignIcon('add')).toBe(true);
    expect(hasTDesignIcon('add-rectangle')).toBe(true);
    expect(hasTDesignIcon('caret-down')).toBe(true);
    expect(hasTDesignIcon('__missing__')).toBe(false);
    expect(resolveTDesignIcon('__missing__')).toBeUndefined();
  });

  it('注册新图标后可以解析，并出现在名字列表里', () => {
    registerTDesignIcons({ 'custom-star': source('<path d="M0 0" />') });
    expect(resolveTDesignIcon('custom-star')).toEqual(source('<path d="M0 0" />'));
    expect(getRegisteredIconNames()).toContain('custom-star');
  });

  it('同名图标以后注册的为准', () => {
    registerTDesignIcons({ 'custom-override': source('<path d="old" />') });
    registerTDesignIcons({ 'custom-override': source('<path d="new" />') });
    expect(resolveTDesignIcon('custom-override')?.content).toBe('<path d="new" />');
  });

  it('重复注册同一份数据是幂等的', () => {
    const icons = { 'custom-idempotent': source('<path d="once" />') };
    registerTDesignIcons(icons);
    const namesAfterFirst = getRegisteredIconNames().length;
    registerTDesignIcons(icons);
    expect(getRegisteredIconNames().length).toBe(namesAfterFirst);
    expect(getRegisteredIconNames().filter((name) => name === 'custom-idempotent')).toHaveLength(1);
  });

  it('注册同名图标会清掉该名字的解析缓存', () => {
    registerTDesignIcons({ 'custom-cache': source('<path d="v1" />') });
    writeIconCache('custom-cache', fakeSvg);
    expect(readIconCache('custom-cache')).toBe(fakeSvg);

    registerTDesignIcons({ 'custom-cache': source('<path d="v2" />') });
    expect(readIconCache('custom-cache')).toBeUndefined();
    expect(resolveTDesignIcon('custom-cache')?.content).toBe('<path d="v2" />');
  });

  it('注册新名字不会清掉其它名字的缓存', () => {
    writeIconCache('custom-keep', fakeSvg);
    registerTDesignIcons({ 'custom-other': source('<path d="x" />') });
    expect(readIconCache('custom-keep')).toBe(fakeSvg);
  });

  it('可以按名字或整体清空缓存', () => {
    writeIconCache('cache-a', fakeSvg);
    writeIconCache('cache-b', fakeSvg);
    clearTDesignIconCache('cache-a');
    expect(readIconCache('cache-a')).toBeUndefined();
    expect(readIconCache('cache-b')).toBe(fakeSvg);

    clearTDesignIconCache();
    expect(readIconCache('cache-b')).toBeUndefined();
  });

  it('忽略空值与不完整图标源', () => {
    const before = getRegisteredIconNames().length;
    registerTDesignIcons({
      'bad-empty': null as never,
      'bad-viewbox': { content: '<path />' } as never,
      'bad-content': { viewBox: '0 0 24 24' } as never,
    });
    expect(getRegisteredIconNames().length).toBe(before);
    expect(hasTDesignIcon('bad-empty')).toBe(false);
    expect(hasTDesignIcon('bad-viewbox')).toBe(false);
    expect(hasTDesignIcon('bad-content')).toBe(false);
  });

  it('registerTDesignIcons(null/undefined) 是空操作', () => {
    const before = getRegisteredIconNames().length;
    registerTDesignIcons(null);
    registerTDesignIcons(undefined);
    expect(getRegisteredIconNames().length).toBe(before);
  });

  it('名字列表按字母序返回', () => {
    registerTDesignIcons({
      'zeta-icon': source('<path d="z" />'),
      'alpha-icon': source('<path d="a" />'),
    });
    const names = getRegisteredIconNames();
    expect(names).toEqual([...names].sort());
  });
});
