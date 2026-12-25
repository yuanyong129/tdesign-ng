import type {
  PositionEdge,
  ScrollToTarget,
  ScrollbarBarState,
  ScrollbarContainer,
  ScrollbarStep,
} from './scrollbar.types';

/** 单个轴向滑块的尺寸与偏移。 */
export interface ScrollbarBarMetrics {
  visible: boolean;
  size: number;
  offset: number;
}

/**
 * 计算某一轴向的滑块是否显示、尺寸与偏移（与上游 `calcBar` 同式）：
 * - 内容不超过可视区时不显示；
 * - 尺寸 = `min(clientSize, max(thumbMinSize, clientSize * clientSize / scrollSize))`；
 * - 偏移按滚动比例映射到可移动范围 `clientSize - size`。
 */
export function calcBarMetrics(
  clientSize: number,
  scrollSize: number,
  scrollOffset: number,
  thumbMinSize: number,
): ScrollbarBarMetrics {
  if (!clientSize || scrollSize <= clientSize) return { visible: false, size: 0, offset: 0 };
  const size = Math.min(clientSize, Math.max(thumbMinSize, (clientSize * clientSize) / scrollSize));
  const maxOffset = clientSize - size;
  const maxScroll = scrollSize - clientSize;
  return {
    visible: true,
    size,
    offset: maxScroll > 0 ? (scrollOffset / maxScroll) * maxOffset : 0,
  };
}

/** 尺寸值归一：数字补 `px`，字符串原样返回（与上游 `toSize` 一致）。 */
export function toCssSize(value: string | number | undefined): string | undefined {
  return typeof value === 'number' ? `${value}px` : value;
}

/** 根节点 / wrap 的内联样式归一（Angular 用短横线属性名；未设置的字段不出现）。 */
export function normalizeContainerStyle(
  container: ScrollbarContainer | undefined,
  autoresize: boolean,
): { root: Record<string, string>; wrap: Record<string, string> } {
  if (!container) return { root: {}, wrap: {} };
  const root: Record<string, string> = {};
  const wrap: Record<string, string> = {};
  const maxHeight = toCssSize(container.maxHeight);
  const maxWidth = toCssSize(container.maxWidth);
  const width = toCssSize(container.width);
  // 上游：height ?? (maxHeight != null ? (autoresize ? 'auto' : maxHeight) : undefined)
  const height =
    toCssSize(container.height) ?? (maxHeight != null ? (autoresize ? 'auto' : maxHeight) : undefined);
  if (height !== undefined) root['height'] = height;
  if (maxHeight !== undefined) {
    root['max-height'] = maxHeight;
    wrap['max-height'] = maxHeight;
  }
  if (width !== undefined) root['width'] = width;
  if (maxWidth !== undefined) {
    root['max-width'] = maxWidth;
    wrap['max-width'] = maxWidth;
  }
  return { root, wrap };
}

/**
 * `scrollTo` 参数归一：
 * - `(x, y)` → `{ left: x, top: y ?? 0 }`；
 * - `({ top, left, behavior })` → 原样保留（`behavior` 由调用方与默认行为合并）。
 */
export function normalizeScrollToTarget(
  x: number | ScrollToTarget,
  y?: number,
): ScrollToTarget {
  if (typeof x === 'number') return { left: x, top: y ?? 0 };
  return { ...x };
}

/** `scrollToEdge` 四向目标：left → 0，right → scrollWidth，top → 0，bottom → scrollHeight。 */
export function scrollEdgeTarget(position: PositionEdge, scrollWidth: number, scrollHeight: number): ScrollToTarget {
  switch (position) {
    case 'left':
      return { left: 0 };
    case 'right':
      return { left: scrollWidth };
    case 'top':
      return { top: 0 };
    default:
      return { top: scrollHeight };
  }
}

/**
 * 滚轮单次滚动距离（与上游 `getDistance` 一致）：
 * `deltaMode` 1（行）→ 16px、2（页）→ clientSize、0 → 原值；
 * 传了 number 型 step 时取 `sign(distance) * max(0, step)`，否则用原始距离。
 */
export function wheelDistance(delta: number, step: number | undefined, clientSize: number, deltaMode: number): number {
  const unit = deltaMode === 1 ? 16 : deltaMode === 2 ? clientSize : 1;
  const distance = delta * unit;
  return typeof step === 'number' ? Math.sign(distance) * Math.max(0, step) : distance;
}

/**
 * 键盘方向键的滚动增量（与上游 `handleKeydown` 一致）：ArrowLeft / ArrowRight 用 `step.x`，
 * ArrowUp / ArrowDown 用 `step.y`；未传 step 或方向轴不是 number、或按键不匹配时返回 null。
 */
export function keydownScrollDelta(
  key: string,
  step: ScrollbarStep | undefined,
): { left?: number; top?: number } | null {
  if (!step) return null;
  const { x, y } = step;
  let delta: { left?: number; top?: number } | undefined;
  switch (key) {
    case 'ArrowLeft':
      // `+ 0` 把 x <= 0 时的 -0 归一成 0，数值相同但避免 Object.is(-0, 0) 的意外
      delta = { left: typeof x === 'number' ? -Math.max(0, x) + 0 : undefined };
      break;
    case 'ArrowRight':
      delta = { left: typeof x === 'number' ? Math.max(0, x) : undefined };
      break;
    case 'ArrowUp':
      delta = { top: typeof y === 'number' ? -Math.max(0, y) + 0 : undefined };
      break;
    case 'ArrowDown':
      delta = { top: typeof y === 'number' ? Math.max(0, y) : undefined };
      break;
    default:
      return null;
  }
  if (delta.left === undefined && delta.top === undefined) return null;
  return delta;
}

/** 滑块状态比较：只有字段变化时才需要写入 signal，避免重复渲染。 */
export function sameBarState(a: ScrollbarBarState, b: ScrollbarBarState): boolean {
  return (
    a.verticalVisible === b.verticalVisible &&
    a.verticalSize === b.verticalSize &&
    a.verticalOffset === b.verticalOffset &&
    a.horizontalVisible === b.horizontalVisible &&
    a.horizontalSize === b.horizontalSize &&
    a.horizontalOffset === b.horizontalOffset
  );
}
