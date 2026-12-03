import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  Injectable,
  signal,
} from '@angular/core';
import { DocsLocale } from './docs-locale';

/** 配置面板支持的值类型（保持可序列化，便于以后写进 URL / presets）。 */
export type DemoConfigValue = string | number | boolean;

export interface DemoConfigOption {
  label: string;
  value: string;
}

export interface DemoConfigControl {
  /** 传给 demo 的 key。 */
  key: string;
  /** 面板左侧 label，官方用属性名（block / shape / theme…）。 */
  label: string;
  type: 'switch' | 'select';
  /** 默认值；缺省时 switch=false、select=第一项。 */
  value?: DemoConfigValue;
  /** `type: 'select'` 时必填。 */
  options?: DemoConfigOption[];
}

export interface DemoConfigSchema {
  title?: string;
  controls: DemoConfigControl[];
}

function defaultsOf(schema: DemoConfigSchema): Record<string, DemoConfigValue> {
  const values: Record<string, DemoConfigValue> = {};
  for (const control of schema.controls) {
    values[control.key] =
      control.value ?? (control.type === 'switch' ? false : (control.options?.[0]?.value ?? ''));
  }
  return values;
}

/**
 * 示例配置面板的状态。
 *
 * 配置只属于文档站：demo 组件注入本服务、按自己的 demo id 读取值，
 * 不改变任何组件的公开 API，也不进入生成给用户复制的示例源码。
 */
@Injectable({ providedIn: 'root' })
export class DemoConfigStore {
  private readonly state = signal<Record<string, Record<string, DemoConfigValue>>>({});

  /** 首次渲染时写入默认值；已有值不覆盖，保证同一 SPA 会话里切页回来仍保留。 */
  init(id: string, schema: DemoConfigSchema): void {
    if (this.state()[id]) return;
    this.state.update((state) => ({ ...state, [id]: defaultsOf(schema) }));
  }

  values(id: string): Record<string, DemoConfigValue> {
    return this.state()[id] ?? {};
  }

  value(id: string, key: string): DemoConfigValue | undefined {
    return this.state()[id]?.[key];
  }

  set(id: string, key: string, value: DemoConfigValue): void {
    this.state.update((state) => ({
      ...state,
      [id]: { ...state[id], [key]: value },
    }));
  }

  reset(id: string, schema: DemoConfigSchema): void {
    this.state.update((state) => ({ ...state, [id]: defaultsOf(schema) }));
  }
}

/**
 * 示例卡片右侧的「配置」面板（对齐官方 Button 页第一张卡）。
 *
 * 桌面：卡片右侧 360px 一列，label + switch/select 逐行排列；
 * 移动端：由 docs.less 改为舞台下方的堆叠区。
 */
@Component({
  selector: 'docs-demo-config',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <aside class="demo-config" [attr.aria-label]="title()">
      <header class="demo-config__head">
        <svg class="demo-config__gear" viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="8" cy="8" r="2.2" fill="none" stroke="currentColor" stroke-width="1.3" />
          <path
            d="M8 1.4v1.7M8 12.9v1.7M1.4 8h1.7M12.9 8h1.7M3.3 3.3l1.2 1.2M11.5 11.5l1.2 1.2M12.7 3.3l-1.2 1.2M4.5 11.5l-1.2 1.2"
            fill="none"
            stroke="currentColor"
            stroke-width="1.2"
            stroke-linecap="round"
          />
        </svg>
        <span class="demo-config__title">{{ title() }}</span>
        @if (isMobile()) {
          <button
            type="button"
            class="demo-config__collapse"
            [attr.aria-expanded]="!collapsed()"
            [attr.aria-controls]="rowsId()"
            (click)="toggleCollapsed()"
          >
            {{ collapsed() ? expandLabel() : collapseLabel() }}
            <svg
              class="demo-config__chevron"
              [class.demo-config__chevron--open]="!collapsed()"
              viewBox="0 0 16 16"
              aria-hidden="true"
            >
              <path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        }
        <button type="button" class="demo-config__reset" (click)="reset()">{{ resetLabel() }}</button>
      </header>

      <div
        class="demo-config__rows"
        [attr.id]="rowsId()"
        [hidden]="isMobile() && collapsed()"
      >
        @for (control of schema().controls; track control.key) {
          <div class="demo-config__row">
            <label class="demo-config__label" [attr.for]="controlId(control.key)">{{ control.label }}</label>

            @if (control.type === 'switch') {
              <button
                type="button"
                role="switch"
                class="demo-config__switch"
                [class.demo-config__switch--on]="isOn(control.key)"
                [attr.id]="controlId(control.key)"
                [attr.aria-label]="control.label"
                [attr.aria-checked]="isOn(control.key)"
                (click)="toggle(control.key)"
              >
                <span class="demo-config__knob"></span>
              </button>
            } @else {
              <select
                class="demo-config__select"
                [attr.id]="controlId(control.key)"
                [value]="textValue(control.key)"
                (change)="selectValue(control.key, $event)"
              >
                @for (option of (control.options ?? []); track option.value) {
                  <option [value]="option.value">{{ option.label }}</option>
                }
              </select>
            }
          </div>
        }
      </div>
    </aside>
  `,
  styles: `
    :host {
      display: block;
      min-width: 0;
      padding: 16px 20px 24px;
      background: var(--td-bg-color-container);
      box-sizing: border-box;
    }

    .demo-config {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    .demo-config__head {
      display: flex;
      align-items: center;
      gap: 8px;
      padding-bottom: 10px;
      border-bottom: 1px solid var(--td-component-stroke);
    }

    .demo-config__gear {
      width: 15px;
      height: 15px;
      flex: none;
      color: var(--td-text-color-placeholder);
    }

    .demo-config__title {
      flex: 1;
      font-size: 14px;
      line-height: 22px;
      font-weight: 500;
      color: var(--td-text-color-primary);
    }

    .demo-config__collapse {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      padding: 0 4px;
      border: 0;
      background: transparent;
      font-size: 12px;
      line-height: 20px;
      color: var(--td-brand-color);
      cursor: pointer;
    }

    .demo-config__chevron {
      width: 12px;
      height: 12px;
      transition: transform 0.2s;
    }

    .demo-config__chevron--open {
      transform: rotate(180deg);
    }

    .demo-config__reset {
      padding: 0 4px;
      border: 0;
      background: transparent;
      font-size: 12px;
      line-height: 20px;
      color: var(--td-text-color-placeholder);
      cursor: pointer;
    }

    .demo-config__reset:hover {
      color: var(--td-brand-color);
    }

    .demo-config__rows {
      padding-top: 4px;
    }

    .demo-config__row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      min-height: 40px;
    }

    .demo-config__label {
      min-width: 0;
      font-size: 14px;
      line-height: 22px;
      color: var(--td-text-color-secondary);
      cursor: pointer;
    }

    .demo-config__switch {
      position: relative;
      flex: none;
      width: 40px;
      height: 22px;
      padding: 0;
      border: 0;
      border-radius: 11px;
      background: var(--td-gray-color-4);
      cursor: pointer;
      transition: background-color 0.2s;
    }

    .demo-config__switch--on {
      background: var(--td-brand-color);
    }

    .demo-config__knob {
      position: absolute;
      top: 2px;
      left: 2px;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      background: #fff;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.24);
      transition: transform 0.2s;
    }

    .demo-config__switch--on .demo-config__knob {
      transform: translateX(18px);
    }

    .demo-config__select {
      flex: none;
      width: 140px;
      height: 32px;
      padding: 0 8px;
      border: 1px solid var(--td-component-border);
      border-radius: 4px;
      background: var(--td-bg-color-container);
      box-sizing: border-box;
      font: 14px/22px var(--td-font-family, sans-serif);
      color: var(--td-text-color-primary);
      cursor: pointer;
    }

    .demo-config__select:hover {
      border-color: var(--td-brand-color);
    }

    @media (max-width: 900px) {
      :host {
        padding: 12px 16px 16px;
      }

      .demo-config__select {
        width: 132px;
      }
    }
  `,
})
export class DemoConfigPanel {
  readonly schema = input.required<DemoConfigSchema>();
  readonly demoId = input.required<string>();

  private readonly store = inject(DemoConfigStore);
  private readonly locale = inject(DocsLocale);
  private readonly destroyRef = inject(DestroyRef);

  /** 与 docs.less 的 900px 断点一致：移动端默认折叠配置区，避免页面过长。 */
  private readonly mobileQuery = window.matchMedia?.('(max-width: 900px)') ?? null;
  protected readonly isMobile = signal(this.mobileQuery?.matches ?? false);
  protected readonly collapsed = signal(this.mobileQuery?.matches ?? false);

  protected readonly title = computed(
    () => this.schema().title || (this.locale.isEn() ? 'Configure' : '配置'),
  );
  protected readonly resetLabel = computed(() => (this.locale.isEn() ? 'Reset' : '重置'));
  protected readonly expandLabel = computed(() => (this.locale.isEn() ? 'Expand' : '展开'));
  protected readonly collapseLabel = computed(() => (this.locale.isEn() ? 'Collapse' : '收起'));

  constructor() {
    afterNextRender(() => this.store.init(this.demoId(), this.schema()));

    const onViewportChange = (event: MediaQueryListEvent) => {
      this.isMobile.set(event.matches);
      this.collapsed.set(event.matches);
    };
    this.mobileQuery?.addEventListener('change', onViewportChange);
    this.destroyRef.onDestroy(() => this.mobileQuery?.removeEventListener('change', onViewportChange));
  }

  protected rowsId(): string {
    return `demo-config-rows-${this.demoId()}`;
  }

  protected toggleCollapsed(): void {
    this.collapsed.update((collapsed) => !collapsed);
  }

  protected controlId(key: string): string {
    return `demo-config-${this.demoId()}-${key}`;
  }

  protected isOn(key: string): boolean {
    return this.store.value(this.demoId(), key) === true;
  }

  protected textValue(key: string): string {
    const value = this.store.value(this.demoId(), key);
    return value === undefined ? '' : String(value);
  }

  protected toggle(key: string): void {
    this.store.set(this.demoId(), key, !this.isOn(key));
  }

  protected selectValue(key: string, event: Event): void {
    this.store.set(this.demoId(), key, (event.target as HTMLSelectElement).value);
  }

  protected reset(): void {
    this.store.reset(this.demoId(), this.schema());
  }
}
