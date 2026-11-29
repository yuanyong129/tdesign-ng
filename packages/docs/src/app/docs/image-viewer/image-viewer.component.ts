import { Component } from '@angular/core';
import { ApiTable } from '../../api/api-table.component';
import { DemoBlock } from '../demo-block';
import { PageNav } from '../page-nav';
import { DemoImageViewerBase } from './demos/image-viewer-base';
import { DemoImageViewerKeyboard } from './demos/image-viewer-keyboard';
import { DemoImageViewerTools } from './demos/image-viewer-tools';
import { DemoImageViewerLifecycle } from './demos/image-viewer-lifecycle';

@Component({
  selector: 'image-viewer-docs',
  imports: [ApiTable, DemoBlock, PageNav, DemoImageViewerBase, DemoImageViewerTools, DemoImageViewerKeyboard, DemoImageViewerLifecycle],
  template: `
    <article class="docs-page">
      <h1 class="docs-page__title">图片预览 ImageViewer</h1>
      <p class="docs-page__lead">
        图片预览用于全屏查看图片，支持多图切换、缩放、旋转、镜像、拖拽与键盘操作。默认渲染在
        <code>modal</code> 形态的全屏遮罩里，也可以通过 <code>mode="modeless"</code> 交给对话框承载。
      </p>

      <docs-demo
        id="image-viewer-base"
        title="基础用法"
        description="images 传入图片地址或 File，visible 控制显隐；默认还会渲染一个 40px 的触发器缩略图，hover 后点击即可打开。"
      >
        <demo-image-viewer-base />
      </docs-demo>

      <docs-demo
        id="image-viewer-tools"
        title="工具条与缩放"
        description="顶部工具条提供镜像、旋转、缩小、放大、原始大小与下载；imageScale 可以调整缩放范围与步长，title 替换默认的「序号/总数」。"
      >
        <demo-image-viewer-tools />
      </docs-demo>

      <docs-demo
        id="image-viewer-keyboard"
        title="键盘操作"
        description="打开时绑定键盘监听，关闭立即解绑：左右方向键切换图片，上下方向键缩放，Esc 关闭（closeOnEscKeydown 为 false 时不响应）。"
      >
        <demo-image-viewer-keyboard />
      </docs-demo>

      <docs-demo id="image-viewer-lifecycle" title="受控状态与弹层协作" description="库内按钮与输入演示拒绝关闭、拒绝切图、编辑区方向键保护，以及与 Dialog/Drawer 的层级协作。">
        <demo-image-viewer-lifecycle />
      </docs-demo>
      <p class="demo-hint">visible / index 显式绑定后，操作只发提案，由调用方接受后改变显示和图片；defaultVisible / defaultIndex 只初始化一次。程序同步不发用户事件，相同序号和首尾边界不重复通知。序号按有限整数与当前列表范围归一化，空列表序号归零且不发切换事件，当前图片源地址或实际序号变化重置加载状态和变换；拒绝切图保留当前变换。open(index) / hide() 同样遵循受控规则，关闭通知携带来源和原事件。</p>
      <p class="demo-hint">全屏预览与 Dialog/Drawer 共用层级，显示遮罩时持有共享滚动锁，只有活动顶层处理工具、方向键和 Escape；关闭保留 200ms 退场显示，但退出层立即失去交互、焦点陷阱和锁。默认全屏聚焦预览根并环绕 Tab，关闭尽量回到原触发器，后台关闭不抢焦点。modeless 复用 Dialog，正确转接标题模板、关闭入口、遮罩、Escape 和层级，显隐提案只发一次；默认不锁页面、不环绕焦点；显式 showOverlay=true 时由内部模态 Dialog 显示遮罩并管理锁和焦点。输入、文本域、可编辑区的方向键与已处理/IME/重复按键保留给控件，modeless 区域外的方向键不被接管，原生图标支持 Enter/空格，模板内部使用自己的可访问控件。</p>
      <p class="demo-hint">关闭、换图、模式/层级变化、失焦及销毁会清理当前拖动、捏合与过渡监听，触摸缩放仅响应当前预览区域。attach 挂载迁移、图片变换/缩放配置边界、下载资源清理及 viewerScale 的上游消费情况将继续分批复核；完整 SSR/水合与 Popup/原生弹层统一栈仍待后续。</p>
      <h2 class="docs-section__title" id="image-viewer-api">API</h2>
      <div class="api-table__scroll">
        <api-table component="TImageViewer" />
      </div>

      <docs-page-nav current="/image-viewer" />
    </article>
  `,
})
export class ImageViewerDocs {}
