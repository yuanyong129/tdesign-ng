import { Component } from '@angular/core';
import { ApiTable } from '../../api/api-table.component';
import { DemoBlock } from '../demo-block';
import { PageNav } from '../page-nav';
import { DemoDrawerBasic } from './demos/drawer-basic';
import { DemoDrawerCustom } from './demos/drawer-custom';
import { DemoDrawerPlacement } from './demos/drawer-placement';
import { DemoDrawerLifecycle } from './demos/drawer-lifecycle';
import { DemoDrawerContent } from './demos/drawer-content';
import { DemoDrawerAttachment } from './demos/drawer-attachment';
import { DemoDrawerResize } from './demos/drawer-resize';
import { DemoDrawerPush } from './demos/drawer-push';

@Component({
  selector: 'drawer-docs',
  imports: [ApiTable, DemoBlock, PageNav, DemoDrawerBasic, DemoDrawerPlacement, DemoDrawerCustom, DemoDrawerLifecycle, DemoDrawerContent, DemoDrawerAttachment, DemoDrawerResize, DemoDrawerPush],
  template: `
    <div class="docs-page">
      <h1 class="docs-page__title">抽屉 Drawer</h1>
      <p class="docs-page__lead">
        抽屉从屏幕边缘滑出，用于承载表单、详情等需要更多空间的内容，支持四个方向与自定义尺寸。
      </p>

      <docs-demo id="drawer-basic" title="基础用法" description="默认从右侧滑出，宽度由 size 控制。">
        <demo-drawer-basic />
      </docs-demo>

      <docs-demo id="drawer-placement" title="出现方向" description="placement 支持 left / right / top / bottom。">
        <demo-drawer-placement />
      </docs-demo>

      <docs-demo id="drawer-custom" title="自定义内容与底部" description="默认投影是内容，[tDrawerFooter] 可以接管底部按钮。">
        <demo-drawer-custom />
      </docs-demo>

      <docs-demo id="drawer-lifecycle" title="受控显隐与生命周期" description="使用库内输入与按钮，验证拒绝关闭、保留草稿、销毁正文模板和嵌套弹层。">
        <demo-drawer-lifecycle />
      </docs-demo>
      <p class="demo-hint">visible 未设置时由 show / hide / toggle 管理，显式绑定后用户关闭和实例方法只发 visibleChange 提案，父组件接受后才改变显示。程序输入同步不发提案，相同值不重复通知。beforeOpen / beforeClose 是实际显隐变化前的通知，返回 false 或 Promise 不能拦截；confirm 只通知，不自动关闭。close 保留 trigger / event，并有独立 closeBtnClick 与 escKeydown；按锁定上游，关闭 Escape 功能时也不发 escKeydown。IME、重复或已处理的按键不关闭其他层。</p>
      <p class="demo-hint">body 支持字符串或 TemplateRef，显式空串覆盖默认投影；lazy 控制首次创建自有模板，destroyOnClose 关闭时销毁，默认关闭保留草稿。ng-content 属于调用方，lazy 不延迟其构造、destroyOnClose 不代替调用方销毁。标题隐藏不连带移除关闭入口，关闭入口支持 Enter / 空格及 aria-label；正文有 dialog 标题关联和活动顶层焦点环绕。</p>
      <p class="demo-hint">Drawer 与 Dialog 共享 zIndex / 同层打开顺序及滚动锁，Escape 每次只关闭最上层。动态 preventScrollThrough、关闭和销毁释放各自持有的锁，保留外部已有锁；关闭尽量恢复原触发器，后台层关闭不抢外部焦点。此处只统一两类组件的键盘、焦点与滚动锁，尚未覆盖 Popup / 原生弹层的统一栈。服务 API 和退出动画仍待后续。</p>
      <docs-demo id="drawer-content" title="富内容与按钮配置" description="标题、关闭入口、底部支持文本或模板，确认/取消支持按钮配置白名单与完整替换模板。">
        <demo-drawer-content />
      </docs-demo>
      <p class="demo-hint">header 支持布尔值、文本或 TemplateRef，false 隐藏标题且独立保留关闭入口。closeBtn=true 使用默认图标，false/空串隐藏，文本可键盘激活，模板使用自己的可访问控件；本例使用 TButton，外层不重复添加 role/button 或 Tab 停靠。footer=true 使用 tDrawerFooter 投影或默认按钮，false/空串隐藏；显式文本/模板覆盖并隐藏保留原投影，切回 true 恢复原节点。标题和正文文本转义，模板参与正常变更检测。</p>
      <p class="demo-hint">confirmBtn / cancelBtn 为 null 时隐藏，未配置使用默认文案；字符串替换文案，DrawerButtonOptions 配置库内 TButton，TemplateRef 替换整个控件。白名单为 content / theme / variant / shape / size / block / ghost / disabled / loading / loadingProps / onClick；content 可为标签模板。未接入 icon、tag、href、type、form、任意原生属性或完整上游 ButtonProps。配置对象不被改写，确认默认 primary，取消默认 default；禁用和加载同时保护原生点击与模板上下文动作。onClick 接收原始鼠标事件上下文，接管默认确认/取消/关闭，不再自动重复输出事件。</p>
      <p class="demo-hint">所有内容模板提供 confirm / cancel / close 上下文，可用 let-confirm="confirm" 等绑定 TButton 的 click；替换模板和自定义底部不额外生成按钮外壳，调用上下文函数才执行 Drawer 动作。完整替换按钮的视觉禁用/加载由调用方显式绑定，函数仍校验配置；关闭入口负责包装内部 click，模板中的 close($event) 会停止冒泡避免重复。自有模板随 lazy / destroyOnClose 管理，关闭保留模式不重建正文；投影仍属于调用方。</p>
      <docs-demo id="drawer-attachment" title="挂载与局部显示" description="attach 选择目标，showInAttachedElement 让四方向抽屉与遮罩显示在目标可视内区。">
        <demo-drawer-attachment />
      </docs-demo>
      <p class="demo-hint">attach 接受同文档 HTMLElement、选择器或返回目标的函数。未设置、空值、无效选择器、函数异常、脱离/异文档节点及自身/后代回退原位。切换目标保留当前正文、投影、草稿与事件绑定，不清空原目标。目标外部替换/移除或同一函数返回不同目标时，调用 update() 重新解析，也会在下次打开时重新解析。关闭保留模式隐藏自有容器，销毁仅清理自身视图、监听和定位租约。</p>
      <p class="demo-hint">showInAttachedElement 在有效非 body 挂载点生效，抽屉按目标可视内区定位，百分比 size 以该区域为基准；目标滚动、尺寸变化和正向轴缩放时保持对齐。局部不锁整页、不声明整页 aria-modal，区域外仍可操作；Tab 在活动抽屉中环绕，Escape 只作用于自身局部上下文。同一区域的 Drawer/Dialog 按层级交互，不同区域独立，页面级弹层优先键盘/焦点。静态定位临时补 relative，Drawer/Dialog 共享租约，最后一个关闭/迁移/销毁后恢复自有 position 与优先级，保留原样式和外部改写。</p>
      <p class="demo-hint">未启用局部显示时，挂载内容保持视口布局和页面滚动锁；补偿祖先平移/正向轴缩放，但不能突破 overflow 裁剪，整页遮罩建议挂 body。旋转、倾斜、透视、服务 API 和完整 SSR/水合不在本批支持范围。</p>
      <docs-demo id="drawer-resize" title="调整尺寸" description="支持四方向鼠标、笔、单指拖动，以及可聚焦边缘的键盘调整。">
        <demo-drawer-resize />
      </docs-demo>
      <p class="demo-hint">sizeDraggable=true 默认限制为 8px 至当前视口或局部区域大小；对象配置 min / max，单位为 CSS 像素，边界同时受可视区域限制。按锁定上游，sizeDragEnd 在移动中持续通知，不在松手时重复输出；键盘调整额外携带 KeyboardEvent。百分比尺寸在开始拖动时转为像素，关闭重开保留，修改 size 或 placement 复位；size 还支持 small / medium / large 和数值字符串。焦点在边缘时，方向键沿边缘移动方向调整，Shift 加速，Home / End 到达下限/上限。</p>
      <p class="demo-hint">仅活动顶层可调整尺寸；关闭、禁用、切换方向/挂载、update()、失焦、指针取消或丢失捕获会结束手势，区域滚动/尺寸变化也会结束。正文控件不启动拖动。局部区域与正向轴缩放使用本地像素坐标；旋转/倾斜/透视暂不支持。</p>
      <docs-demo id="drawer-push" title="推移模式" description="mode=push 按实际面板尺寸推移目标，切换方向、尺寸与挂载点时同步更新。">
        <demo-drawer-push />
      </docs-demo>
      <p class="demo-hint">push 推移有效 attach 节点，未设置或无效时推移组件原位父节点。left / right 沿水平方向正向/负向推移，top / bottom 沿竖直方向正向/负向推移；距离按实际面板尺寸换算为目标父级的 CSS 像素，支持百分比、命名尺寸及尺寸拖动。局部显示时整个目标区域随 margin 移动，抽屉仍相对该区域定位；页面级显示保留视口坐标。请将 attach 指向希望整体移动的业务容器，使用 body 时整页内容随之移动。</p>
      <p class="demo-hint">在原 margin 上叠加各实例的推移量，反向 margin 作等量补偿以保留流式宽度。相同目标的不同方向可相加/抵消，关闭、切回 overlay、迁移和销毁只释放自身份额。保留原值、important 与其他内联样式，外部直接改写某项 margin 后该轴交还调用方，仍由库持有的对边 margin 恢复原值，避免百分比尺寸反馈；其他轴继续维护，最后一个实例释放后重新打开可重新获取。目标中的正文节点和事件不重建。推移立即同步，保留业务已有过渡，不主动改写 transition；退出动画和服务 API 仍待后续。</p>
      <h2 class="docs-section__title" id="drawer-api">API</h2>
      <div class="api-table__scroll">
        <api-table component="TDrawer" />
      </div>

      <docs-page-nav current="/drawer" />
    </div>
  `,
})
export class DrawerDocs {}
