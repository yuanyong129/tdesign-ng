import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { DocsLocale } from './docs/docs-locale';
import { DocsPageTabs } from './docs/docs-page-tabs';
import { DocsSearch } from './docs/docs-search';
import { DocsToc } from './docs/docs-toc';
import { DOCS_NAV, groupNav, navLabel } from './docs/nav';
import { version } from '../../../ng-components/package.json';

type Theme = 'light' | 'dark';

const THEME_KEY = 'tdesign-docs-theme';

/** API 契约与文档描述对齐的 tdesign-vue-next 版本（见 HANDOFF §1）。 */
const UPSTREAM_VERSION = '1.20.11';

/** 外壳文案：只覆盖导航、搜索、TOC、页脚这类站点级文字。 */
const SHELL = {
  zh: {
    skip: '跳到正文',
    openNav: '打开组件导航',
    closeNav: '关闭组件导航',
    home: 'TDesign Angular 首页',
    mainNav: '主导航',
    designLang: '设计语言',
    designResource: '设计资源',
    frontendComponents: '前端组件',
    icons: '图标',
    templates: '页面模板',
    about: '关于',
    menuVue: 'Vue Next',
    menuReact: 'React',
    menuMini: '小程序',
    menuCurrent: 'Angular（本站）',
    search: '搜索文档',
    theme: '主题模式',
    light: '浅色模式',
    dark: '深色模式',
    defaultTheme: '默认主题',
    github: 'GitHub 仓库',
    sideNav: '组件导航',
    product: 'Angular for Web',
    docsVersion: '文档版本',
    apiSource: 'API 真源',
    switchLang: '切换到英文',
    lang: '语言',
    resources: '资源',
    ecosystem: '生态',
    aboutCol: '关于',
    designGuide: '设计规范',
    tdesignSite: 'TDesign 官网',
    githubRepo: 'GitHub 仓库',
    angular: 'Angular',
    vueNext: 'TDesign Vue Next',
    react: 'TDesign React',
    issues: '问题反馈',
    license: 'MIT License',
    overview: '组件总览',
    changelogLink: '更新日志',
    tagline:
      '按 TDesign 设计规范实现的 Angular 组件库。组件样式直接来自 tdesign-common，与上游共用同一套设计令牌，文档站的布局与交互尽量与官网保持一致。',
    copyright: '© 2026 TDesign Angular',
    builtOn: '基于 TDesign 设计规范构建',
  },
  en: {
    skip: 'Skip to content',
    openNav: 'Open component navigation',
    closeNav: 'Close component navigation',
    home: 'TDesign Angular home',
    mainNav: 'Main navigation',
    designLang: 'Design Language',
    designResource: 'Design Resources',
    frontendComponents: 'Components',
    icons: 'Icons',
    templates: 'Templates',
    about: 'About',
    menuVue: 'Vue Next',
    menuReact: 'React',
    menuMini: 'Mini Program',
    menuCurrent: 'Angular (this site)',
    search: 'Search docs',
    theme: 'Theme',
    light: 'Light mode',
    dark: 'Dark mode',
    defaultTheme: 'Default theme',
    github: 'GitHub repository',
    sideNav: 'Component navigation',
    product: 'Angular for Web',
    docsVersion: 'Docs version',
    apiSource: 'API source',
    switchLang: 'Switch to Chinese',
    lang: 'Language',
    resources: 'Resources',
    ecosystem: 'Ecosystem',
    aboutCol: 'About',
    designGuide: 'Design guidelines',
    tdesignSite: 'TDesign website',
    githubRepo: 'GitHub repository',
    angular: 'Angular',
    vueNext: 'TDesign Vue Next',
    react: 'TDesign React',
    issues: 'Report an issue',
    license: 'MIT License',
    overview: 'Component overview',
    changelogLink: 'Changelog',
    tagline:
      'An Angular component library built to the TDesign design guidelines. Styles come straight from tdesign-common and share the same design tokens as upstream; the docs site mirrors the official site layout and interactions.',
    copyright: '© 2026 TDesign Angular',
    builtOn: 'Built on the TDesign design guidelines',
  },
} as const;

/** 首屏内联脚本已经设过一次，这里只负责把 signal 的初值对齐。 */
function readInitialTheme(): Theme {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === 'dark' || stored === 'light') return stored;
  } catch {
    // 隐私模式下 localStorage 可能不可用
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function isMacPlatform(): boolean {
  return /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
}

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, DocsToc, DocsSearch, DocsPageTabs],
  host: {
    '(document:click)': 'onDocumentClick($event)',
  },
  template: `
    <a class="docs-skip" href="#docs-main">{{ t().skip }}</a>

    <header class="docs-header">
      <button
        #navToggle
        type="button"
        class="docs-header__toggle"
        [attr.aria-label]="navOpen() ? t().closeNav : t().openNav"
        [attr.aria-expanded]="navOpen()"
        aria-controls="docs-side-nav"
        (click)="toggleNav()"
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M2 4h12M2 8h12M2 12h12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
        </svg>
      </button>

      <a class="docs-brand" routerLink="/button">
        <svg class="docs-brand__mark" viewBox="0 0 26 30" aria-hidden="true">
          <path d="M0 3a3 3 0 0 1 3-3h9.5v9.5H3A3 3 0 0 1 0 6.5Z" fill="#0052D9" />
          <path d="M12.5 0H23a3 3 0 0 1 3 3v6.5H12.5Z" fill="#00D95A" />
          <path d="M7.5 9.5h7V26a3.5 3.5 0 0 1-7 0Z" fill="#0052D9" />
          <path d="M7.5 9.5h7v6l-7 5Z" fill="#2F7CF6" />
        </svg>
        <span class="docs-brand__name">TDesign</span>
        <span class="docs-brand__sub">Angular</span>
        <span class="docs-brand__badge">pre-alpha v{{ version }}</span>
      </a>

      <button
        type="button"
        class="docs-search-trigger"
        (click)="searchOpen.set(true)"
      >
        <svg class="docs-search-trigger__icon" viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" stroke-width="1.5" />
          <path d="m10.5 10.5 3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
        </svg>
        <span class="docs-search-trigger__text">{{ t().search }}</span>
        <kbd class="docs-search-trigger__kbd">{{ shortcut }}</kbd>
      </button>

      <nav class="docs-nav" [attr.aria-label]="t().mainNav">
        <a
          class="docs-nav__link"
          href="https://tdesign.tencent.com/design/"
          target="_blank"
          rel="noreferrer"
        >{{ t().designLang }}</a>
        <a
          class="docs-nav__link"
          href="https://tdesign.tencent.com/design/resources"
          target="_blank"
          rel="noreferrer"
        >{{ t().designResource }}</a>

        <div #componentsMenu class="docs-nav__menu">
          <button
            type="button"
            class="docs-nav__link docs-nav__link--menu"
            aria-haspopup="true"
            [attr.aria-expanded]="componentsMenuOpen()"
            (click)="toggleComponentsMenu()"
          >
            {{ t().frontendComponents }}
            <svg class="docs-nav__chevron" viewBox="0 0 16 16" aria-hidden="true">
              <path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
          @if (componentsMenuOpen()) {
            <div class="docs-nav__dropdown" role="menu" [attr.aria-label]="t().frontendComponents">
              <a
                class="docs-nav__dropdown-item"
                role="menuitem"
                href="https://tdesign.tencent.com/vue-next/overview"
                target="_blank"
                rel="noreferrer"
                (click)="closeComponentsMenu()"
              >{{ t().menuVue }}</a>
              <a
                class="docs-nav__dropdown-item"
                role="menuitem"
                href="https://tdesign.tencent.com/react/overview"
                target="_blank"
                rel="noreferrer"
                (click)="closeComponentsMenu()"
              >{{ t().menuReact }}</a>
              <a
                class="docs-nav__dropdown-item"
                role="menuitem"
                href="https://tdesign.tencent.com/miniprogram/overview"
                target="_blank"
                rel="noreferrer"
                (click)="closeComponentsMenu()"
              >{{ t().menuMini }}</a>
              <a
                class="docs-nav__dropdown-item docs-nav__dropdown-item--current"
                role="menuitem"
                routerLink="/button"
                (click)="closeComponentsMenu()"
              >{{ t().menuCurrent }}</a>
            </div>
          }
        </div>

        <a
          class="docs-nav__link"
          href="https://tdesign.tencent.com/design/icon"
          target="_blank"
          rel="noreferrer"
        >{{ t().icons }}</a>
        <a
          class="docs-nav__link"
          href="https://tdesign.tencent.com/design/template"
          target="_blank"
          rel="noreferrer"
        >{{ t().templates }}</a>
        <a
          class="docs-nav__link"
          href="https://tdesign.tencent.com/about"
          target="_blank"
          rel="noreferrer"
        >{{ t().about }}</a>
      </nav>

      <div class="docs-header__actions">
        <button
          type="button"
          class="docs-lang__btn"
          [attr.aria-label]="(isEn() ? '中 ' : 'EN ') + t().switchLang"
          [attr.title]="t().switchLang"
          (click)="toggleLocale()"
        >{{ isEn() ? '中' : 'EN' }}</button>

        <button
          type="button"
          class="docs-icon-link"
          [attr.aria-label]="theme() === 'dark' ? t().light : t().dark"
          [attr.title]="theme() === 'dark' ? t().light : t().dark"
          (click)="toggleTheme()"
        >
          @if (theme() === 'dark') {
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <circle cx="8" cy="8" r="3.1" fill="currentColor" />
              <path
                d="M8 1v1.6M8 13.4V15M1 8h1.6M13.4 8H15M3.05 3.05l1.13 1.13M11.82 11.82l1.13 1.13M12.95 3.05l-1.13 1.13M4.18 11.82l-1.13 1.13"
                fill="none"
                stroke="currentColor"
                stroke-width="1.3"
                stroke-linecap="round"
              />
            </svg>
          } @else {
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path
                d="M13.6 9.6A6 6 0 0 1 6.4 2.4a6 6 0 1 0 7.2 7.2Z"
                fill="none"
                stroke="currentColor"
                stroke-width="1.4"
                stroke-linejoin="round"
              />
            </svg>
          }
        </button>

        <a
          class="docs-icon-link"
          href="https://github.com/yuanyong129/tdesign-ng"
          target="_blank"
          rel="noreferrer"
          [attr.aria-label]="t().github"
          [attr.title]="t().github"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.4 4.7 18.4 5 18.4 5c.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3Z"
              fill="currentColor"
            />
          </svg>
        </a>
      </div>
    </header>

    <div class="docs-body">
      @if (navOpen()) {
        <div class="docs-nav-mask" (click)="closeNav(false)"></div>
      }

      <aside
        #sideNav
        class="docs-side"
        [class.docs-side--open]="navOpen()"
        [attr.id]="'docs-side-nav'"
        [attr.role]="isMobile() ? 'dialog' : null"
        [attr.aria-modal]="isMobile() && navOpen() ? 'true' : null"
        [attr.aria-hidden]="isMobile() && !navOpen() ? 'true' : null"
        [attr.inert]="isMobile() && !navOpen() ? '' : null"
        [attr.aria-label]="t().sideNav"
        (keydown)="onSideKeydown($event)"
      >
        <button
          #sideClose
          type="button"
          class="docs-side__close"
          [attr.aria-label]="t().closeNav"
          [attr.title]="t().closeNav"
          (click)="closeNav(true)"
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="m4 4 8 8M12 4l-8 8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
          </svg>
        </button>

        <div #versionBox class="docs-version">
          <div class="docs-version__product">{{ t().product }}</div>
          <button
            type="button"
            class="docs-version__select"
            aria-haspopup="true"
            [attr.aria-expanded]="versionMenuOpen()"
            [attr.aria-label]="t().docsVersion + ' v' + version"
            (click)="toggleVersionMenu()"
          >
            <span>v{{ version }}</span>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>

          @if (versionMenuOpen()) {
            <div class="docs-version__menu" role="menu" [attr.aria-label]="t().docsVersion">
              <div class="docs-version__row docs-version__row--current">
                <span class="docs-version__label">{{ t().docsVersion }}</span>
                <span class="docs-version__value">v{{ version }}</span>
              </div>
              <a
                class="docs-version__row"
                role="menuitem"
                href="https://tdesign.tencent.com/vue-next/overview"
                target="_blank"
                rel="noreferrer"
                (click)="closeVersionMenu()"
              >
                <span class="docs-version__label">{{ t().apiSource }}</span>
                <span class="docs-version__value">tdesign-vue-next {{ upstreamVersion }}</span>
              </a>
            </div>
          }
        </div>

        <nav class="docs-side__inner" [attr.aria-label]="t().sideNav">
          @for (group of menu(); track group.title) {
            <div class="docs-side__group">
              <div class="docs-side__title">{{ group.title }}</div>
              @for (item of group.items; track item.path) {
                <a
                  class="docs-side__link"
                  [routerLink]="item.path"
                  routerLinkActive="docs-side__link--active"
                  (click)="closeNav(true)"
                >{{ item.label }}</a>
              }
            </div>
          }
        </nav>
      </aside>

      <div class="docs-content">
        <div class="docs-layout">
          <main class="docs-main" id="docs-main">
            <router-outlet />
            <docs-page-tabs />
          </main>
          <docs-toc />
        </div>

        <footer class="docs-footer">
          <div class="docs-footer__top">
            <div class="docs-footer__intro">
              <a class="docs-footer__brand" routerLink="/button">
                <svg viewBox="0 0 26 30" aria-hidden="true">
                  <path d="M0 3a3 3 0 0 1 3-3h9.5v9.5H3A3 3 0 0 1 0 6.5Z" fill="#0052D9" />
                  <path d="M12.5 0H23a3 3 0 0 1 3 3v6.5H12.5Z" fill="#00D95A" />
                  <path d="M7.5 9.5h7V26a3.5 3.5 0 0 1-7 0Z" fill="#0052D9" />
                </svg>
                <span>TDesign <em>Angular</em></span>
              </a>
              <p class="docs-footer__tagline">{{ t().tagline }}</p>
            </div>

            <div class="docs-footer__cols">
              <div class="docs-footer__col">
                <h4>{{ t().resources }}</h4>
                <a href="https://tdesign.tencent.com/design/" target="_blank" rel="noreferrer">{{ t().designGuide }}</a>
                <a href="https://tdesign.tencent.com/" target="_blank" rel="noreferrer">{{ t().tdesignSite }}</a>
                <a href="https://github.com/yuanyong129/tdesign-ng" target="_blank" rel="noreferrer">{{ t().githubRepo }}</a>
              </div>
              <div class="docs-footer__col">
                <h4>{{ t().ecosystem }}</h4>
                <a href="https://angular.dev/" target="_blank" rel="noreferrer">{{ t().angular }}</a>
                <a href="https://tdesign.tencent.com/vue-next/overview" target="_blank" rel="noreferrer">{{ t().vueNext }}</a>
                <a href="https://tdesign.tencent.com/react/overview" target="_blank" rel="noreferrer">{{ t().react }}</a>
              </div>
              <div class="docs-footer__col">
                <h4>{{ t().aboutCol }}</h4>
                <a href="https://github.com/yuanyong129/tdesign-ng/issues" target="_blank" rel="noreferrer">{{ t().issues }}</a>
                <a href="https://github.com/yuanyong129/tdesign-ng/blob/main/LICENSE" target="_blank" rel="noreferrer">{{ t().license }}</a>
                <a routerLink="/button">{{ t().overview }}</a>
                <a routerLink="/changelog">{{ t().changelogLink }}</a>
              </div>
            </div>
          </div>

          <div class="docs-footer__bottom">
            <span>{{ t().copyright }}</span>
            <span class="docs-footer__sep">·</span>
            <span>{{ t().builtOn }}</span>
            <span class="docs-footer__spacer"></span>
            <span class="docs-footer__badge">pre-alpha v{{ version }}</span>
          </div>
        </footer>
      </div>
    </div>

    <div class="docs-theme-fab" role="group" [attr.aria-label]="t().theme">
      <button
        type="button"
        class="docs-theme-fab__item"
        [class.docs-theme-fab__item--active]="theme() === 'light'"
        [attr.aria-pressed]="theme() === 'light'"
        (click)="setTheme('light')"
      >{{ t().defaultTheme }}</button>
      <button
        type="button"
        class="docs-theme-fab__item docs-theme-fab__item--icon"
        [class.docs-theme-fab__item--active]="theme() === 'dark'"
        [attr.aria-pressed]="theme() === 'dark'"
        [attr.aria-label]="t().dark"
        [attr.title]="t().dark"
        (click)="setTheme('dark')"
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path
            d="M13.6 9.6A6 6 0 0 1 6.4 2.4a6 6 0 1 0 7.2 7.2Z"
            fill="none"
            stroke="currentColor"
            stroke-width="1.4"
            stroke-linejoin="round"
          />
        </svg>
      </button>
    </div>

    @if (searchOpen()) {
      <docs-search (closed)="searchOpen.set(false)" />
    }
  `,
  styles: `
    :host {
      display: block;
      min-height: 100vh;
      background: var(--td-bg-color-container, #fff);
      color: var(--td-text-color-primary, rgba(0, 0, 0, 0.9));
    }

    .docs-skip {
      position: fixed;
      top: -48px;
      left: 16px;
      z-index: 2000;
      padding: 8px 16px;
      border-radius: 0 0 6px 6px;
      background: var(--td-brand-color, #0052d9);
      color: #fff;
      font-size: 14px;
      text-decoration: none;
      transition: top 0.15s;
    }

    .docs-skip:focus {
      top: 0;
    }

    // ---------------------------------------------------------------- header
    .docs-header {
      position: sticky;
      top: 0;
      z-index: 60;
      display: flex;
      align-items: center;
      gap: 16px;
      height: 64px;
      padding: 0 24px;
      box-sizing: border-box;
      background: var(--td-bg-color-container, #fff);
      border-bottom: 1px solid var(--td-component-stroke, #e7e7e7);
    }

    .docs-header__toggle {
      display: none;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      padding: 0;
      border: 0;
      border-radius: 4px;
      background: transparent;
      color: var(--td-text-color-primary, rgba(0, 0, 0, 0.9));
      cursor: pointer;
    }

    .docs-header__toggle:hover {
      background: var(--td-bg-color-container-hover, #f3f3f3);
    }

    .docs-header__toggle svg {
      width: 18px;
      height: 18px;
    }

    .docs-brand {
      display: flex;
      align-items: center;
      gap: 8px;
      flex: none;
      color: var(--td-text-color-primary, rgba(0, 0, 0, 0.9));
      text-decoration: none;
    }

    .docs-brand__mark {
      width: 21px;
      height: 24px;
      flex: none;
    }

    .docs-brand__name {
      font-size: 20px;
      line-height: 28px;
      font-weight: 700;
      letter-spacing: -0.4px;
    }

    .docs-brand__sub {
      font-size: 14px;
      line-height: 22px;
      font-weight: 500;
      color: var(--td-text-color-secondary, rgba(0, 0, 0, 0.6));
    }

    .docs-brand__badge {
      padding: 0 6px;
      border-radius: 9px;
      background: var(--td-brand-color-light, #f2f3ff);
      color: var(--td-brand-color, #0052d9);
      font-size: 10px;
      line-height: 18px;
      font-weight: 500;
      letter-spacing: 0.2px;
    }

    .docs-search-trigger {
      display: flex;
      align-items: center;
      gap: 8px;
      flex: none;
      width: 200px;
      height: 32px;
      margin-inline: auto;
      padding: 0 10px;
      border: 1px solid var(--td-component-border, #e7e7e7);
      border-radius: 4px;
      background: transparent;
      color: var(--td-text-color-secondary, rgba(0, 0, 0, 0.6));
      font-size: 13px;
      text-align: left;
      cursor: pointer;
      transition: border-color 0.2s, color 0.2s;
    }

    .docs-search-trigger:hover {
      border-color: var(--td-brand-color, #0052d9);
      color: var(--td-text-color-secondary, rgba(0, 0, 0, 0.6));
    }

    .docs-search-trigger__icon {
      width: 15px;
      height: 15px;
      flex: none;
    }

    .docs-search-trigger__text {
      flex: 1;
      overflow: hidden;
      white-space: nowrap;
    }

    .docs-search-trigger__kbd {
      flex: none;
      padding: 0 4px;
      border: 1px solid var(--td-component-border, #e7e7e7);
      border-radius: 3px;
      font: 10px/16px var(--td-font-family, sans-serif);
      color: var(--td-text-color-secondary, rgba(0, 0, 0, 0.6));
    }

    .docs-nav {
      display: flex;
      align-items: center;
      gap: 4px;
      margin-left: auto;
    }

    .docs-nav__link {
      padding: 5px 12px;
      border-radius: 4px;
      font-size: 14px;
      line-height: 22px;
      color: var(--td-text-color-secondary, rgba(0, 0, 0, 0.6));
      text-decoration: none;
      white-space: nowrap;
      transition: color 0.2s, background-color 0.2s;
    }

    .docs-nav__link:hover {
      color: var(--td-text-color-primary, rgba(0, 0, 0, 0.9));
    }

    .docs-nav__link--active {
      background: var(--td-bg-color-container-hover, #f3f3f3);
      color: var(--td-text-color-primary, rgba(0, 0, 0, 0.9));
      font-weight: 500;
    }

    .docs-nav__menu {
      position: relative;
      display: flex;
    }

    .docs-nav__link--menu {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      border: 0;
      background: transparent;
      font-family: inherit;
      cursor: pointer;
    }

    .docs-nav__chevron {
      width: 12px;
      height: 12px;
    }

    .docs-nav__dropdown {
      position: absolute;
      top: calc(100% + 6px);
      left: 0;
      z-index: 70;
      min-width: 168px;
      padding: 6px;
      border: 1px solid var(--td-component-border, #e7e7e7);
      border-radius: 6px;
      background: var(--td-bg-color-container, #fff);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.14);
    }

    .docs-nav__dropdown-item {
      display: block;
      padding: 6px 10px;
      border-radius: 4px;
      font-size: 14px;
      line-height: 22px;
      color: var(--td-text-color-primary, rgba(0, 0, 0, 0.9));
      text-decoration: none;
      white-space: nowrap;
    }

    .docs-nav__dropdown-item:hover {
      background: var(--td-bg-color-container-hover, #f3f3f3);
    }

    .docs-nav__dropdown-item--current {
      color: var(--td-brand-color, #0052d9);
    }

    .docs-header__actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex: none;
    }

    .docs-lang__btn {
      display: flex;
      align-items: center;
      justify-content: center;
      min-width: 32px;
      height: 28px;
      padding: 0 6px;
      border: 1px solid var(--td-component-border, #e7e7e7);
      border-radius: 4px;
      background: transparent;
      color: var(--td-text-color-secondary, rgba(0, 0, 0, 0.6));
      font: 500 12px/18px var(--td-font-family, sans-serif);
      cursor: pointer;
      transition: color 0.2s, border-color 0.2s;
    }

    .docs-lang__btn:hover {
      border-color: var(--td-brand-color, #0052d9);
      color: var(--td-brand-color, #0052d9);
    }

    .docs-icon-link {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      border-radius: 4px;
      color: var(--td-text-color-primary, rgba(0, 0, 0, 0.9));
      transition: background-color 0.2s;
    }

    .docs-icon-link:hover {
      background: var(--td-bg-color-container-hover, #f3f3f3);
    }

    .docs-icon-link svg {
      width: 20px;
      height: 20px;
    }

    // ------------------------------------------------------------------ body
    .docs-body {
      display: flex;
      align-items: flex-start;
    }

    .docs-side {
      position: sticky;
      top: 64px;
      flex: 0 0 260px;
      width: 260px;
      height: calc(100vh - 64px);
      padding: 16px 0 48px;
      box-sizing: border-box;
      overflow-y: auto;
      overscroll-behavior: contain;
      scrollbar-width: thin;
      background: var(--td-bg-color-container, #fff);
      border-right: 1px solid var(--td-component-stroke, #e7e7e7);
    }

    .docs-side__title {
      padding: 16px 36px 6px;
      font-size: 12px;
      line-height: 20px;
      font-weight: 500;
      color: var(--td-text-color-secondary, rgba(0, 0, 0, 0.6));
    }

    /* 顶部版本选择器：对齐官方「Vue Next for Web + 版本号」卡片 */
    .docs-version {
      position: relative;
      margin: 12px 16px 4px;
    }

    .docs-version__product {
      margin-bottom: 6px;
      font-size: 12px;
      line-height: 18px;
      color: var(--td-text-color-secondary, rgba(0, 0, 0, 0.6));
    }

    .docs-version__select {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      height: 32px;
      padding: 0 10px;
      border: 1px solid var(--td-component-border, #e7e7e7);
      border-radius: 4px;
      background: transparent;
      box-sizing: border-box;
      font: 14px/22px var(--td-font-family, sans-serif);
      color: var(--td-text-color-primary, rgba(0, 0, 0, 0.9));
      cursor: pointer;
    }

    .docs-version__select svg {
      width: 14px;
      height: 14px;
      color: var(--td-text-color-placeholder, #a6a6a6);
    }

    .docs-version__select:hover {
      border-color: var(--td-brand-color, #0052d9);
    }

    .docs-version__menu {
      position: absolute;
      top: 100%;
      left: 0;
      right: 0;
      z-index: 20;
      margin-top: 4px;
      padding: 6px;
      border: 1px solid var(--td-component-border, #e7e7e7);
      border-radius: 6px;
      background: var(--td-bg-color-container, #fff);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.14);
    }

    .docs-version__row {
      display: flex;
      flex-direction: column;
      gap: 2px;
      padding: 6px 8px;
      border-radius: 4px;
      color: inherit;
      text-decoration: none;
    }

    .docs-version__row:hover {
      background: var(--td-bg-color-container-hover, #f3f3f3);
    }

    .docs-version__label {
      font-size: 11px;
      line-height: 16px;
      color: var(--td-text-color-secondary, rgba(0, 0, 0, 0.6));
    }

    .docs-version__value {
      font-size: 13px;
      line-height: 20px;
      color: var(--td-text-color-primary, rgba(0, 0, 0, 0.9));
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .docs-version__row--current .docs-version__value {
      color: var(--td-brand-color, #0052d9);
    }

    /* 抽屉模式下的关闭入口；桌面侧栏不需要 */
    .docs-side__close {
      display: none;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      margin: 8px 16px 0 auto;
      padding: 0;
      border: 0;
      border-radius: 4px;
      background: transparent;
      color: var(--td-text-color-secondary, rgba(0, 0, 0, 0.6));
      cursor: pointer;
    }

    .docs-side__close:hover {
      background: var(--td-bg-color-container-hover, #f3f3f3);
      color: var(--td-text-color-primary, rgba(0, 0, 0, 0.9));
    }

    .docs-side__close svg {
      width: 16px;
      height: 16px;
    }

    .docs-side__link {
      display: block;
      height: 44px;
      margin: 0 16px;
      padding: 0 20px;
      border-radius: 3px;
      box-sizing: border-box;
      font-size: 14px;
      line-height: 44px;
      color: var(--td-text-color-primary, rgba(0, 0, 0, 0.9));
      text-decoration: none;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      transition: background-color 0.15s, color 0.15s;
    }

    .docs-side__link:hover {
      background: var(--td-bg-color-container-hover, #f3f3f3);
    }

    .docs-side__link--active {
      background: var(--td-brand-color, #0052d9);
      color: #fff;
    }

    .docs-side__link--active:hover {
      background: var(--td-brand-color-active, #003cab);
      color: #fff;
    }

    .docs-nav-mask {
      display: none;
    }

    // --------------------------------------------------------------- content
    .docs-content {
      flex: 1 1 auto;
      min-width: 0;
      display: flex;
      flex-direction: column;
    }

    .docs-layout {
      display: flex;
      align-items: flex-start;
      gap: 24px;
      padding: 0 24px 0 48px;
    }

    .docs-main {
      flex: 1 1 auto;
      min-width: 0;
      max-width: 780px;
    }

    // ---------------------------------------------------------------- footer
    .docs-footer {
      margin-top: 96px;
      padding: 56px 48px 24px;
      background: var(--td-bg-color-secondarycontainer, #f5f5f5);
      border-top: 1px solid var(--td-component-stroke, #e7e7e7);
    }

    .docs-footer__top {
      display: flex;
      gap: 48px;
    }

    .docs-footer__intro {
      flex: 1 1 300px;
      max-width: 380px;
    }

    .docs-footer__brand {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      color: var(--td-text-color-primary, rgba(0, 0, 0, 0.9));
      font-size: 22px;
      line-height: 30px;
      font-weight: 700;
      letter-spacing: -0.4px;
      text-decoration: none;
    }

    .docs-footer__brand svg {
      width: 18px;
      height: 21px;
    }

    .docs-footer__brand em {
      font-style: normal;
      font-size: 16px;
      font-weight: 500;
      color: var(--td-text-color-secondary, rgba(0, 0, 0, 0.6));
    }

    .docs-footer__tagline {
      margin: 16px 0 0;
      font-size: 13px;
      line-height: 22px;
      color: var(--td-text-color-secondary, rgba(0, 0, 0, 0.6));
    }

    .docs-footer__cols {
      flex: 1 1 auto;
      display: grid;
      grid-template-columns: repeat(3, minmax(120px, 1fr));
      gap: 32px;
      max-width: 560px;
      margin-left: auto;
    }

    .docs-footer__col h4 {
      margin: 0 0 14px;
      font-size: 14px;
      line-height: 22px;
      font-weight: 700;
      color: var(--td-text-color-primary, rgba(0, 0, 0, 0.9));
    }

    .docs-footer__col a {
      display: block;
      margin-bottom: 8px;
      font-size: 14px;
      line-height: 22px;
      color: var(--td-text-color-secondary, rgba(0, 0, 0, 0.6));
      text-decoration: none;
      transition: color 0.2s;
    }

    .docs-footer__col a:hover {
      color: var(--td-brand-color, #0052d9);
    }

    .docs-footer__bottom {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid var(--td-component-stroke, #e7e7e7);
      font-size: 12px;
      line-height: 20px;
      color: var(--td-text-color-secondary, rgba(0, 0, 0, 0.6));
    }

    .docs-footer__sep {
      color: var(--td-component-stroke, #e7e7e7);
    }

    .docs-footer__spacer {
      flex: 1;
    }

    .docs-footer__badge {
      padding: 0 6px;
      border-radius: 9px;
      background: var(--td-bg-color-container-hover, #ebebeb);
      font-size: 10px;
      line-height: 18px;
    }

    // ------------------------------------------------------------ 主题浮层
    .docs-theme-fab {
      position: fixed;
      left: 50%;
      bottom: 20px;
      z-index: 40;
      display: flex;
      align-items: center;
      gap: 2px;
      padding: 4px;
      border: 1px solid var(--td-component-border, #e7e7e7);
      border-radius: 999px;
      background: var(--td-bg-color-container, #fff);
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.16);
      transform: translateX(-50%);
    }

    .docs-theme-fab__item {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 28px;
      padding: 0 12px;
      border: 0;
      border-radius: 999px;
      background: transparent;
      font: 13px/20px var(--td-font-family, sans-serif);
      color: var(--td-text-color-secondary, rgba(0, 0, 0, 0.6));
      cursor: pointer;
    }

    .docs-theme-fab__item--icon {
      width: 28px;
      padding: 0;
    }

    .docs-theme-fab__item--active {
      background: var(--td-brand-color, #0052d9);
      color: #fff;
    }

    .docs-theme-fab__item svg {
      width: 14px;
      height: 14px;
    }

    // ------------------------------------------------------------ 响应式
    @media (max-width: 1180px) {
      .docs-search-trigger {
        width: 180px;
      }

      .docs-layout {
        padding: 0 32px;
      }

      /* 顶栏 6 个外链在 1180px 以下放不下，先收起（侧栏仍在） */
      .docs-nav {
        display: none;
      }

      .docs-search-trigger {
        margin-left: auto;
      }
    }

    // 900px 以下侧栏改为抽屉；关闭时用 visibility + inert 移出键盘和读屏
    @media (max-width: 900px) {
      .docs-header__toggle {
        display: flex;
      }

      .docs-side {
        position: fixed;
        top: 64px;
        bottom: 0;
        left: 0;
        z-index: 55;
        height: auto;
        visibility: hidden;
        transform: translateX(-100%);
        transition: transform 0.2s ease, visibility 0.2s;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.16);
      }

      .docs-side--open {
        visibility: visible;
        transform: none;
      }

      .docs-side__close {
        display: flex;
      }

      .docs-theme-fab {
        display: none;
      }

      .docs-nav-mask {
        display: block;
        position: fixed;
        inset: 64px 0 0;
        z-index: 50;
        background: rgba(0, 0, 0, 0.45);
      }
    }

    @media (max-width: 960px) {
      .docs-layout {
        padding: 0 24px;
      }

      .docs-footer {
        padding: 40px 24px 20px;
      }

      .docs-footer__top {
        flex-direction: column;
        gap: 32px;
      }

      .docs-footer__intro {
        max-width: none;
      }

      .docs-footer__cols {
        max-width: none;
        margin-left: 0;
      }
    }

    @media (max-width: 720px) {
      .docs-header {
        gap: 8px;
        padding: 0 12px;
      }

      .docs-brand__sub,
      .docs-brand__badge {
        display: none;
      }

      .docs-brand__name {
        font-size: 18px;
      }

      .docs-search-trigger {
        width: auto;
        margin-left: auto;
        border-color: transparent;
        padding: 0 6px;
      }

      .docs-search-trigger__text,
      .docs-search-trigger__kbd {
        display: none;
      }

      .docs-layout {
        padding: 0 16px;
      }

      .docs-footer__cols {
        grid-template-columns: repeat(2, minmax(120px, 1fr));
      }

      .docs-footer__bottom {
        flex-wrap: wrap;
      }
    }
  `,
})
export class AppComponent {
  protected readonly version = version;
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly locale = inject(DocsLocale);

  private readonly navToggle = viewChild<ElementRef<HTMLButtonElement>>('navToggle');
  private readonly sideNav = viewChild<ElementRef<HTMLElement>>('sideNav');
  private readonly sideClose = viewChild<ElementRef<HTMLButtonElement>>('sideClose');
  private readonly componentsMenu = viewChild<ElementRef<HTMLElement>>('componentsMenu');
  private readonly versionBox = viewChild<ElementRef<HTMLElement>>('versionBox');

  /** 与样式里的抽屉断点保持一致（900px）。 */
  private readonly mobileQuery = window.matchMedia?.('(max-width: 900px)') ?? null;
  protected readonly isMobile = signal(this.mobileQuery?.matches ?? false);

  protected readonly isEn = this.locale.isEn;
  protected readonly t = computed(() => SHELL[this.locale.lang()]);
  protected readonly menu = computed(() => groupNav(this.locale.lang()));
  protected readonly shortcut = isMacPlatform() ? '⌘ K' : 'Ctrl K';

  protected readonly theme = signal<Theme>(readInitialTheme());
  protected readonly navOpen = signal(false);
  protected readonly searchOpen = signal(false);
  protected readonly componentsMenuOpen = signal(false);
  protected readonly versionMenuOpen = signal(false);
  protected readonly upstreamVersion = UPSTREAM_VERSION;

  private readonly currentPath = signal(this.normalizePath(this.router.url));

  constructor() {
    effect(() => {
      const theme = this.theme();
      const root = this.document.documentElement;
      root.setAttribute('theme-mode', theme);
      root.classList.toggle('dark', theme === 'dark');

      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch {
        // 忽略隐私模式下的写入失败
      }
    });

    effect(() => {
      this.document.body.classList.toggle('docs-nav-open', this.navOpen() && this.isMobile());
    });

    // 语言或路由变化时同步标签页标题（含英文模式）
    effect(() => {
      const item = DOCS_NAV.find((entry) => entry.path === this.currentPath());
      const lang = this.locale.lang();
      this.document.title = item
        ? `${navLabel(item, lang)} · TDesign Angular`
        : lang === 'en'
          ? 'TDesign Angular · TDesign components for Angular'
          : 'TDesign Angular · 面向 Angular 的 TDesign 组件库';
    });

    const onKeydown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        this.searchOpen.set(true);
      } else if (event.key === 'Escape') {
        if (this.componentsMenuOpen() || this.versionMenuOpen()) {
          event.preventDefault();
          this.componentsMenuOpen.set(false);
          this.versionMenuOpen.set(false);
        } else if (this.navOpen()) {
          event.preventDefault();
          this.closeNav(true);
        }
      }
    };

    this.document.addEventListener('keydown', onKeydown);
    this.destroyRef.onDestroy(() => this.document.removeEventListener('keydown', onKeydown));

    // 路由切换：同步标题、关掉抽屉，避免点链接后浮层残留
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => {
        this.currentPath.set(this.normalizePath(this.router.url));
        this.componentsMenuOpen.set(false);
        this.versionMenuOpen.set(false);
        this.closeNav(false);
      });

    const onMobileChange = (event: MediaQueryListEvent) => {
      this.isMobile.set(event.matches);
      if (!event.matches) this.closeNav(false);
    };
    this.mobileQuery?.addEventListener('change', onMobileChange);
    this.destroyRef.onDestroy(() => this.mobileQuery?.removeEventListener('change', onMobileChange));
  }

  protected setTheme(theme: Theme): void {
    this.theme.set(theme);
  }

  protected toggleTheme(): void {
    this.theme.set(this.theme() === 'dark' ? 'light' : 'dark');
  }

  protected toggleLocale(): void {
    this.locale.toggle();
  }

  protected toggleComponentsMenu(): void {
    this.componentsMenuOpen.update((open) => !open);
    this.versionMenuOpen.set(false);
  }

  protected closeComponentsMenu(): void {
    this.componentsMenuOpen.set(false);
  }

  protected toggleVersionMenu(): void {
    this.versionMenuOpen.update((open) => !open);
    this.componentsMenuOpen.set(false);
  }

  protected closeVersionMenu(): void {
    this.versionMenuOpen.set(false);
  }

  /** 点击菜单/版本选择器之外时收起，避免浮层挂在顶栏上。 */
  protected onDocumentClick(event: Event): void {
    const target = event.target as Node | null;
    if (!target) return;
    if (this.componentsMenuOpen() && !this.componentsMenu()?.nativeElement.contains(target)) {
      this.componentsMenuOpen.set(false);
    }
    if (this.versionMenuOpen() && !this.versionBox()?.nativeElement.contains(target)) {
      this.versionMenuOpen.set(false);
    }
  }

  protected toggleNav(): void {
    if (this.navOpen()) {
      this.closeNav(true);
    } else {
      this.openNav();
    }
  }

  protected openNav(): void {
    if (this.navOpen()) return;
    this.navOpen.set(true);
    // 打开后把焦点送进抽屉，读屏和键盘用户不会还留在触发按钮上
    requestAnimationFrame(() => this.sideClose()?.nativeElement.focus());
  }

  protected closeNav(restoreFocus: boolean): void {
    if (!this.navOpen()) return;
    this.navOpen.set(false);
    if (restoreFocus && this.isMobile()) {
      requestAnimationFrame(() => this.navToggle()?.nativeElement.focus());
    }
  }

  /** 抽屉打开时把 Tab / Shift+Tab 限制在侧栏内。 */
  protected onSideKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Tab' || !this.isMobile() || !this.navOpen()) return;

    const root = this.sideNav()?.nativeElement;
    if (!root) return;

    const focusables = Array.from(
      root.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
    ).filter((element) => element.offsetParent !== null);
    if (!focusables.length) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = this.document.activeElement as HTMLElement | null;

    if (event.shiftKey) {
      if (active === first || !root.contains(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  private normalizePath(url: string): string {
    return url.split('?')[0].split('#')[0];
  }
}
