import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import apiData from '../../api/api.generated.json';
import { DOCS_GUIDES, groupNav } from '../nav';
import { PageNav } from '../page-nav';

interface ApiSummary {
  inputs: { internal?: boolean }[];
  outputs: unknown[];
}

const COMPONENTS = Object.values((apiData as { components: Record<string, ApiSummary> }).components);

/**
 * 组件概览（对齐官方「组件概览」页）。
 *
 * 数据全部来自构建期生成物，不手写数量：`api.generated.json` 统计 API 类/属性/事件，
 * `nav.ts` 提供分组与顺序。新增组件后这里自动更新，不需要改本文件。
 */
@Component({
  selector: 'docs-overview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, PageNav],
  template: `
    <article class="docs-page">
      <h1 class="docs-page__title">组件概览</h1>
      <p class="docs-page__lead">
        TDesign Angular 当前收录 {{ stats().pages }} 个组件页面、{{ stats().classes }} 个 API 类
        （含子组件），共 {{ stats().inputs }} 个输入属性、{{ stats().outputs }} 个事件。
        API 以 tdesign-vue-next 1.20.11 为唯一真源，组件样式来自 tdesign-common。
      </p>

      <h2 class="docs-section__title" id="overview-groups">按分类浏览</h2>
      <div class="overview-groups">
        @for (group of groups(); track group.title) {
          <section class="overview-group">
            <h3 class="overview-group__title">
              {{ group.title }}
              <span class="overview-group__count">{{ group.items.length }}</span>
            </h3>
            <ul class="overview-group__list">
              @for (item of group.items; track item.path) {
                <li><a [routerLink]="item.path">{{ item.label }}</a></li>
              }
            </ul>
          </section>
        }
      </div>

      <h2 class="docs-section__title" id="overview-api">API 数据</h2>
      <ul class="overview-stats">
        <li class="overview-stats__item">
          <span class="overview-stats__num">{{ stats().classes }}</span>
          <span class="overview-stats__label">API 类（含子组件）</span>
        </li>
        <li class="overview-stats__item">
          <span class="overview-stats__num">{{ stats().inputs }}</span>
          <span class="overview-stats__label">输入属性</span>
        </li>
        <li class="overview-stats__item">
          <span class="overview-stats__num">{{ stats().outputs }}</span>
          <span class="overview-stats__label">事件</span>
        </li>
      </ul>
      <p>
        组件页的 API 表格由 <code>scripts/gen-api-docs.mjs</code> 解析源码 TSDoc 生成，
        与源码保持一致；对齐契约由 <code>scripts/align-check.mjs</code> 维护，
        未实现的上游属性都登记了原因。多语言描述（<code>&#64;zh</code> / <code>&#64;en</code>）随表格一起生成。
      </p>

      @if (hiddenPages().length) {
        <h2 class="docs-section__title" id="overview-other">其他页面</h2>
        <p>以下页面保留独立路由，方便深链与搜索；侧边栏按官方结构不单独列出。</p>
        <ul class="overview-other">
          @for (item of hiddenPages(); track item.path) {
            <li><a [routerLink]="item.path">{{ item.label }}</a></li>
          }
        </ul>
      }

      <docs-page-nav current="/overview" />
    </article>
  `,
  styles: `
    .overview-groups {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 24px;
      margin-top: 16px;
    }

    .overview-group {
      padding: 16px 20px;
      border: 1px solid var(--td-component-border);
      border-radius: 6px;
      background: var(--td-bg-color-container);
    }

    .overview-group__title {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 0 0 10px;
      font-size: 15px;
      line-height: 24px;
      font-weight: 700;
      color: var(--td-text-color-primary);
    }

    .overview-group__count {
      padding: 0 6px;
      border-radius: 9px;
      background: var(--td-bg-color-container-hover);
      color: var(--td-text-color-placeholder);
      font-size: 11px;
      line-height: 18px;
      font-weight: 500;
    }

    .overview-group__list,
    .overview-other {
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .overview-group__list li,
    .overview-other li {
      display: inline-block;
      margin: 0 12px 6px 0;
    }

    .overview-group__list a,
    .overview-other a {
      font-size: 13px;
      line-height: 22px;
      color: var(--td-text-color-secondary);
      text-decoration: none;
    }

    .overview-group__list a:hover,
    .overview-other a:hover {
      color: var(--td-brand-color);
    }

    .overview-stats {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      margin: 16px 0 24px;
      padding: 0;
      list-style: none;
    }

    .overview-stats__item {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 140px;
      padding: 14px 18px;
      border: 1px solid var(--td-component-border);
      border-radius: 6px;
    }

    .overview-stats__num {
      font-size: 24px;
      line-height: 32px;
      font-weight: 700;
      color: var(--td-brand-color);
    }

    .overview-stats__label {
      font-size: 12px;
      line-height: 20px;
      color: var(--td-text-color-placeholder);
    }

    code {
      padding: 1px 5px;
      border-radius: 3px;
      background: var(--td-bg-color-container-hover);
      font-family: var(--td-font-family-mono, ui-monospace, monospace);
      font-size: 13px;
    }

    p {
      line-height: 1.8;
    }
  `,
})
export class OverviewDocs {
  protected readonly groups = computed(() => groupNav('zh'));
  protected readonly hiddenPages = computed(() => DOCS_GUIDES);

  protected readonly stats = computed(() => ({
    pages: this.groups().reduce((sum, group) => sum + group.items.length, 0),
    classes: COMPONENTS.length,
    inputs: COMPONENTS.reduce(
      (sum, component) => sum + component.inputs.filter((input) => !input.internal).length,
      0,
    ),
    outputs: COMPONENTS.reduce((sum, component) => sum + component.outputs.length, 0),
  }));
}
