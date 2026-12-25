/** 滚动条可见性：常显 / 悬停（或拖拽）时显示 / 隐藏。 */
export type ScrollbarVisibility = 'always' | 'hover' | 'hide';

/** 滚动条轴向。 */
export type ScrollbarAxis = 'vertical' | 'horizontal';

/** 键盘 / 滚轮步进（px）；只对传了对应轴数值的轴生效。 */
export interface ScrollbarStep {
  x?: number;
  y?: number;
}

/** 容器尺寸：数字按 px 处理；只给 `maxHeight` / `maxWidth` 时按 `autoresize` 决定根节点高度。 */
export interface ScrollbarContainer {
  height?: string | number;
  maxHeight?: string | number;
  width?: string | number;
  maxWidth?: string | number;
}

/** `getValues()` 的返回值，字段与上游 `PositionValues` 一致。 */
export interface PositionValues {
  /** 水平滑块偏移（px，即 horizontalOffset） */
  left: number;
  /** 垂直滑块偏移（px，即 verticalOffset） */
  top: number;
  scrollLeft: number;
  scrollTop: number;
  scrollWidth: number;
  scrollHeight: number;
  clientWidth: number;
  clientHeight: number;
}

/** `scrollToEdge` 的目标边。 */
export type PositionEdge = 'left' | 'right' | 'top' | 'bottom';

/** `scrollTo` 的对象参数，字段与上游一致。 */
export interface ScrollToTarget {
  top?: number;
  left?: number;
  behavior?: ScrollBehavior;
}

/** `scrollTo` 的两种调用形态：`(x, y)` 或 `({ top, left, behavior })`。 */
export type ScrollToFn = {
  (x: number, y: number): void;
  (options: ScrollToTarget): void;
};

/** `(scroll)` 输出载荷，字段与上游 `onScroll` 参数一致。 */
export interface ScrollbarScrollEvent {
  scrollTop: number;
  scrollLeft: number;
}

/** 单个轴向滑块的尺寸与偏移（内部状态）。 */
export interface ScrollbarBarState {
  verticalVisible: boolean;
  verticalSize: number;
  verticalOffset: number;
  horizontalVisible: boolean;
  horizontalSize: number;
  horizontalOffset: number;
}
