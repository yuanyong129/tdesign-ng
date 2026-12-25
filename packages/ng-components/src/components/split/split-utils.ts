/**
 * Split 尺寸计算的纯逻辑（与 tdesign-vue-next@1.21.1 split 的 fitSizes / getResizedSizes 对齐）。
 * 不依赖 DOM，便于单测覆盖 px / % / auto、min/max 与拖拽偏移夹取。
 */
export type SplitSizeValue = string | number | 'auto';

export interface SplitPanelSizeLimits {
  min?: number;
  max?: number;
}

export interface SplitPanelSizing {
  defaultSize?: string | number;
  min?: string | number;
  max?: string | number;
  resizable?: boolean;
}

export interface SplitBounds {
  min: number;
  max: number;
}

/**
 * 解析面板尺寸：数字按 px，`50%` 按容器总尺寸换算，`auto` / 空 / 非法值返回 undefined。
 */
export function parseSplitSize(value: SplitSizeValue | undefined, total: number): number | undefined {
  if (value === undefined || value === 'auto' || value === '') return undefined;
  if (typeof value === 'number') return value;
  const text = value.trim();
  if (!text || text === 'auto') return undefined;
  if (text.endsWith('%')) {
    const percent = Number.parseFloat(text);
    return Number.isFinite(percent) ? (percent / 100) * total : undefined;
  }
  const parsed = Number.parseFloat(text);
  return Number.isFinite(parsed) ? parsed : undefined;
}

/** 面板的 min / max 边界：面板自身配置优先于全局 panelSize，缺省 0 / Infinity。 */
export function getSplitPanelBounds(
  panel: SplitPanelSizing,
  panelSize: SplitPanelSizeLimits | undefined,
  total: number,
): SplitBounds {
  const min = parseSplitSize(panel.min ?? panelSize?.min, total) ?? 0;
  const max = parseSplitSize(panel.max ?? panelSize?.max, total) ?? Infinity;
  return { min: Math.max(0, min), max: Math.max(min, max) };
}

/** 面板默认尺寸：defaultSize 或 'auto'。 */
export function getDefaultSplitSizes(panels: readonly SplitPanelSizing[]): SplitSizeValue[] {
  return panels.map((panel) => panel.defaultSize ?? 'auto');
}

/** 相邻两个面板是否都允许拖拽。 */
export function isSplitDividerResizable(
  panels: readonly SplitPanelSizing[],
  index: number,
): boolean {
  if (index < 0 || index >= panels.length - 1) return false;
  return panels[index]?.resizable !== false && panels[index + 1]?.resizable !== false;
}

/**
 * 把期望尺寸适配到容器总尺寸：
 * 1. 无 auto 且指定尺寸总和与容器不等时按比例分配；
 * 2. 有 auto 时把剩余空间平分给 auto 面板；
 * 3. 按面板 min/max 夹取，再在可伸缩面板之间多退少补。
 */
export function fitSplitSizes(
  requestedSizes: readonly (SplitSizeValue | undefined)[],
  panels: readonly SplitPanelSizing[],
  total: number,
  panelSize?: SplitPanelSizeLimits,
): number[] {
  const count = panels.length;
  if (!count) return [];

  const parsedSizes = requestedSizes.map((size) => parseSplitSize(size, total));
  const specifiedTotal = parsedSizes.reduce<number>((sum, size) => sum + (size ?? 0), 0);
  const autoIndexes = parsedSizes
    .map((size, index) => (size === undefined ? index : -1))
    .filter((index) => index >= 0);
  const autoCount = autoIndexes.length;

  let nextSizes = parsedSizes.map((size) =>
    size === undefined ? Math.max(0, (total - specifiedTotal) / (autoCount || 1)) : size,
  );

  if (!autoCount && specifiedTotal !== total) {
    nextSizes = nextSizes.map((size) =>
      (specifiedTotal ? size / specifiedTotal : 1 / nextSizes.length) * total,
    );
  }

  const bounds = panels.map((panel) => getSplitPanelBounds(panel, panelSize, total));
  nextSizes = nextSizes.map((size, index) => {
    const bound = bounds[index];
    return Math.min(bound.max, Math.max(bound.min, size));
  });

  let difference = total - nextSizes.reduce<number>((sum, size) => sum + size, 0);
  for (let pass = 0; pass < nextSizes.length && Math.abs(difference) > 0.01; pass++) {
    const candidates = nextSizes
      .map((size, index) =>
        difference > 0
          ? size < bounds[index].max
            ? index
            : -1
          : size > bounds[index].min
            ? index
            : -1,
      )
      .filter((index) => index >= 0);
    if (!candidates.length) break;
    const share = difference / candidates.length;
    for (const index of candidates) {
      const before = nextSizes[index];
      const bound = bounds[index];
      nextSizes[index] = Math.min(bound.max, Math.max(bound.min, before + share));
      difference -= nextSizes[index] - before;
    }
  }

  return nextSizes.map((size) => Math.max(0, size));
}

/** 拖拽某个分隔条时，只改动相邻两个面板并夹到各自 min/max。 */
export function resizeSplitSizes(
  sourceSizes: readonly number[],
  index: number,
  offset: number,
  panels: readonly SplitPanelSizing[],
  total: number,
  panelSize?: SplitPanelSizeLimits,
): number[] {
  const nextSizes = [...sourceSizes];
  if (index < 0 || index >= panels.length - 1) return nextSizes;
  const previousBounds = getSplitPanelBounds(panels[index], panelSize, total);
  const nextBounds = getSplitPanelBounds(panels[index + 1], panelSize, total);
  const previousSize = sourceSizes[index] ?? 0;
  const nextSize = sourceSizes[index + 1] ?? 0;

  const minOffset = Math.max(previousBounds.min - previousSize, nextSize - nextBounds.max);
  const maxOffset = Math.min(previousBounds.max - previousSize, nextSize - nextBounds.min);
  const normalizedOffset = Math.min(maxOffset, Math.max(minOffset, offset));

  nextSizes[index] = previousSize + normalizedOffset;
  nextSizes[index + 1] = nextSize - normalizedOffset;
  return nextSizes;
}
