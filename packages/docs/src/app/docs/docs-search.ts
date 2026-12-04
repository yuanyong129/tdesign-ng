import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { DocsLocale } from './docs-locale';
import type { DocsLang } from './docs-locale';
import { DOCS_GUIDES, DOCS_NAV, navGroup, navLabel } from './nav';
import type { DocsNavItem } from './nav';

type SearchKind = 'component' | 'guide';

interface SearchEntry {
  /** 原始导航条目，匹配时同时看中英两份名称。 */
  item: DocsNavItem;
  kind: SearchKind;
}

interface SearchRow {
  path: string;
  label: string;
  group: string;
  index: number;
}

interface SearchGroupView {
  title: string;
  rows: SearchRow[];
}

/** 这些路径属于「指南/章节」，其余按组件归类。 */
const GUIDE_PATHS = new Set(['/getting-started', '/changelog', '/overview']);

/** 搜索数据 = 侧边栏组件 + 只在搜索里出现的指南页。 */
const SEARCH_ENTRIES: SearchEntry[] = [...DOCS_NAV, ...DOCS_GUIDES].map((item) => ({
  item,
  kind: GUIDE_PATHS.has(item.path) ? 'guide' : 'component',
}));

function scoreEntry(entry: SearchEntry, query: string): number {
  const { item } = entry;
  const zh = item.label.toLowerCase();
  const en = (item.labelEn || '').toLowerCase();
  const path = item.path.toLowerCase();
  const groupZh = item.group.toLowerCase();
  const groupEn = navGroup(item, 'en').toLowerCase();

  if (zh.startsWith(query) || en.startsWith(query)) return 0;
  if (zh.includes(query) || en.includes(query)) return 1;
  if (path.includes(query)) return 2;
  if (groupZh.includes(query) || groupEn.includes(query)) return 3;
  return -1;
}

const TEXT = {
  zh: {
    title: '搜索文档',
    placeholder: '搜索组件，例如「按钮」「table」',
    components: '组件',
    guides: '指南',
    emptyPrefix: '没有找到与「',
    emptySuffix: '」匹配的内容',
    emptyHint: '试试「按钮」「表格」「日期选择」等关键词',
    clear: '清除关键词',
    select: '选择',
    open: '打开',
    close: '关闭',
  },
  en: {
    title: 'Search docs',
    placeholder: 'Search components, e.g. “Button” or “Table”',
    components: 'Components',
    guides: 'Guides',
    emptyPrefix: 'No results for “',
    emptySuffix: '”',
    emptyHint: 'Try “Button”, “Table”, or “DatePicker”.',
    clear: 'Clear search',
    select: 'select',
    open: 'open',
    close: 'close',
  },
} as const;

/**
 * 顶部搜索的弹层。
 *
 * 数据源是 nav.ts 的 DOCS_NAV + DOCS_GUIDES：输入时按「中英名称 / 路由 / 分组」做子串匹配，
 * 结果按「组件 / 指南」分组，方向键选择、回车跳转、Esc 关闭。组件按需挂载（父模板里的 @if），
 * 因此每次打开都是全新状态。
 */
@Component({
  selector: 'docs-search',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="docs-search__mask" (click)="close()">
      <div
        class="docs-search__panel"
        role="dialog"
        aria-modal="true"
        [attr.aria-label]="ui().title"
        (click)="$event.stopPropagation()"
      >
        <div class="docs-search__field">
          <svg class="docs-search__icon" viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" stroke-width="1.5" />
            <path d="m10.5 10.5 3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
          </svg>
          <input
            #input
            type="search"
            class="docs-search__input"
            role="combobox"
            aria-autocomplete="list"
            aria-controls="docs-search-listbox"
            [attr.aria-expanded]="flat().length > 0"
            [attr.aria-activedescendant]="activeDescendant()"
            [attr.aria-label]="ui().title"
            [attr.placeholder]="ui().placeholder"
            [value]="query()"
            autocomplete="off"
            spellcheck="false"
            (input)="onInput($event)"
            (keydown)="onKeydown($event)"
          />
          <kbd class="docs-search__kbd">Esc</kbd>
        </div>

        @if (flat().length) {
          <div
            id="docs-search-listbox"
            class="docs-search__list"
            role="listbox"
            [attr.aria-label]="ui().title"
          >
            @for (group of groups(); track group.title) {
              <div class="docs-search__group-block" role="presentation">
                <div class="docs-search__group-title" role="presentation">{{ group.title }}</div>
                @for (row of group.rows; track row.path) {
                  <div
                    class="docs-search__item"
                    [class.docs-search__item--active]="row.index === activeIndex()"
                    [attr.id]="optionId(row.index)"
                    role="option"
                    [attr.aria-selected]="row.index === activeIndex()"
                    (mouseenter)="activeIndex.set(row.index)"
                    (click)="go(row.path)"
                  >
                    <span class="docs-search__label">{{ row.label }}</span>
                    <span class="docs-search__group">{{ row.group }}</span>
                  </div>
                }
              </div>
            }
          </div>
        } @else {
          <div class="docs-search__empty" role="status">
            <p class="docs-search__empty-text">
              {{ ui().emptyPrefix }}{{ query() }}{{ ui().emptySuffix }}
            </p>
            <p class="docs-search__hint">{{ ui().emptyHint }}</p>
            <button type="button" class="docs-search__reset" (click)="reset()">
              {{ ui().clear }}
            </button>
          </div>
        }

        <div class="docs-search__footer">
          <span><kbd>↑</kbd><kbd>↓</kbd> {{ ui().select }}</span>
          <span><kbd>↵</kbd> {{ ui().open }}</span>
          <span><kbd>Esc</kbd> {{ ui().close }}</span>
        </div>
      </div>
    </div>
  `,
  styles: `
    .docs-search__mask {
      position: fixed;
      inset: 0;
      z-index: 1000;
      display: flex;
      justify-content: center;
      align-items: flex-start;
      padding: 88px 16px 24px;
      background: rgba(0, 0, 0, 0.45);
      backdrop-filter: blur(2px);
      animation: docs-search-fade 0.15s ease-out;
    }

    .docs-search__panel {
      width: min(560px, 100%);
      max-height: min(640px, calc(100vh - 120px));
      display: flex;
      flex-direction: column;
      border: 1px solid var(--td-component-border, #e7e7e7);
      border-radius: 8px;
      background: var(--td-bg-color-container, #fff);
      box-shadow: 0 16px 48px rgba(0, 0, 0, 0.22);
      overflow: hidden;
      animation: docs-search-rise 0.16s ease-out;
    }

    .docs-search__field {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 16px;
      border-bottom: 1px solid var(--td-component-stroke, #e7e7e7);
    }

    .docs-search__icon {
      width: 18px;
      height: 18px;
      flex: none;
      color: var(--td-text-color-placeholder, #a6a6a6);
    }

    .docs-search__input {
      flex: 1;
      min-width: 0;
      border: 0;
      outline: none;
      background: transparent;
      font: 15px/24px var(--td-font-family, sans-serif);
      color: var(--td-text-color-primary, rgba(0, 0, 0, 0.9));
    }

    .docs-search__input::-webkit-search-cancel-button {
      display: none;
    }

    .docs-search__input::placeholder {
      color: var(--td-text-color-placeholder, #a6a6a6);
    }

    .docs-search__kbd,
    .docs-search__footer kbd {
      padding: 1px 5px;
      border: 1px solid var(--td-component-border, #e7e7e7);
      border-radius: 4px;
      background: var(--td-bg-color-secondarycontainer, #f3f3f3);
      font: 11px/16px var(--td-font-family, sans-serif);
      color: var(--td-text-color-secondary, rgba(0, 0, 0, 0.6));
    }

    .docs-search__list {
      flex: 1;
      margin: 0;
      padding: 8px;
      overflow-y: auto;
      overscroll-behavior: contain;
    }

    .docs-search__group-block + .docs-search__group-block {
      margin-top: 6px;
      padding-top: 6px;
      border-top: 1px solid var(--td-component-stroke, #e7e7e7);
    }

    .docs-search__group-title {
      padding: 6px 12px 4px;
      font-size: 12px;
      line-height: 18px;
      font-weight: 500;
      color: var(--td-text-color-secondary, rgba(0, 0, 0, 0.6));
    }

    .docs-search__item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      width: 100%;
      padding: 9px 12px;
      border-radius: 4px;
      box-sizing: border-box;
      font: 14px/22px var(--td-font-family, sans-serif);
      color: var(--td-text-color-primary, rgba(0, 0, 0, 0.9));
      text-align: left;
      cursor: pointer;
    }

    .docs-search__item--active {
      background: var(--td-brand-color-light, #f2f3ff);
      color: var(--td-brand-color, #0052d9);
    }

    .docs-search__label {
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }

    .docs-search__group {
      flex: none;
      font-size: 12px;
      color: var(--td-text-color-secondary, rgba(0, 0, 0, 0.6));
    }

    .docs-search__empty {
      margin: 0;
      padding: 36px 24px 32px;
      text-align: center;
    }

    .docs-search__empty-text {
      margin: 0;
      font-size: 14px;
      line-height: 22px;
      color: var(--td-text-color-secondary, rgba(0, 0, 0, 0.6));
      word-break: break-word;
    }

    .docs-search__hint {
      margin: 8px 0 0;
      font-size: 12px;
      line-height: 20px;
      color: var(--td-text-color-secondary, rgba(0, 0, 0, 0.6));
    }

    .docs-search__reset {
      margin-top: 16px;
      padding: 3px 12px;
      border: 1px solid var(--td-component-border, #e7e7e7);
      border-radius: 4px;
      background: var(--td-bg-color-container, #fff);
      font: 12px/20px var(--td-font-family, sans-serif);
      color: var(--td-brand-color, #0052d9);
      cursor: pointer;
    }

    .docs-search__reset:hover {
      border-color: var(--td-brand-color, #0052d9);
    }

    .docs-search__footer {
      display: flex;
      gap: 16px;
      padding: 8px 16px;
      border-top: 1px solid var(--td-component-stroke, #e7e7e7);
      background: var(--td-bg-color-secondarycontainer, #fafafa);
      font-size: 12px;
      color: var(--td-text-color-secondary, rgba(0, 0, 0, 0.6));
    }

    .docs-search__footer span {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }

    @keyframes docs-search-fade {
      from {
        opacity: 0;
      }
    }

    @keyframes docs-search-rise {
      from {
        transform: translateY(-6px);
        opacity: 0.6;
      }
    }

    @media (max-width: 720px) {
      .docs-search__mask {
        padding-top: 72px;
      }

      .docs-search__footer {
        gap: 10px;
        flex-wrap: wrap;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .docs-search__mask,
      .docs-search__panel {
        animation: none;
      }
    }
  `,
})
export class DocsSearch {
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
  private readonly locale = inject(DocsLocale);
  private readonly inputRef = viewChild.required<ElementRef<HTMLInputElement>>('input');

  /** 打开搜索前焦点所在的元素，关闭时还回去。 */
  private readonly previouslyFocused =
    this.document.activeElement instanceof HTMLElement && this.document.activeElement !== this.document.body
      ? this.document.activeElement
      : null;

  readonly closed = output<void>();

  protected readonly query = signal('');
  protected readonly activeIndex = signal(0);

  protected readonly ui = computed(() => TEXT[this.locale.lang()]);

  /** 匹配结果（未分组，保持原始导航顺序，便于稳定排序）。 */
  private readonly matches = computed<SearchEntry[]>(() => {
    const query = this.query().trim().toLowerCase();
    if (!query) {
      // 空关键词时给最近常用的组件，不展示指南分组
      return SEARCH_ENTRIES.filter((entry) => entry.kind === 'component').slice(0, 12);
    }
    return SEARCH_ENTRIES.map((entry, order) => ({ entry, order, score: scoreEntry(entry, query) }))
      .filter((candidate) => candidate.score >= 0)
      .sort((a, b) => a.score - b.score || a.order - b.order)
      .slice(0, 20)
      .map((candidate) => candidate.entry);
  });

  /** 分组后的展示行，`index` 是跨组的连续序号，供键盘和 aria 使用。 */
  protected readonly groups = computed<SearchGroupView[]>(() => {
    const lang: DocsLang = this.locale.lang();
    const list = this.matches();
    const views: SearchGroupView[] = [];
    let index = 0;

    for (const kind of ['component', 'guide'] as const) {
      const rows = list
        .filter((entry) => entry.kind === kind)
        .map<SearchRow>((entry) => ({
          path: entry.item.path,
          label: navLabel(entry.item, lang),
          group: navGroup(entry.item, lang),
          index: index++,
        }));
      if (rows.length) {
        views.push({ title: kind === 'guide' ? this.ui().guides : this.ui().components, rows });
      }
    }

    return views;
  });

  protected readonly flat = computed<SearchRow[]>(() => this.groups().flatMap((group) => group.rows));

  protected readonly activeDescendant = computed<string | null>(() => {
    const rows = this.flat();
    if (!rows.length) return null;
    return this.optionId(Math.min(this.activeIndex(), rows.length - 1));
  });

  constructor() {
    this.document.documentElement.classList.add('docs-modal-open');
    inject(DestroyRef).onDestroy(() => {
      this.document.documentElement.classList.remove('docs-modal-open');
      this.previouslyFocused?.focus?.();
    });

    afterNextRender(() => this.inputRef().nativeElement.focus());
  }

  protected optionId(index: number): string {
    return `docs-search-option-${index}`;
  }

  protected onInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    this.activeIndex.set(0);
  }

  protected reset(): void {
    this.query.set('');
    this.activeIndex.set(0);
    this.inputRef().nativeElement.value = '';
    this.inputRef().nativeElement.focus();
  }

  protected onKeydown(event: KeyboardEvent): void {
    const rows = this.flat();

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (rows.length) this.moveActive(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (rows.length) this.moveActive(-1);
        break;
      case 'Home':
        if (!rows.length) return;
        event.preventDefault();
        this.activeIndex.set(0);
        this.revealActive();
        break;
      case 'End':
        if (!rows.length) return;
        event.preventDefault();
        this.activeIndex.set(rows.length - 1);
        this.revealActive();
        break;
      case 'Enter': {
        event.preventDefault();
        const row = rows[Math.min(this.activeIndex(), rows.length - 1)];
        if (row) this.go(row.path);
        break;
      }
      case 'Escape':
        event.preventDefault();
        this.close();
        break;
    }
  }

  protected go(path: string): void {
    void this.router.navigateByUrl(path);
    this.close();
  }

  protected close(): void {
    this.closed.emit();
  }

  private moveActive(delta: number): void {
    const length = this.flat().length;
    this.activeIndex.set((this.activeIndex() + delta + length) % length);
    this.revealActive();
  }

  /** 键盘移动时把选中项滚进可视区；等 Angular 渲染完再量位置。 */
  private revealActive(): void {
    requestAnimationFrame(() => {
      const rows = this.flat();
      if (!rows.length) return;
      const index = Math.min(this.activeIndex(), rows.length - 1);
      this.document.getElementById(this.optionId(index))?.scrollIntoView({ block: 'nearest' });
    });
  }
}
