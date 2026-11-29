# Drawer 抽屉 · 开发进度

> 本文件由 `pnpm gen:progress` 生成，请勿手改；进度真相是 `align-check` 与源码。

- 目录：`packages/ng-components/src/components/drawer/`
- 文档页：`/drawer`（`packages/docs/src/app/docs/drawer/drawer.component.ts`）
- 状态：✅ 已对齐上游全部属性

## 概览

| 指标 | 数值 |
| --- | --- |
| 上游属性 | 31 |
| 已对齐 | 21 |
| 覆盖率 | 67.7% |
| 深度债 | 0（D1 0 / D2 0 / D3 0） |
| Angular 惯用映射 | 10（插槽 / 双向绑定 / 事件名，不计债） |
| 未登记缺失 | 0 |
| 文档示例 | 8 个 |

## 组件明细

### `TDrawer`（`<t-drawer>`）

上游接口 `TdDrawerProps`；上游属性 31、已对齐 21（67.7%）；深度债 0 项；未登记缺失 0 项。

**已实现输入**

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `visible` | boolean \| undefined | undefined | 受控显隐，未设置时由实例方法管理，初始关闭 |
| `header` | boolean \| DrawerContent | '' | 标题文本或模板，false 隐藏标题并保留独立关闭入口 |
| `body` | DrawerContent | undefined | 正文文本或模板，显式内容优先于投影 |
| `footer` | boolean \| DrawerContent | true | true 使用投影或默认底部，false 隐藏，文本或模板覆盖投影 |
| `closeBtn` | boolean \| DrawerContent | true | 关闭入口，支持默认图标、隐藏、文本或模板 |
| `confirmBtn` | DrawerActionButton \| undefined | '确定' | 确认文本、按钮配置或完整替换模板，null 隐藏 |
| `cancelBtn` | DrawerActionButton \| undefined | '取消' | 取消文本、按钮配置或完整替换模板，null 隐藏 |
| `closeOnEscKeydown` | boolean | true | 是否允许按 Esc 关闭 |
| `closeOnOverlayClick` | boolean | true | 是否允许点击遮罩关闭 |
| `showOverlay` | boolean | true | 是否显示遮罩 |
| `placement` | DrawerPlacement | 'right' | 出现方向 |
| `size` | string | '27.5%' | 抽屉尺寸，左右方向为宽度、上下方向为高度 |
| `sizeDraggable` | boolean \| DrawerSizeDragLimit | false | 允许拖动边缘调整尺寸，支持像素 min/max，默认限制为 8px 至可视区域 |
| `mode` | DrawerMode | 'overlay' | overlay 覆盖显示，push 按面板尺寸推移挂载目标或原位父节点 |
| `attach` | DrawerAttachNode | undefined | 挂载节点、选择器或函数，未设置或无效时保留原位 |
| `showInAttachedElement` | boolean | false | 在有效非 body 挂载区域内显示，不锁整页滚动 |
| `destroyOnClose` | boolean | false | 关闭时是否销毁内容 |
| `lazy` | boolean | false | 是否懒渲染，首次打开前不创建 DOM |
| `preventScrollThrough` | boolean | true | 是否禁止背景滚动 |
| `zIndex` | number \| undefined | undefined | 层级 |
| `drawerClassName` | string \| string[] \| Record<string, boolean> \| null | null | 抽屉元素的附加类名 |

**已实现事件**

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `sizeDragEnd` | DrawerSizeDragContext | 拖动过程中持续输出像素尺寸；键盘调整亦通知 |
| `visibleChange` | boolean | 显示状态变化，用于双向绑定 |
| `close` | DrawerCloseEvent | 关闭事件，携带关闭来源 |
| `confirm` | MouseEvent | 点击确认 |
| `cancel` | MouseEvent | 点击取消 |
| `overlayClick` | MouseEvent | 点击遮罩 |
| `closeBtnClick` | MouseEvent \| KeyboardEvent | 关闭入口激活 |
| `escKeydown` | KeyboardEvent | 启用 Esc 关闭时顶层抽屉收到 Escape |
| `beforeOpen` | void | 实际打开前通知，非拦截器 |
| `beforeClose` | void | 实际关闭前通知，非拦截器 |

**未实现（深度债）**

| 上游属性 | 类别 | 原因 |
| --- | --- | --- |
| `default` | Angular 惯用映射 | 内容通过 ng-content 投影，不需要 default 插槽属性 |
| `onBeforeClose` | Angular 惯用映射 | Angular 用 (beforeClose) 输出，实际关闭前通知，不是拦截器 |
| `onBeforeOpen` | Angular 惯用映射 | Angular 用 (beforeOpen) 输出，实际打开前通知，不是拦截器 |
| `onCancel` | Angular 惯用映射 | Angular 用 (cancel) 输出 |
| `onClose` | Angular 惯用映射 | Angular 用 (close) 输出，携带 trigger 与原始事件 |
| `onCloseBtnClick` | Angular 惯用映射 | Angular 用独立 (closeBtnClick) 输出，键盘激活同样携带事件 |
| `onConfirm` | Angular 惯用映射 | Angular 用 (confirm) 输出 |
| `onEscKeydown` | Angular 惯用映射 | Angular 用独立 (escKeydown) 输出；按锁定上游仅启用 Esc 关闭时通知 |
| `onOverlayClick` | Angular 惯用映射 | Angular 用 (overlayClick) 输出 |
| `onSizeDragEnd` | Angular 惯用映射 | Angular 用 (sizeDragEnd) 持续输出像素尺寸，另支持键盘调整事件 |

## 文档示例

- `packages/docs/src/app/docs/drawer/demos/drawer-attachment.ts`
- `packages/docs/src/app/docs/drawer/demos/drawer-basic.ts`
- `packages/docs/src/app/docs/drawer/demos/drawer-content.ts`
- `packages/docs/src/app/docs/drawer/demos/drawer-custom.ts`
- `packages/docs/src/app/docs/drawer/demos/drawer-lifecycle.ts`
- `packages/docs/src/app/docs/drawer/demos/drawer-placement.ts`
- `packages/docs/src/app/docs/drawer/demos/drawer-push.ts`
- `packages/docs/src/app/docs/drawer/demos/drawer-resize.ts`
