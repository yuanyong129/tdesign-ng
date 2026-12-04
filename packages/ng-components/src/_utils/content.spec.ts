import type { TemplateRef } from '@angular/core';
import { describe, expect, it } from 'vitest';

import { contentText, isContentEmpty, isTemplateContent } from './content';

/** 模拟模板引用：isTemplateContent 用鸭子类型判断，不依赖 instanceof。 */
function fakeTemplate(): TemplateRef<unknown> {
  return { createEmbeddedView: () => ({}) } as unknown as TemplateRef<unknown>;
}

describe('isTemplateContent', () => {
  it('识别带 createEmbeddedView 的对象（跨运行时副本也成立）', () => {
    expect(isTemplateContent(fakeTemplate())).toBe(true);
  });

  it('字符串 / 数字 / null / 普通对象都不算模板', () => {
    expect(isTemplateContent('text')).toBe(false);
    expect(isTemplateContent(0)).toBe(false);
    expect(isTemplateContent(null)).toBe(false);
    expect(isTemplateContent(undefined)).toBe(false);
    expect(isTemplateContent({})).toBe(false);
    expect(isTemplateContent({ createEmbeddedView: 'not-a-function' })).toBe(false);
  });
});

describe('isContentEmpty', () => {
  it('undefined / null / 空串算空', () => {
    expect(isContentEmpty(undefined)).toBe(true);
    expect(isContentEmpty(null)).toBe(true);
    expect(isContentEmpty('')).toBe(true);
  });

  it('非空字符串与模板内容不算空', () => {
    expect(isContentEmpty('x')).toBe(false);
    expect(isContentEmpty('   ')).toBe(false);
    expect(isContentEmpty(fakeTemplate())).toBe(false);
  });
});

describe('contentText', () => {
  it('字符串原样返回，模板与空值降级为空串（供 aria-label 等场景）', () => {
    expect(contentText('hello')).toBe('hello');
    expect(contentText('  padded  ')).toBe('  padded  ');
    expect(contentText('')).toBe('');
    expect(contentText(fakeTemplate())).toBe('');
    expect(contentText(undefined)).toBe('');
    expect(contentText(null)).toBe('');
  });
});
