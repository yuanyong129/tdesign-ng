import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
} from '@angular/core';
import { SPLIT_PARENT } from './split.types';

/**
 * @zh 分隔面板
 * @en Split panel
 */
@Component({
  selector: 't-split-panel',
  standalone: true,
  templateUrl: './split-panel.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 't-split__panel',
    '[style.flex]': 'flexStyle()',
  },
})
export class TSplitPanel {
  /** @zh 初始面板大小，支持数字 px 或 '百分比' 字符串 @en Initial panel size; number in px or percentage string @defaultValue undefined */
  readonly defaultSize = input<string | number | undefined>(undefined);

  /** @zh 当前面板的最大尺寸，支持数字 px 或 '百分比' 字符串；继承父级 panelSize.max @en Maximum panel size; inherits parent panelSize.max @defaultValue undefined */
  readonly max = input<string | number | undefined>(undefined);

  /** @zh 当前面板的最小尺寸，支持数字 px 或 '百分比' 字符串；继承父级 panelSize.min @en Minimum panel size; inherits parent panelSize.min @defaultValue undefined */
  readonly min = input<string | number | undefined>(undefined);

  /** @zh 是否允许拖拽调整该面板 @en Whether this panel can be resized by dragging @defaultValue true */
  readonly resizable = input(true, { transform: booleanAttribute });

  private readonly parent = inject(SPLIT_PARENT, { optional: true });

  /** 由 TSplit 计算的面板 flex 值；未初始化时与上游一致使用 `1 1 0`。 */
  protected readonly flexStyle = computed(() => this.parent?.panelFlex(this) ?? '1 1 0');
}
