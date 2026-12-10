import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { TIcon } from '@tdesign-ng/icons';
import { DemoBlock } from '../demo-block';
import { PageNav } from '../page-nav';
import { DemoIconBasic } from './demos/icon-basic';
import { DemoIconColor } from './demos/icon-color';
import { DemoIconSize } from './demos/icon-size';
import { ICON_NAMES, ICON_TOTAL, ensureIconsRegistered } from './icon-source';

const PAGE_SIZE = 200;

/** 按上游 SVG 文件名前缀归类；未命中的按首字母分段。 */
const CATEGORY_RULES: { title: string; prefixes: string[] }[] = [
  { title: 'Logo', prefixes: ['logo'] },
  { title: '文件 File', prefixes: ['file', 'folder', 'attachment'] },
  { title: '图表 Chart', prefixes: ['chart', 'data', 'analytics'] },
  { title: '箭头 Arrow', prefixes: ['arrow', 'chevron', 'caret', 'direction', 'swap'] },
  {
    title: '操作 Action',
    prefixes: ['add', 'plus', 'minus', 'close', 'check', 'delete', 'edit', 'copy', 'print', 'download', 'upload', 'refresh'],
  },
  { title: '用户 User', prefixes: ['user', 'usergroup', 'member', 'person'] },
  { title: '时间 Time', prefixes: ['calendar', 'time', 'history'] },
  { title: '消息 Message', prefixes: ['mail', 'message', 'chat', 'notification', 'sound', 'call'] },
  { title: '媒体 Media', prefixes: ['play', 'pause', 'stop', 'volume', 'image', 'video', 'music'] },
  { title: '位置 Location', prefixes: ['location', 'map', 'pin'] },
  { title: '设备 Device', prefixes: ['mobile', 'desktop', 'computer', 'device', 'tablet'] },
  { title: '安全 Security', prefixes: ['lock', 'unlock', 'security', 'key'] },
  { title: '工具 Tool', prefixes: ['setting', 'filter', 'search', 'sort', 'link', 'share'] },
];

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

function categoryOf(name: string): string {
  const lower = name.toLowerCase();
  for (const rule of CATEGORY_RULES) {
    if (rule.prefixes.some((prefix) => lower.startsWith(prefix))) return rule.title;
  }
  const first = lower.charAt(0).toUpperCase();
  return ALPHABET.includes(first) ? first : '#';
}

interface IconGroup {
  title: string;
  items: string[];
}

/**
 * 全部图标名。排序一次，搜索/分组只操作名字数组；SVG 数据由全量注册表在首次渲染前注册。
 * 当前 icon-source 适配层只提供 curated 名字，全量入口落地后只改那个文件。
 */
const ALL_ICON_NAMES: readonly string[] = [...ICON_NAMES].sort((a, b) => a.localeCompare(b));

/**
 * 图标库页面。
 *
 * 用法示例是普通 docs-demo；图标库对全量名字做客户端搜索、前缀分类、分批渲染
 * （默认 200 个，加载更多再追加），避免一次挂载 2000+ 个 TIcon。
 */
@Component({
  selector: 'icon-docs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoBlock, PageNav, TIcon, DemoIconBasic, DemoIconSize, DemoIconColor],
  template: `
    <article class="docs-page">
      <h1 class="docs-page__title">图标 Icon</h1>
      <p class="docs-page__lead">
        图标用 <code>&lt;t-icon name="add" /&gt;</code> 渲染；颜色由 CSS <code>color</code> 控制，尺寸用
        <code>size</code> 或 <code>font-size</code> 控制。当前图标库收录 {{ total }} 个图标。
      </p>

      <docs-demo id="icon-basic" title="基础用法" description="name 指定图标名，默认继承当前文字颜色与字号。">
        <demo-icon-basic />
      </docs-demo>

      <docs-demo id="icon-size" title="尺寸" description="size 接受任意 CSS 长度；也可以直接用 font-size 放大图标。">
        <demo-icon-size />
      </docs-demo>

      <docs-demo id="icon-color" title="颜色" description="图标使用 currentColor 填充，外层设置 color 即可。">
        <demo-icon-color />
      </docs-demo>

      <h2 class="docs-section__title" id="icon-gallery">图标库</h2>
      <p class="icon-gallery__meta">
        共 {{ total }} 个图标；当前显示 {{ visible().length }} / {{ filtered().length }} 个。
        点击图标可复制名称。
      </p>

      <div class="icon-gallery__toolbar">
        <div class="icon-search">
          <svg class="icon-search__icon" viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" stroke-width="1.5" />
            <path d="m10.5 10.5 3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
          </svg>
          <input
            type="search"
            class="icon-search__input"
            aria-label="搜索图标"
            placeholder="搜索图标名称，例如 add / arrow / file"
            autocomplete="off"
            spellcheck="false"
            [value]="query()"
            (input)="onSearch($event)"
          />
          @if (query()) {
            <button type="button" class="icon-search__clear" aria-label="清除搜索" (click)="clearSearch()">×</button>
          }
        </div>
        <span class="icon-gallery__count">{{ filtered().length }} / {{ total }}</span>
      </div>

      @if (groups().length) {
        @for (group of groups(); track group.title) {
          <section class="icon-group">
            <h3 class="icon-group__title">
              {{ group.title }}
              <span class="icon-group__count">{{ group.items.length }}</span>
            </h3>
            <ul class="icon-grid">
              @for (name of group.items; track name) {
                <li>
                  <button
                    type="button"
                    class="icon-card"
                    [class.icon-card--copied]="copiedName() === name"
                    [attr.title]="'复制 ' + name"
                    (click)="copy(name)"
                  >
                    <t-icon [name]="name" size="24px" />
                    <span class="icon-card__name">{{ name }}</span>
                    @if (copiedName() === name) {
                      <span class="icon-card__copied" aria-hidden="true">已复制</span>
                    }
                  </button>
                </li>
              }
            </ul>
          </section>
        }

        @if (remaining() > 0) {
          <button type="button" class="icon-more" (click)="loadMore()">
            加载更多（还有 {{ remaining() }} 个）
          </button>
        }
      } @else {
        <div class="icon-empty" role="status">
          <p>没有找到与「{{ query() }}」匹配的图标</p>
          <p class="icon-empty__hint">试试搜索 add、arrow、file 等关键词</p>
          <button type="button" class="icon-empty__clear" (click)="clearSearch()">清除搜索</button>
        </div>
      }

      <span class="demo-sr-only" role="status" aria-live="polite">{{ copyStatus() }}</span>

      <docs-page-nav current="/icon" />
    </article>
  `,
  styles: `
    .docs-page__lead code,
    .icon-gallery__meta code {
      padding: 1px 5px;
      border-radius: 3px;
      background: var(--td-bg-color-container-hover);
      font-family: var(--td-font-family-mono, ui-monospace, monospace);
      font-size: 13px;
    }

    .icon-gallery__meta {
      margin: 8px 0 0;
      font-size: 13px;
      line-height: 22px;
      color: var(--td-text-color-secondary);
    }

    .icon-gallery__toolbar {
      display: flex;
      align-items: center;
      gap: 12px;
      margin: 16px 0 8px;
      flex-wrap: wrap;
    }

    .icon-search {
      position: relative;
      display: flex;
      align-items: center;
      flex: 1;
      min-width: 220px;
    }

    .icon-search__icon {
      position: absolute;
      left: 10px;
      width: 15px;
      height: 15px;
      color: var(--td-text-color-secondary);
      pointer-events: none;
    }

    .icon-search__input {
      width: 100%;
      height: 36px;
      padding: 0 34px 0 32px;
      border: 1px solid var(--td-component-border);
      border-radius: 6px;
      background: var(--td-bg-color-container);
      box-sizing: border-box;
      font: 14px/22px var(--td-font-family, sans-serif);
      color: var(--td-text-color-primary);
      outline: none;
    }

    .icon-search__input:focus {
      border-color: var(--td-brand-color);
      box-shadow: 0 0 0 2px var(--td-brand-color-light);
    }

    .icon-search__input::placeholder {
      color: var(--td-text-color-secondary);
    }

    .icon-search__clear {
      position: absolute;
      right: 6px;
      width: 24px;
      height: 24px;
      padding: 0;
      border: 0;
      border-radius: 4px;
      background: transparent;
      font-size: 16px;
      line-height: 1;
      color: var(--td-text-color-secondary);
      cursor: pointer;
    }

    .icon-search__clear:hover {
      background: var(--td-bg-color-container-hover);
      color: var(--td-text-color-primary);
    }

    .icon-gallery__count {
      flex: none;
      font-size: 13px;
      color: var(--td-text-color-secondary);
      font-variant-numeric: tabular-nums;
    }

    .icon-group {
      margin-top: 24px;
    }

    .icon-group__title {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 0 0 12px;
      font-size: 16px;
      line-height: 24px;
      font-weight: 600;
      color: var(--td-text-color-primary);
    }

    .icon-group__count {
      padding: 0 6px;
      border-radius: 9px;
      background: var(--td-bg-color-container-hover);
      font-size: 11px;
      line-height: 18px;
      font-weight: 500;
      color: var(--td-text-color-secondary);
    }

    .icon-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(108px, 1fr));
      gap: 12px;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .icon-card {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: 100%;
      min-height: 92px;
      padding: 14px 8px;
      border: 1px solid var(--td-component-border);
      border-radius: 6px;
      background: var(--td-bg-color-container);
      box-sizing: border-box;
      color: var(--td-text-color-primary);
      cursor: pointer;
      transition: border-color 0.15s, background-color 0.15s;
    }

    .icon-card:hover {
      border-color: var(--td-brand-color);
      background: var(--td-brand-color-light);
    }

    .icon-card__name {
      max-width: 100%;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
      font-size: 12px;
      line-height: 18px;
      color: var(--td-text-color-secondary);
    }

    .icon-card__copied {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 5px;
      background: var(--td-bg-color-container);
      color: var(--td-brand-color);
      font-size: 12px;
      font-weight: 500;
    }

    .icon-more {
      display: block;
      width: 100%;
      height: 40px;
      margin: 24px 0 8px;
      border: 1px solid var(--td-component-border);
      border-radius: 6px;
      background: var(--td-bg-color-container);
      font: 14px/22px var(--td-font-family, sans-serif);
      color: var(--td-text-color-primary);
      cursor: pointer;
    }

    .icon-more:hover {
      border-color: var(--td-brand-color);
      color: var(--td-brand-color);
    }

    .icon-empty {
      margin: 24px 0;
      padding: 48px 24px;
      border: 1px dashed var(--td-component-border);
      border-radius: 6px;
      text-align: center;
    }

    .icon-empty p {
      margin: 0;
      font-size: 14px;
      line-height: 22px;
      color: var(--td-text-color-secondary);
    }

    .icon-empty__hint {
      margin-top: 6px !important;
      font-size: 12px !important;
    }

    .icon-empty__clear {
      margin-top: 16px;
      padding: 3px 12px;
      border: 1px solid var(--td-component-border);
      border-radius: 4px;
      background: var(--td-bg-color-container);
      font: 12px/20px var(--td-font-family, sans-serif);
      color: var(--td-brand-color);
      cursor: pointer;
    }

    @media (max-width: 900px) {
      .icon-grid {
        grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
        gap: 8px;
      }

      .icon-card {
        min-height: 84px;
        padding: 10px 6px;
      }
    }
  `,
})
export class IconDocs {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly total = ICON_TOTAL;
  protected readonly query = signal('');
  protected readonly visibleCount = signal(PAGE_SIZE);
  protected readonly copiedName = signal<string | null>(null);
  private readonly copyFailed = signal(false);
  private copyTimer = 0;

  protected readonly filtered = computed(() => {
    const query = this.query().trim().toLowerCase();
    if (!query) return ALL_ICON_NAMES;
    return ALL_ICON_NAMES.filter((name) => name.toLowerCase().includes(query));
  });

  protected readonly visible = computed(() => this.filtered().slice(0, this.visibleCount()));

  protected readonly remaining = computed(() =>
    Math.max(0, this.filtered().length - this.visible().length),
  );

  protected readonly groups = computed<IconGroup[]>(() => {
    const map = new Map<string, string[]>();
    for (const name of this.visible()) {
      const title = categoryOf(name);
      const items = map.get(title);
      if (items) items.push(name);
      else map.set(title, [name]);
    }
    const titles = [
      ...CATEGORY_RULES.map((rule) => rule.title).filter((title) => map.has(title)),
      ...ALPHABET.filter((letter) => map.has(letter)),
      ...(map.has('#') ? ['#'] : []),
    ];
    return titles.map((title) => ({ title, items: map.get(title) ?? [] }));
  });

  protected readonly copyStatus = computed(() => {
    const name = this.copiedName();
    if (name) return `已复制 ${name}`;
    return this.copyFailed() ? '复制失败，请手动选择名称' : '';
  });

  constructor() {
    // 全量图标入口到位后，适配层会在这里注册所有 SVG；curated 版是空实现。
    ensureIconsRegistered();
    this.destroyRef.onDestroy(() => clearTimeout(this.copyTimer));
  }

  protected onSearch(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    this.visibleCount.set(PAGE_SIZE);
  }

  protected clearSearch(): void {
    this.query.set('');
    this.visibleCount.set(PAGE_SIZE);
  }

  protected loadMore(): void {
    this.visibleCount.update((count) => count + PAGE_SIZE);
  }

  protected async copy(name: string): Promise<void> {
    try {
      await this.writeClipboard(name);
      this.copyFailed.set(false);
      this.copiedName.set(name);
      clearTimeout(this.copyTimer);
      this.copyTimer = window.setTimeout(() => this.copiedName.set(null), 1600);
    } catch {
      this.copyFailed.set(true);
      clearTimeout(this.copyTimer);
      this.copyTimer = window.setTimeout(() => this.copyFailed.set(false), 2000);
    }
  }

  private async writeClipboard(text: string): Promise<void> {
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return;
      } catch {
        // 浏览器拒绝 Clipboard API（权限/非安全上下文）时退回 execCommand。
      }
    }
    const textarea = this.document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    this.document.body.appendChild(textarea);
    textarea.select();
    const copied = this.document.execCommand('copy');
    textarea.remove();
    if (!copied) throw new Error('copy failed');
  }
}
