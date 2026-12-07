import { Directive, TemplateRef } from '@angular/core';

/** `[tListItem]` 模板上下文：`$implicit` 是当前数据项，`index` 是它在 `items` 里的下标。 */
export interface TListItemContext {
  $implicit: any;
  index: number;
}

/**
 * 数据驱动列表的行模板（结构指令）。
 *
 * ```html
 * <t-list [items]="items">
 *   <ng-template tListItem let-item let-index="index">{{ index }} - {{ item.name }}</ng-template>
 * </t-list>
 * ```
 *
 * 只有传了 `items` 时才会渲染该模板；不传 `items` 时列表仍是原来的内容投影模式。
 */
@Directive({
  selector: '[tListItem]',
  standalone: true,
})
export class TListItemTemplate {
  constructor(readonly templateRef: TemplateRef<TListItemContext>) {}

  static ngTemplateContextGuard(
    _directive: TListItemTemplate,
    context: unknown,
  ): context is TListItemContext {
    return true;
  }
}
