import { Component } from '@angular/core';
import { ApiTable } from '../../api/api-table.component';
import { DemoBlock } from '../demo-block';
import { PageNav } from '../page-nav';
import { DemoDrawerBasic } from './demos/drawer-basic';
import { DemoDrawerCustom } from './demos/drawer-custom';
import { DemoDrawerPlacement } from './demos/drawer-placement';
import { DemoDrawerLifecycle } from './demos/drawer-lifecycle';

@Component({
  selector: 'drawer-docs',
  imports: [ApiTable, DemoBlock, PageNav, DemoDrawerBasic, DemoDrawerPlacement, DemoDrawerCustom, DemoDrawerLifecycle],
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
      <p class="demo-hint">Drawer 与 Dialog 共享 zIndex / 同层打开顺序及滚动锁，Escape 每次只关闭最上层。动态 preventScrollThrough、关闭和销毁释放各自持有的锁，保留外部已有锁；关闭尽量恢复原触发器，后台层关闭不抢外部焦点。此处只统一两类组件的键盘、焦点与滚动锁，尚未覆盖 Popup / 原生弹层的统一栈。attach / 局部显示、尺寸拖拽、push 实际推移目标、其余富内容/按钮配置、服务 API 和退出动画仍待后续。</p>
      <h2 class="docs-section__title" id="drawer-api">API</h2>
      <div class="api-table__scroll">
        <api-table component="TDrawer" />
      </div>

      <docs-page-nav current="/drawer" />
    </div>
  `,
})
export class DrawerDocs {}
