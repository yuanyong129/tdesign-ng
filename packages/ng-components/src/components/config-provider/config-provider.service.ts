import {
  Injectable,
  computed,
  inject,
  signal,
  type Signal,
} from '@angular/core';
import type { OverlayAttachNode } from '../../_utils/overlay-attachment';
import zhCN from '../../locale/zh_CN';
import type { TConfigText, TGlobalConfig } from './config-provider.types';

/** 只递归合并普通对象；数组、模板与 DOM 节点按值替换。 */
export function mergeGlobalConfig(
  base: TGlobalConfig,
  override: TGlobalConfig | undefined,
): TGlobalConfig {
  const plain = (value: unknown): value is Record<string, unknown> =>
    !!value &&
    typeof value === 'object' &&
    Object.getPrototypeOf(value) === Object.prototype;
  const merge = (
    a: Record<string, unknown>,
    b: Record<string, unknown>,
  ): Record<string, unknown> => {
    const result = { ...a };
    for (const key of Object.keys(b)) {
      if (
        key === '__proto__' ||
        key === 'constructor' ||
        key === 'prototype' ||
        b[key] === undefined
      )
        continue;
      result[key] =
        plain(a[key]) && plain(b[key]) ? merge(a[key], b[key]) : b[key];
    }
    return result;
  };
  return merge(base, override ?? {}) as TGlobalConfig;
}

export function formatConfigText(
  text: TConfigText | undefined,
  values: Record<string, string | number>,
): string {
  if (typeof text === 'function') return text(values);
  let result = text ?? '';
  const variants = result.split('|').map((part) => part.trim());
  if (variants.length === 3 && typeof values['count'] === 'number')
    result =
      variants[values['count'] === 0 ? 0 : values['count'] === 1 ? 1 : 2];
  return result.replace(/\{(\w+)\}/g, (token, key: string) =>
    String(values[key] ?? token),
  );
}

/** Provider 子树独立配置，嵌套时继承父级，缺省使用简体中文。 */
@Injectable({ providedIn: 'root' })
export class TConfigService {
  private readonly parent = inject(TConfigService, {
    skipSelf: true,
    optional: true,
  });
  private readonly state = signal<TGlobalConfig>({});
  readonly config: Signal<TGlobalConfig> = computed<TGlobalConfig>(() =>
    mergeGlobalConfig(this.parent?.config() ?? zhCN, this.state()),
  );
  setConfig(config: TGlobalConfig | undefined): void {
    this.state.set(config ?? {});
  }
  animationEnabled(type: 'ripple' | 'expand' | 'fade'): boolean {
    const options = this.config().animation;
    return (
      (!options?.include || options.include.includes(type)) &&
      !options?.exclude?.includes(type)
    );
  }
  attach(
    component: 'dialog' | 'drawer' | 'popup' | 'imageViewer',
  ): OverlayAttachNode {
    const value = this.config().attach;
    return value &&
      typeof value === 'object' &&
      Object.getPrototypeOf(value) === Object.prototype
      ? (value as Partial<Record<typeof component, OverlayAttachNode>>)[
          component
        ]
      : (value as OverlayAttachNode);
  }
}
