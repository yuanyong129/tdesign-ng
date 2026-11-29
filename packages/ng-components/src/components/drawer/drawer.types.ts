import type { Content } from '../../_utils/content';
import type { TemplateRef } from '@angular/core';
import type { ButtonShape, ButtonSize, ButtonTheme, ButtonVariant } from '../button/button.types';
import type { LoadingOptions } from '../loading/loading.types';
import type { OverlayAttachNode } from '../../_utils/overlay-attachment';

export type DrawerContent = Content;
/** Same-document target; omitted/invalid targets keep the original rendering location. */
export type DrawerAttachNode = OverlayAttachNode;
/** Supported TButton options. Native navigation, form submission and arbitrary attributes are excluded. */
export interface DrawerButtonOptions {
  content?: DrawerContent;
  theme?: ButtonTheme;
  variant?: ButtonVariant;
  shape?: ButtonShape;
  size?: ButtonSize;
  block?: boolean;
  ghost?: boolean;
  disabled?: boolean;
  loading?: boolean;
  loadingProps?: LoadingOptions;
  /** Replaces the default Drawer action; the callback owns confirm/cancel/close behavior. */
  onClick?: (context: { e: MouseEvent }) => void;
}
export type DrawerActionButton = string | DrawerButtonOptions | TemplateRef<unknown> | null | undefined;

/** 抽屉出现的方向。 */
export const DRAWER_PLACEMENTS = ['left', 'right', 'top', 'bottom'] as const;

export type DrawerPlacement = (typeof DRAWER_PLACEMENTS)[number];

/** 抽屉与页面的关系。 */
export const DRAWER_MODES = ['overlay', 'push'] as const;

export type DrawerMode = (typeof DRAWER_MODES)[number];

/** CSS pixel limits; invalid limits fall back to 8px / available frame size. */
export interface DrawerSizeDragLimit { min: number; max: number; }
/** Emitted continuously during resizing; keyboard resizing additionally supports accessible separators. */
export interface DrawerSizeDragContext { e: MouseEvent | KeyboardEvent; size: number; }

/** 关闭来源。 */
export type DrawerCloseTrigger = 'esc' | 'close-btn' | 'cancel' | 'overlay';

export interface DrawerCloseEvent {
  /** 触发关闭的来源 */
  trigger: DrawerCloseTrigger;
  /** 原始事件 */
  event?: MouseEvent | KeyboardEvent;
}
