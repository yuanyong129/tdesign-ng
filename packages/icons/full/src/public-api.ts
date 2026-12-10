import { registerTDesignIcons } from '@tdesign-ng/icons';
import { TD_ICONS_FULL } from './icons.full.generated';

export { TD_ICONS_FULL, TD_ICON_NAMES_FULL } from './icons.full.generated';

/**
 * 一次性把上游全量图标注册进 `TIcon` 的运行时注册表。
 *
 * 幂等，可以在 `main.ts` / `app.config.ts` 里调用：
 * ```ts
 * import { registerAllTDesignIcons } from '@tdesign-ng/icons/full';
 * registerAllTDesignIcons();
 * ```
 *
 * 全量图标约 1.4 MB 源码（gzip 后远小于此），不需要全量时请继续用主入口的 curated 子集。
 */
export function registerAllTDesignIcons(): void {
  registerTDesignIcons(TD_ICONS_FULL);
}
