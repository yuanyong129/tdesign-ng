# @tdesign-ng/icons

[TDesign](https://tdesign.tencent.com/) 图标集，Angular 版。

图标名与上游 [TDesign](https://github.com/Tencent/tdesign-icons) 完全一致，可以直接照抄 TDesign 文档里的名字。

> **状态：`0.1.0` 是首个公开预发布版本。**

## 安装

```bash
npm i @tdesign-ng/icons
```

需要在 Angular 19 及以上使用。

## 使用

`TIcon` 是 standalone 组件：

```ts
import { Component } from '@angular/core';
import { TIcon } from '@tdesign-ng/icons';

@Component({
  selector: 'app-demo',
  imports: [TIcon],
  template: `
    <t-icon name="add" />
    <t-icon name="loading" size="24px" />
  `,
})
export class DemoComponent {}
```

- 颜色走 CSS `color`（图标内部是 `fill: currentcolor`），可直接用 `--td-brand-color` 之类的令牌。
- 尺寸用 `size`，或直接给宿主元素设 `font-size`；只写数字时按 `px` 处理。
- 图标渲染为 `<t-icon class="t-icon t-icon-add">` 内嵌 SVG，可用 `.t-icon-add` 精确命中单个图标。

## 图标范围：curated 与 full

主入口 `@tdesign-ng/icons` 只内置组件库与文档示例用到的 **curated 子集（当前 71 个，见 `TD_ICON_NAMES`）**，以控制主包的解析体积。

需要上游全量图标（2358 个）时，使用次级入口：

```ts
import { registerAllTDesignIcons } from '@tdesign-ng/icons/full';

// main.ts / app.config.ts，越早越好
registerAllTDesignIcons();
```

或者按需注册一部分：

```ts
import { registerTDesignIcons } from '@tdesign-ng/icons';

registerTDesignIcons({
  'my-logo': { viewBox: '0 0 24 24', content: '<path d="..." />' },
});
```

说明：

- `registerTDesignIcons()` 是幂等的，同名图标以后注册的为准；注册只影响之后的渲染，已经渲染出来的同名图标不会重绘。
- 注册表是普通 Map，模块顶层不访问 `document`，SSR 下可以安全 import；真正的 SVG 解析仍然在浏览器里进行。
- 未注册的名字会在控制台提示改用 `import { registerAllTDesignIcons } from '@tdesign-ng/icons/full'`。
- 全量生成物约 1.4 MB 源码（TS），构建后的 FESM 体积会小于源码；只需要少量图标时请保持主入口，避免把全量打进 bundle。

## 生成与校验

图标产物由同一脚本生成两份：

- `packages/icons/src/icons.generated.ts`：主入口 curated
- `packages/icons/full/src/icons.full.generated.ts`：次级入口 full

```bash
# 下载上游 tdesign-icons-svg 压缩包并解压到 .local-cache/icons-extract 后
pnpm gen:icons          # 同时生成 curated + full
pnpm check:icons        # 校验两份产物是否最新（node scripts/gen-icons.mjs --check）
```

生成物请勿手改。

也可以按名字查询：

```ts
import { TD_ICONS, TD_ICON_NAMES } from '@tdesign-ng/icons';
import { TD_ICONS_FULL, TD_ICON_NAMES_FULL } from '@tdesign-ng/icons/full';

TD_ICONS['add']; // { viewBox, content } | undefined
TD_ICON_NAMES; // 主入口内置的图标名
TD_ICONS_FULL['city']; // 全量图标
TD_ICON_NAMES_FULL; // 全量图标名（2358 个）
```

## 文档与仓库

- 在线文档：https://yuanyong129.github.io/tdesign-ng/
- 仓库：https://github.com/yuanyong129/tdesign-ng

## 许可

MIT。图标源来自 [tdesign-icons](https://github.com/Tencent/tdesign-icons)（Copyright 2021 TDesign, MIT License）。
