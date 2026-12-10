import { TD_ICONS } from './icons.generated';
import type { TDesignIconSource } from './icons.generated';

/**
 * 运行时图标注册表。
 *
 * 默认从 curated 子集初始化；`registerTDesignIcons()` 可以合并全量图标或业务自有图标。
 * 注册表用普通 Map（不是 signal）：注册只影响之后的首次渲染，已经渲染出来的图标不重绘。
 * 模块顶层不碰 `document`，SSR 下可安全 import。
 */
const registry = new Map<string, TDesignIconSource>(Object.entries(TD_ICONS));

/** 已解析的 SVG 模板缓存；按名字清理，避免覆盖注册后仍用旧片段。 */
const parsedCache = new Map<string, SVGSVGElement>();

/**
 * 合并/覆盖图标。幂等：重复注册同一份数据不会产生额外状态；
 * 同名图标以后注册的为准，并清掉该名字的 SVG 解析缓存。
 */
export function registerTDesignIcons(icons: Record<string, TDesignIconSource> | null | undefined): void {
  if (!icons) return;
  for (const [name, source] of Object.entries(icons)) {
    if (!source || typeof source.viewBox !== 'string' || typeof source.content !== 'string') continue;
    registry.set(name, source);
    parsedCache.delete(name);
  }
}

/** 按名字取图标源；未注册返回 undefined。 */
export function resolveTDesignIcon(name: string): TDesignIconSource | undefined {
  return registry.get(name);
}

/** 当前注册表里的全部名字（含运行时注册），按字母序。 */
export function getRegisteredIconNames(): readonly string[] {
  return [...registry.keys()].sort();
}

/** 名字是否已注册（不触发解析）。 */
export function hasTDesignIcon(name: string): boolean {
  return registry.has(name);
}

/** 读取已解析的 SVG 模板（SSR 下始终为空）。 */
export function readIconCache(name: string): SVGSVGElement | undefined {
  return parsedCache.get(name);
}

/** 写入已解析的 SVG 模板。 */
export function writeIconCache(name: string, svg: SVGSVGElement): void {
  parsedCache.set(name, svg);
}

/** 清空指定名字或全部解析缓存（注册新图标时会自动清对应项）。 */
export function clearTDesignIconCache(name?: string): void {
  if (name === undefined) parsedCache.clear();
  else parsedCache.delete(name);
}
