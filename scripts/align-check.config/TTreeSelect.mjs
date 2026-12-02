import { ANGULAR_EVENT_IGNORES } from './shared.mjs';

/**
 * TTreeSelect 对齐配置。
 *
 * B1 之后剩余条目全部是「Angular 形态差异」（内容投影 / 事件名 / 双向绑定），
 * 没有未实现的上游能力，所以不再有 `[D#]` 深度债条目。
 */
export default {
  upstream: 'tree-select',
  upstreamInterface: 'TdTreeSelectProps',
  renames: {},
  angularOnly: [],
  ignoreUpstream: {
    ...ANGULAR_EVENT_IGNORES,
    // 内容类：Angular 用模板投影 / 输入内容，不走渲染函数
    panelTopContent: 'Angular 用 <ng-template tTreeSelectPanelTop> 插槽投影',
    panelBottomContent: 'Angular 用 <ng-template tTreeSelectPanelBottom> 插槽投影',
    prefixIcon: 'Angular 用 <t-icon tTreeSelectPrefixIcon> ng-content 插槽投影',
    // 值：Angular 用 value + valueChange 双向绑定
    modelValue: 'Angular 用 value 双向绑定',
    // 事件：Angular 用输出，承载与上游等价的上下文
    onChange: 'Angular 用 (change) 输出 value / data / trigger / e',
    onClear: 'Angular 用 (clear) 输出原始 MouseEvent',
    onRemove: 'Angular 用 (remove) 输出被移除的 value / data / index / e',
    onFocus: 'Angular 用 (focus) 输出 value / e',
    onBlur: 'Angular 用 (blur) 输出 value / inputValue / e',
    onInputChange: 'Angular 用 (search) 输出关键字，输入文本由 inputValue / defaultInputValue 控制',
    onPopupVisibleChange: 'Angular 用 (popupVisibleChange) 双向绑定，(visibleChange) 保留布尔通知',
    onSearch: 'Angular 用 (search) 输出关键字',
  },
};
