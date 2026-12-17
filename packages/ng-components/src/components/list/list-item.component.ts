import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';

/**
 * @zh 列表项
 * @en List item
 */
@Component({
  selector: 't-list-item',
  standalone: true,
  templateUrl: './list-item.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    // 宿主在投影模式里出现在 <ul class="t-list__inner"> 下；内部 <li> 设为 role="none"，
    // 由宿主承担 listitem 语义，避免 ul 的直接子节点不是 listitem。
    role: 'listitem',
  },
})
export class TListItem {
  /** @zh 列表项内容，也可以在宿主内投影 @en Item content, can also be projected into the host */
  readonly content = input<string | undefined>(undefined);

  /** @zh 列表项操作区内容 @en Item action content */
  readonly action = input<string | undefined>(undefined);
}
