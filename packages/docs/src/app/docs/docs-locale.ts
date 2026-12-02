import { DOCUMENT } from '@angular/common';
import { computed, effect, inject, Injectable, signal } from '@angular/core';

/** 文档站当前支持的语言。 */
export type DocsLang = 'zh' | 'en';

/** 与 index.html 首屏内联脚本里的 key 保持一致。 */
export const DOCS_LANG_KEY = 'tdesign-docs-locale';

function readInitialLang(): DocsLang {
  try {
    const stored = localStorage.getItem(DOCS_LANG_KEY);
    if (stored === 'zh' || stored === 'en') return stored;
  } catch {
    // 隐私模式下 localStorage 可能不可用，按中文处理
  }
  return 'zh';
}

/**
 * 文档站语言状态。
 *
 * 只负责「外壳」的语言：侧边栏名称、搜索、TOC、页脚、翻页和 API 表说明列。
 * 组件页面正文（标题/说明/demo 文案）由页面 owner 维护，C1 批不翻译。
 *
 * 语言落 localStorage，并同步 `<html lang>`；index.html 里还有一段首屏内联脚本，
 * 保证深层链接第一次渲染时 `lang` 就已经正确。
 */
@Injectable({ providedIn: 'root' })
export class DocsLocale {
  private readonly document = inject(DOCUMENT);

  readonly lang = signal<DocsLang>(readInitialLang());
  readonly isEn = computed(() => this.lang() === 'en');

  constructor() {
    effect(() => {
      const lang = this.lang();
      this.document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
      try {
        localStorage.setItem(DOCS_LANG_KEY, lang);
      } catch {
        // 忽略隐私模式下的写入失败
      }
    });
  }

  set(lang: DocsLang): void {
    this.lang.set(lang);
  }

  toggle(): void {
    this.lang.set(this.lang() === 'en' ? 'zh' : 'en');
  }
}
