import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import apiData from './api.generated.json';
import { DocsLocale } from '../docs/docs-locale';
import type { DocsLang } from '../docs/docs-locale';

/** api.generated.json 的结构（由 scripts/gen-api-docs.mjs 生成）。 */
interface ApiInput {
  name: string;
  type: string;
  default?: string;
  required?: boolean;
  zh: string;
  en: string;
  values: string[];
  deprecated?: boolean;
  internal?: boolean;
}

interface ApiOutput {
  name: string;
  type: string;
  zh: string;
  en: string;
}

interface ApiComponent {
  className: string;
  selector: string;
  file: string;
  inputs: ApiInput[];
  outputs: ApiOutput[];
}

const COMPONENTS = (apiData as { components: Record<string, ApiComponent> }).components;

/**
 * 渲染组件 API 表格。
 *
 * 数据来自 scripts/gen-api-docs.mjs 解析组件源码的 TSDoc 生成，
 * 因此表格与源码永远一致 —— 新增输入属性只要写好注释，这里会自动出现。
 *
 * 用 `@internal` 标记的属性不会出现在表格里。
 *
 * 说明：曾尝试用 `import('./api.generated.json')` 把数据挪出共享 chunk，
 * 但 Angular 19 dev-server 下该 JSON 动态 chunk 不会 resolve（表格永久 loading），
 * 已回退为静态 import；预算优化改用 C3 的页面级 CSS 拆分。
 */
@Component({
  selector: 'api-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'data-api-ready': 'true',
  },
  template: `
    @if (entry(); as component) {
      <div class="api-table__meta">
        <code>{{ component.selector }}</code>
        <span class="api-table__file">{{ component.file }}</span>
      </div>

      <table class="api-table api-table--props">
        <caption>
          Props
        </caption>
        <thead>
          <tr>
            <th>{{ ui().prop }}</th>
            <th>{{ ui().type }}</th>
            <th>{{ ui().default }}</th>
            <th>{{ ui().values }}</th>
            <th>{{ ui().description }}</th>
          </tr>
        </thead>
        <tbody>
          @for (item of inputs(); track item.name) {
            <tr>
              <td>
                <code>{{ item.name }}</code>
                @if (item.required) {
                  <span class="api-table__required" [attr.title]="ui().required">*</span>
                }
                @if (item.deprecated) {
                  <span class="api-table__deprecated">{{ ui().deprecated }}</span>
                }
              </td>
              <td><code class="api-table__type">{{ item.type }}</code></td>
              <td>
                @if (item.default && item.default !== 'undefined') {
                  <code class="api-table__type">{{ item.default }}</code>
                } @else {
                  <span class="api-table__empty">—</span>
                }
              </td>
              <td>
                @if (item.values.length) {
                  <span class="api-table__values">
                    @for (value of item.values; track value) {
                      <code>{{ value }}</code>
                    }
                  </span>
                } @else {
                  <span class="api-table__empty">—</span>
                }
              </td>
              <td>{{ text(item) }}</td>
            </tr>
          }
        </tbody>
      </table>

      @if (outputs().length) {
        <table class="api-table api-table--events">
          <caption>
            Events
          </caption>
          <thead>
            <tr>
              <th>{{ ui().event }}</th>
              <th>{{ ui().params }}</th>
              <th>{{ ui().description }}</th>
            </tr>
          </thead>
          <tbody>
            @for (item of outputs(); track item.name) {
              <tr>
                <td><code>{{ item.name }}</code></td>
                <td><code class="api-table__type">{{ item.type }}</code></td>
                <td>{{ text(item) }}</td>
              </tr>
            }
          </tbody>
        </table>
      }
    } @else {
      <p class="api-table__empty">
        {{ ui().missingPrefix }}<code>{{ component() }}</code>{{ ui().missingSuffix }}
      </p>
    }
  `,
  styles: [
    `
      .api-table__meta {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 16px 0 8px;
        color: var(--td-text-color-secondary);
        font-size: 12px;
      }
      .api-table__meta code {
        color: var(--td-text-color-primary);
        font-size: 13px;
      }
      .api-table__file {
        opacity: 0.7;
      }
      .api-table {
        width: 100%;
        margin: 0 0 24px;
        border-collapse: collapse;
        font-size: 14px;
        border: 1px solid var(--td-component-border);
      }
      .api-table caption {
        text-align: left;
        font-weight: 600;
        padding: 0 0 8px;
        color: var(--td-text-color-primary);
      }
      .api-table th,
      .api-table td {
        padding: 10px 12px;
        text-align: left;
        vertical-align: top;
        border-bottom: 1px solid var(--td-component-border);
        color: var(--td-text-color-primary);
      }
      .api-table th {
        background: var(--td-bg-color-container-hover, #f3f3f3);
        font-weight: 500;
        color: var(--td-text-color-secondary);
        white-space: nowrap;
      }
      .api-table tr:last-child td {
        border-bottom: none;
      }
      .api-table code {
        font-family: var(--td-font-family-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
        background: var(--td-bg-color-container-hover, #f3f3f3);
        padding: 1px 5px;
        border-radius: 3px;
        font-size: 13px;
      }
      .api-table__type {
        background: none;
        padding: 0;
        font-size: 13px;
        word-break: break-word;
      }
      /* 固定列宽：auto 布局下「类型」列会被挤窄，camelCase 类型名（如 TimelineLabelAlign）
         会被 break-word 从中间掰断。固定百分比后类型列有足够宽度整词显示。 */
      .api-table--props {
        table-layout: fixed;
      }
      .api-table--props th:nth-child(1) {
        width: 16%;
      }
      .api-table--props th:nth-child(2) {
        width: 22%;
      }
      .api-table--props th:nth-child(3) {
        width: 14%;
      }
      .api-table--props th:nth-child(4) {
        width: 21%;
      }
      .api-table--props th:nth-child(5) {
        width: 27%;
      }
      .api-table--events {
        table-layout: fixed;
      }
      .api-table--events th:nth-child(1) {
        width: 20%;
      }
      .api-table--events th:nth-child(2) {
        width: 30%;
      }
      .api-table--events th:nth-child(3) {
        width: 50%;
      }
      .api-table__values {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
      }
      .api-table__required {
        color: var(--td-error-color, #d54941);
        margin-left: 2px;
      }
      .api-table__deprecated {
        margin-left: 6px;
        font-size: 12px;
        color: var(--td-warning-color, #e37318);
        border: 1px solid currentColor;
        border-radius: 3px;
        padding: 0 4px;
      }
      .api-table__empty {
        color: var(--td-text-color-placeholder);
        margin: 8px 0;
      }
    `,
  ],
})
export class ApiTable {
  /** 组件类名，例如 `TButton`。 */
  readonly component = input.required<string>();

  /**
   * 说明列的语言；不传时跟随文档站右上角的语言开关。
   * 页面文件无需改动即可接入英文描述（`@en` 由 gen-api-docs 生成）。
   */
  readonly locale = input<DocsLang>();

  private readonly docsLocale = inject(DocsLocale);

  /** 实际生效的语言：显式 input 优先，否则用全局开关。 */
  protected readonly activeLocale = computed<DocsLang>(() => this.locale() ?? this.docsLocale.lang());

  protected readonly ui = computed(() => API_TEXT[this.activeLocale()]);

  protected readonly entry = computed<ApiComponent | undefined>(() => COMPONENTS[this.component()]);

  protected readonly inputs = computed<ApiInput[]>(() => (this.entry()?.inputs ?? []).filter((i) => !i.internal));

  protected readonly outputs = computed<ApiOutput[]>(() => this.entry()?.outputs ?? []);

  protected text(item: ApiInput | ApiOutput): string {
    return (this.activeLocale() === 'en' ? item.en : item.zh) || item.zh || item.en;
  }
}

const API_TEXT = {
  zh: {
    prop: '属性',
    type: '类型',
    default: '默认值',
    values: '可选值',
    description: '说明',
    event: '事件',
    params: '回调参数',
    required: '必填',
    deprecated: '已废弃',
    missingPrefix: '没有找到组件 ',
    missingSuffix: ' 的 API 数据，请检查 scripts/gen-api-docs.mjs 的解析结果。',
  },
  en: {
    prop: 'Property',
    type: 'Type',
    default: 'Default',
    values: 'Values',
    description: 'Description',
    event: 'Event',
    params: 'Parameters',
    required: 'Required',
    deprecated: 'Deprecated',
    missingPrefix: 'No API data found for ',
    missingSuffix: '. Check the output of scripts/gen-api-docs.mjs.',
  },
} as const;
