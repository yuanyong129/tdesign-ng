import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DocsLocale } from './docs-locale';
import { DOCS_PAGE_ORDER, navLabel } from './nav';

/**
 * 页面底部的上一页 / 下一页导航，顺序取自 DOCS_NAV。
 */
@Component({
  selector: 'docs-page-nav',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <nav class="page-nav">
      @if (prev(); as item) {
        <a class="page-nav__link page-nav__link--prev" [routerLink]="item.path">
          <span class="page-nav__label">{{ labels().prev }}</span>
          <span class="page-nav__title">{{ item.label }}</span>
        </a>
      }
      @if (next(); as item) {
        <a class="page-nav__link page-nav__link--next" [routerLink]="item.path">
          <span class="page-nav__label">{{ labels().next }}</span>
          <span class="page-nav__title">{{ item.label }}</span>
        </a>
      }
    </nav>
  `,
})
export class PageNav {
  /** 当前页面的路由路径，例如 `/button`。 */
  readonly current = input.required<string>();

  private readonly locale = inject(DocsLocale);

  protected readonly labels = computed(() =>
    this.locale.isEn() ? { prev: 'Previous', next: 'Next' } : { prev: '上一页', next: '下一页' },
  );

  private readonly index = computed(() =>
    DOCS_PAGE_ORDER.findIndex((item) => item.path === this.current()),
  );

  protected readonly prev = computed(() =>
    this.index() > 0 ? this.entryAt(this.index() - 1) : null,
  );
  protected readonly next = computed(() =>
    this.index() >= 0 ? this.entryAt(this.index() + 1) : null,
  );

  private entryAt(index: number): { path: string; label: string } | null {
    const item = DOCS_PAGE_ORDER[index];
    if (!item) return null;
    return { path: item.path, label: navLabel(item, this.locale.lang()) };
  }
}
