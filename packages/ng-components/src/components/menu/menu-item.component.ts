import { InitialRender } from '../../_utils/initial-render';
import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  forwardRef,
  inject,
  input,
  output,
} from '@angular/core';
import { Router } from '@angular/router';
import { navigateTo, resolveRouteUrl } from '../../_utils/router-link';
import { T_MENU, T_MENU_NODE, T_SUBMENU, asTemplate } from './menu.types';
import type {
  MenuClickEvent,
  MenuContent,
  MenuNode,
  MenuRouteTarget,
  MenuTarget,
  MenuValue,
} from './menu.types';

/**
 * 菜单项：`value` 与菜单的选中值比较，命中时高亮。
 * @zh 菜单项 @en Menu item
 */
@Component({
  selector: 't-menu-item',
  hostDirectives: [InitialRender],
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './menu-item.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    role: 'menuitem',
    'data-t-menu-node': '',
    '[class]': 'classes()',
    '[attr.tabindex]': 'disabled() ? -1 : 0',
    '[attr.aria-disabled]': "disabled() ? 'true' : null",
    '[attr.aria-selected]': "isActive() ? 'true' : 'false'",
    '(click)': 'handleClick($event)',
    '(keydown)': 'handleKeydown($event)',
  },
  providers: [{ provide: T_MENU_NODE, useExisting: forwardRef(() => TMenuItem) }],
})
export class TMenuItem implements MenuNode {
  readonly kind = 'menu-item' as const;

  /** @zh 菜单项取值，与菜单的 `value` 比较决定是否选中 @en Menu item value @defaultValue undefined */
  readonly value = input<MenuValue | undefined>(undefined);

  /** @zh 菜单项图标 @en Icon of the menu item @defaultValue undefined */
  readonly icon = input<MenuContent>(undefined);

  /** @zh 菜单项文本，也可直接用内容投影 @en Text of the menu item, or use content projection @defaultValue undefined */
  readonly content = input<MenuContent>(undefined);

  /** @zh 是否禁用 @en Whether the menu item is disabled @defaultValue false */
  readonly disabled = input(false, { transform: booleanAttribute });

  /** @zh 链接地址，设置后菜单项渲染为 `a` 标签 @en Link href, renders an anchor when set @defaultValue '' */
  readonly href = input('');

  /** @zh 链接的打开方式 @en Link target @defaultValue '_self' @values _blank,_self,_parent,_top */
  readonly target = input<MenuTarget>('_self');

  /**
   * @zh 路由目标，字符串按路径跳转，对象支持 path/params/query/hash；需要应用提供 `Router`（`provideRouter`），未提供时不跳转
   * @en Route target; a string path or an object with path/params/query/hash. Requires `provideRouter` in the app
   * @defaultValue undefined
   */
  readonly to = input<MenuRouteTarget | undefined>(undefined);

  /** @zh 路由跳转时是否替换当前历史记录（`replaceUrl`） @en Whether route navigation replaces the current history entry @defaultValue false */
  readonly replace = input(false, { transform: booleanAttribute });

  /**
   * @zh 是否把菜单项渲染为路由链接：为 true 时根据 `href` / `to` 解析出真实 `href` 并交给 `Router` 导航（对齐上游 `routerLink`）
   * @en Render the item as a router link: resolve `href` / `to` into a real link and let `Router` handle the navigation
   * @defaultValue false
   */
  readonly routerLink = input(false, { transform: booleanAttribute });

  /** @zh 点击菜单项，参数为 `{ e, value }` @en Emitted when the menu item is clicked */
  readonly click = output<MenuClickEvent>();

  private readonly host = inject(T_MENU, { optional: true });
  private readonly parentSubmenu = inject(T_SUBMENU, { optional: true });
  /**
   * 可选注入 `Router`：应用没有 `provideRouter` 时，`to` / `routerLink` 退化为普通菜单项，
   * 不抛依赖注入异常，也不拦截原生链接。
   */
  private readonly router = inject(Router, { optional: true });

  /** 是否处于选中状态。 */
  readonly isActive = computed(() => {
    const value = this.value();
    return value !== undefined && this.host?.activeValue() === value;
  });

  /** 菜单项没有子节点。 */
  readonly children = computed<readonly MenuNode[]>(() => []);

  protected readonly toTemplate = asTemplate;

  protected readonly classes = computed(() => {
    const classes = ['t-menu__item'];
    if (this.isActive()) classes.push('t-is-active');
    if (this.disabled()) classes.push('t-is-disabled');
    if (!this.icon()) classes.push('t-menu__item--plain');
    return classes.join(' ');
  });

  /** 渲染用的 href：显式 `href` 优先，其次是 `routerLink` 时由 `to` 解析出的地址。 */
  protected readonly linkHref = computed<string | null>(() => {
    if (this.disabled()) return null;
    const href = this.href();
    if (href) return href;
    return this.routerLink() ? resolveRouteUrl(this.router, this.to()) : null;
  });

  /** 有 `to`，或 `routerLink` + `href` 时交给 Router 导航（对齐上游 `handleClick`）。 */
  private navigate(): void {
    const to = this.to();
    const href = this.href();
    if (to === undefined && !(this.routerLink() && href)) return;
    navigateTo(this.router, to === undefined ? href : to, this.replace());
  }

  /** `routerLink` 模式下阻止浏览器默认跳转，由 `Router` 接管。 */
  protected handleAnchorClick(event: MouseEvent): void {
    if (this.routerLink() && this.router && (this.href() || this.to() !== undefined)) {
      event.preventDefault();
    }
  }

  /** 选中当前菜单项；禁用时不做任何事。 */
  protected handleClick(event: MouseEvent | KeyboardEvent): void {
    if (this.disabled()) return;
    event.stopPropagation();
    const value = this.value();
    this.host?.select(value);
    this.click.emit({ e: event, value });
    this.navigate();
    this.parentSubmenu?.closePopup();
  }

  /** Enter / 空格 等价于点击。 */
  protected handleKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    this.handleClick(event);
  }
}
