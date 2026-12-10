// 全量图标入口已落地：页面只依赖这三个导出，以后换数据源仍只改本文件。
import { TD_ICON_NAMES_FULL, registerAllTDesignIcons } from '@tdesign-ng/icons/full';

export const ICON_NAMES: readonly string[] = TD_ICON_NAMES_FULL;
export const ICON_TOTAL = ICON_NAMES.length;
export function ensureIconsRegistered(): void {
  registerAllTDesignIcons();
}
