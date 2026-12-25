import { InjectionToken } from '@angular/core';
import type { Content } from '../../_utils/content';

/** 分割方向。 */
export const SPLIT_DIRECTIONS = ['horizontal', 'vertical'] as const;
export type SplitDirection = (typeof SPLIT_DIRECTIONS)[number];

/** 全局面板尺寸限制（px）。 */
export interface SplitPanelSize {
  min?: number;
  max?: number;
}

/** 拖拽条内联样式，与上游 `Styles` 对齐。 */
export interface SplitStyle {
  [css: string]: string | number;
}

/** 拖拽条图标：字符串或模板。 */
export type SplitDraggerIcon = Content;

/** TSplit 提供给 TSplitPanel 的父级能力：返回该面板当前的内联 flex 值。 */
export interface SplitParent {
  panelFlex(panel: unknown): string;
}

export const SPLIT_PARENT = new InjectionToken<SplitParent>('T_SPLIT_PARENT');
