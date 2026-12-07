/**
 * 列表虚拟滚动的纯计算。
 *
 * 固定行高窗口化：给定总条数、行高、滚动位置与可视高度，算出需要渲染的区间。
 * 单独抽成纯函数，便于在 Node 里覆盖边界（0 条、滚到底、buffer 越界、非法行高）。
 */

/** vendor 默认行高：item 上下 padding 12px×2 + body-medium 行高 22px（分隔线用 ::after 绘制，不占高度）。 */
export const LIST_DEFAULT_ROW_HEIGHT = 46;

/** 与上游 `useVirtualScrollNew` 一致的默认 buffer。 */
export const LIST_DEFAULT_BUFFER_SIZE = 10;

/** 数据模式虚拟滚动未显式给高度时的兜底可视高度（px）。 */
export const LIST_VIRTUAL_DEFAULT_HEIGHT = 300;

export interface ListVisibleRange {
  /** 首个渲染下标（含）。 */
  start: number;
  /** 结束下标（不含）。 */
  end: number;
  /** 首行相对内容顶部的偏移（px），用于 translateY。 */
  offset: number;
  /** 全部行的总高度（px），用于占位撑开滚动条。 */
  totalHeight: number;
  /** 实际渲染行数 = end - start。 */
  visibleCount: number;
}

/**
 * 计算固定行高虚拟列表的渲染区间。
 *
 * - `total` / `rowHeight` / `scrollTop` / `viewportHeight` / `buffer` 的非法值都会被归一化；
 * - `rowHeight <= 0` 或非有限数回落到 {@link LIST_DEFAULT_ROW_HEIGHT}；
 * - `scrollTop` 会夹到 `[0, totalHeight - viewportHeight]`，滚到底时不会渲染到数组外；
 * - `buffer` 是可视区上下各多渲染的行数，窗口始终至少包含一行。
 */
export function visibleRange(
  total: number,
  rowHeight: number,
  scrollTop: number,
  viewportHeight: number,
  buffer = 0,
): ListVisibleRange {
  const count = Number.isFinite(total) ? Math.max(0, Math.floor(total)) : 0;
  const row = Number.isFinite(rowHeight) && rowHeight > 0 ? rowHeight : LIST_DEFAULT_ROW_HEIGHT;
  const height = Number.isFinite(viewportHeight) ? Math.max(0, viewportHeight) : 0;
  const bufferSize = Number.isFinite(buffer) ? Math.max(0, Math.floor(buffer)) : 0;
  const totalHeight = count * row;

  if (count === 0) {
    return { start: 0, end: 0, offset: 0, totalHeight: 0, visibleCount: 0 };
  }

  const maxScrollTop = Math.max(0, totalHeight - height);
  const top = Number.isFinite(scrollTop) ? Math.min(Math.max(0, scrollTop), maxScrollTop) : 0;
  const first = Math.min(count - 1, Math.max(0, Math.floor(top / row)));
  const rowsInView = Math.max(1, Math.ceil(height / row));

  const start = Math.max(0, first - bufferSize);
  const end = Math.min(count, first + rowsInView + bufferSize);

  return {
    start,
    end,
    offset: start * row,
    totalHeight,
    visibleCount: end - start,
  };
}
