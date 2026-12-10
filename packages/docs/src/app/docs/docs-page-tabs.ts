import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  inject,
} from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { DocsLocale } from './docs-locale';
import { DOCS_GUIDES, DOCS_NAV } from './nav';

type Panel = 'demo' | 'api' | 'guide';

/** 全部文档路由；没有 demo / API 的页面（快速开始、更新日志等）不会真正渲染 tab。 */
const TAB_ROUTES = new Set([...DOCS_NAV, ...DOCS_GUIDES].map((item) => item.path));

/**
 * 「示例 / API / 指南」分段 tab 的外壳级试点。
 *
 * 不修改页面模板：路由渲染后按 DOM 结构给 `.docs-page` 的直接子节点标
 * `data-docs-panel`，再把 tab 条插到 lead 后面；CSS 只显示当前分段。
 * 对全部文档路由启用；没有 demo/API 的页面自动跳过。
 *
 * 为什么用普通 DOM 而不是 Angular 模板：tab 条必须插进页面内部（lead 之后），
 * 而页面是懒加载组件；直接移动 Angular 宿主要冒路由销毁时节点被移除的风险。
 */
@Component({
  selector: 'docs-page-tabs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '',
  styles: `
    :host {
      display: none;
    }
  `,
})
export class DocsPageTabs {
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
  private readonly locale = inject(DocsLocale);
  private readonly destroyRef = inject(DestroyRef);

  private page: HTMLElement | null = null;
  private bar: HTMLElement | null = null;
  private frame = 0;
  private active: Panel = 'demo';

  constructor() {
    afterNextRender(() => this.scheduleBuild());
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe(() => {
      this.active = 'demo';
      this.scheduleBuild();
    });

    // 语言切换后重建 tab 文案
    effect(() => {
      this.locale.lang();
      this.scheduleBuild();
    });

    const onActivate = (event: Event) => {
      const panel = (event as CustomEvent<{ panel?: Panel }>).detail?.panel;
      if (panel) this.setActive(panel);
    };
    const onHashChange = () => this.activateFromHash();

    this.document.addEventListener('docs-tabs-activate', onActivate);
    window.addEventListener('hashchange', onHashChange);
    this.destroyRef.onDestroy(() => {
      cancelAnimationFrame(this.frame);
      this.document.removeEventListener('docs-tabs-activate', onActivate);
      window.removeEventListener('hashchange', onHashChange);
      this.cleanup();
    });
  }

  /** 等懒加载页面挂载后再分组；非试点路由直接清理。 */
  private scheduleBuild(): void {
    cancelAnimationFrame(this.frame);
    const path = this.router.url.split('?')[0].split('#')[0];
    if (!TAB_ROUTES.has(path)) {
      this.cleanup();
      return;
    }

    let attempts = 0;
    const tick = () => {
      const page = this.document.querySelector<HTMLElement>('.docs-page');
      // 只有同时有示例和 API 的页面才需要分段；Icon 页有示例但没有 TIcon API 表，不显示空 API tab。
      if (page?.querySelector('.demo') && page.querySelector('.api-table__scroll')) {
        this.build(page);
        return;
      }
      if (++attempts < 180) this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  private build(page: HTMLElement): void {
    this.cleanup();
    this.page = page;

    const children = Array.from(page.children) as HTMLElement[];
    const headerEnd = children.findIndex((child) =>
      child.classList.contains('docs-page__lead'),
    );
    const apiStart = children.findIndex((child) => {
      if (!child.classList.contains('docs-section__title')) return false;
      return child.id.endsWith('-api') || child.textContent?.trim().toLowerCase() === 'api';
    });

    children.forEach((child, index) => {
      if (child === this.bar) return;
      if (child.classList.contains('docs-page__title') || child.classList.contains('docs-page__lead')) return;
      if (child.classList.contains('docs-page__nav')) return;
      if (child.tagName === 'DOCS-PAGE-NAV') return;

      let panel: Panel = 'demo';
      if (apiStart >= 0 && index >= apiStart) panel = 'api';
      if (child.id.endsWith('-guide') || child.classList.contains('docs-page__guide')) panel = 'guide';
      child.setAttribute('data-docs-panel', panel);
    });

    const hasGuide = Boolean(page.querySelector('[data-docs-panel="guide"]'));
    page.setAttribute('data-docs-tabs', '');
    page.setAttribute('data-docs-active', this.active);

    const bar = this.createBar(hasGuide);
    const header = headerEnd >= 0 ? children[headerEnd] : children.find((child) => child.classList.contains('docs-page__title'));
    if (header?.parentElement === page) {
      header.insertAdjacentElement('afterend', bar);
    } else {
      page.insertBefore(bar, page.firstChild);
    }
    this.bar = bar;

    this.activateFromHash();
    this.setActive(this.active);
  }

  private createBar(hasGuide: boolean): HTMLElement {
    const bar = this.document.createElement('div');
    bar.className = 'docs-page-tabs';
    bar.setAttribute('role', 'tablist');
    bar.setAttribute('aria-label', this.locale.isEn() ? 'Page sections' : '页面分区');

    const tabs: { panel: Panel; label: string }[] = [
      { panel: 'demo', label: this.locale.isEn() ? 'Examples' : '示例' },
      { panel: 'api', label: 'API' },
    ];
    if (hasGuide) tabs.push({ panel: 'guide', label: this.locale.isEn() ? 'Guide' : '指南' });

    for (const tab of tabs) {
      const button = this.document.createElement('button');
      button.type = 'button';
      button.className = 'docs-page-tabs__tab';
      button.setAttribute('role', 'tab');
      button.dataset['panel'] = tab.panel;
      button.textContent = tab.label;
      button.addEventListener('click', () => this.setActive(tab.panel));
      bar.appendChild(button);
    }

    bar.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      const buttons = Array.from(bar.querySelectorAll<HTMLButtonElement>('[data-panel]'));
      const current = buttons.findIndex((button) => button.dataset['panel'] === this.active);
      if (current < 0) return;
      event.preventDefault();
      const next = (current + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length;
      buttons[next]?.focus();
      this.setActive(buttons[next]?.dataset['panel'] as Panel);
    });

    return bar;
  }

  private setActive(panel: Panel): void {
    const page = this.page;
    if (!page?.isConnected) return;
    if (!page.querySelector(`[data-docs-panel="${panel}"]`)) return;

    this.active = panel;
    page.setAttribute('data-docs-active', panel);
    this.bar?.querySelectorAll<HTMLButtonElement>('[data-panel]').forEach((button) => {
      const selected = button.dataset['panel'] === panel;
      button.classList.toggle('docs-page-tabs__tab--active', selected);
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
    this.document.dispatchEvent(new CustomEvent('docs-tabs-change', { detail: { panel } }));
  }

  /** 深链接（#button-api）落在非当前分段时，先切到对应 tab。 */
  private activateFromHash(): void {
    const raw = window.location.hash.slice(1);
    if (!raw || !this.page) return;
    const target = this.document.getElementById(decodeURIComponent(raw));
    const panel = target?.closest<HTMLElement>('[data-docs-panel]')?.dataset['docsPanel'] as Panel | undefined;
    if (panel) this.setActive(panel);
  }

  private cleanup(): void {
    this.bar?.remove();
    this.bar = null;
    const page = this.page;
    this.page = null;
    if (!page) return;
    page.removeAttribute('data-docs-tabs');
    page.removeAttribute('data-docs-active');
    page.querySelectorAll('[data-docs-panel]').forEach((element) => {
      element.removeAttribute('data-docs-panel');
    });
  }
}
