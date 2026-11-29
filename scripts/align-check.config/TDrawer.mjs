import { ANGULAR_EVENT_IGNORES } from './shared.mjs';


export default {
    upstream: 'drawer',
    upstreamInterface: 'TdDrawerProps',
    renames: {},
    angularOnly: [],
    ignoreUpstream: {
      ...ANGULAR_EVENT_IGNORES,
      'default': '内容通过 ng-content 投影，不需要 default 插槽属性',
      'attach': '抽屉固定挂到 body 层级的 fixed 容器，暂不支持自定义挂载点',
      'showInAttachedElement': '同 attach，暂不支持挂到指定元素内',
      'sizeDraggable': '拖拽调整尺寸尚未实现',
      'onClose': 'Angular 用 (close) 输出，携带 trigger 与原始事件',
      'onConfirm': 'Angular 用 (confirm) 输出',
      'onCancel': 'Angular 用 (cancel) 输出',
      'onCloseBtnClick': 'Angular 用独立 (closeBtnClick) 输出，键盘激活同样携带事件',
      'onOverlayClick': 'Angular 用 (overlayClick) 输出',
      'onEscKeydown': 'Angular 用独立 (escKeydown) 输出；按锁定上游仅启用 Esc 关闭时通知',
      'onBeforeClose': 'Angular 用 (beforeClose) 输出，实际关闭前通知，不是拦截器',
      'onBeforeOpen': 'Angular 用 (beforeOpen) 输出，实际打开前通知，不是拦截器',
      'onSizeDragEnd': '尺寸拖拽未实现，因此没有该事件',
    },
  };
