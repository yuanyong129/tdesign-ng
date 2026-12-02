import { Directive, TemplateRef, inject } from '@angular/core';

/**
 * 自定义树节点的内容，模板上下文为 `{ $implicit: TreeNodeModel, node: TreeNodeModel }`。
 *
 * ```html
 * <t-tree [data]="data">
 *   <ng-template tTreeLabel let-node>
 *     <span class="demo-node">{{ node.label }}（{{ node.value }}）</span>
 *   </ng-template>
 * </t-tree>
 * ```
 */
@Directive({
  selector: '[tTreeLabel]',
  standalone: true,
})
export class TTreeLabelTemplate {
  /** 模板引用。 */
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/**
 * 自定义展开图标，模板上下文为 `{ $implicit: TreeNodeModel, node: TreeNodeModel }`。
 *
 * ```html
 * <t-tree [data]="data">
 *   <ng-template tTreeIcon let-node>
 *     <span class="demo-icon">{{ node.expanded ? '−' : '+' }}</span>
 *   </ng-template>
 * </t-tree>
 * ```
 */
@Directive({
  selector: '[tTreeIcon]',
  standalone: true,
})
export class TTreeIconTemplate {
  /** 模板引用。 */
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/** 自定义空数据内容。 */
@Directive({
  selector: '[tTreeEmpty]',
  standalone: true,
})
export class TTreeEmptyTemplate {
  /** 模板引用。 */
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/**
 * 节点操作区内容，渲染在节点文案右侧的 `.t-tree__operations` 里；
 * 模板上下文为 `{ $implicit: TreeNodeModel, node: TreeNodeModel }`。
 *
 * 操作区内的点击不会触发节点激活 / 展开；是否显示、是否对禁用节点显示由模板自行决定
 * （vendor 没有「hover 才显示」的样式规则）。
 *
 * ```html
 * <t-tree [data]="data">
 *   <ng-template tTreeOperations let-node>
 *     <t-button size="small" variant="text" (click)="remove(node)">删除</t-button>
 *   </ng-template>
 * </t-tree>
 * ```
 */
@Directive({
  selector: '[tTreeOperations]',
  standalone: true,
})
export class TTreeOperationsTemplate {
  /** 模板引用。 */
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}
