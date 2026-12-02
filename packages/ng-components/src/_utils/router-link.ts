import type { NavigationExtras, Router } from '@angular/router';

/**
 * 与上游路由目标对齐的通用描述：`tdesign-vue-next` 的 `MenuRoute` / `Route` 都长这个形状。
 * - `path`：路径，支持 `:param` 占位；
 * - `params`：填充 `path` 里的占位；
 * - `query`：映射为 Angular 的 `queryParams`；
 * - `hash`：映射为 Angular 的 `fragment`；
 * - `name`：Vue Router 的命名路由，Angular Router 没有等价概念，**忽略**（已在组件文档里写明）。
 */
export interface RouteTarget {
  path?: string;
  name?: string;
  hash?: string;
  query?: Record<string, string | string[]>;
  params?: Record<string, string | string[]>;
}

/** 路由目标入参：路径字符串或路由对象。 */
export type RouteTargetInput = string | RouteTarget;

/** 把 `path` 里的 `:param` 占位替换成 `params` 里的值。 */
export function routeCommands(route: RouteTarget): unknown[] {
  const path = route.path ?? '';
  if (!path) return [];
  const params = route.params ?? {};
  const resolved = path.replace(/:([A-Za-z0-9_]+)/g, (match, key: string) =>
    params[key] === undefined ? match : String(params[key]),
  );
  return [resolved];
}

/** 把 `query` / `hash` 映射成 Angular 的导航 extras。 */
export function routeExtras(route: RouteTarget, base: NavigationExtras = {}): NavigationExtras {
  const extras: NavigationExtras = { ...base };
  if (route.query) extras.queryParams = route.query;
  if (route.hash) extras.fragment = route.hash.replace(/^#/, '');
  return extras;
}

/** 解析为可渲染的真实地址（路由链接的 `href`）；无 Router 或无目标时返回 `null`。 */
export function resolveRouteUrl(
  router: Router | null,
  target: RouteTargetInput | undefined,
): string | null {
  if (!router || target === undefined) return null;
  try {
    return typeof target === 'string'
      ? router.serializeUrl(router.parseUrl(target))
      : router.serializeUrl(router.createUrlTree(routeCommands(target), routeExtras(target)));
  } catch {
    return null;
  }
}

/**
 * 交给 Angular Router 导航。
 * 导航被守卫拒绝、目标不存在或与当前地址相同时 `Router` 会返回 `false` 或拒绝 promise，
 * 这里统一吞掉，避免组件产生未处理拒绝。
 */
export function navigateTo(
  router: Router | null,
  target: RouteTargetInput | undefined,
  replace: boolean,
): void {
  if (!router || target === undefined) return;
  const extras: NavigationExtras = { replaceUrl: replace };
  const result =
    typeof target === 'string'
      ? router.navigateByUrl(target, extras)
      : router.navigate(routeCommands(target), routeExtras(target, extras));
  void result.catch(() => undefined);
}
