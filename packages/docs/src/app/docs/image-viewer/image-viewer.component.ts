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
      <p class="demo-hint">关闭、换图、模式/层级变化、失焦及销毁会清理当前拖动、捏合与过渡监听，触摸缩放仅响应当前预览区域。支持鼠标、笔和单指拖动，镜像、旋转与挂载缩放后仍按显示区域换算位移；次指针、非左键和 draggable=false 不启动拖动，取消/丢捕获/滚动/窗口尺寸变化结束手势。完整 SSR/水合与 Popup/原生弹层统一栈仍待后续。</p>
      <p class="demo-hint">attach 接受同文档 HTMLElement、选择器或返回节点/选择器的函数。未设置、无效选择器、函数异常、脱离/异文档节点及预览自身/后代目标保留原位；html 归一到 body。全屏模式移动预览根，modeless 转接内部 Dialog，默认触发器始终留在原位；切换目标保留该模式下的图片、变换、标题模板、输入草稿和事件，不重放显隐提案。目标被外部替换/移除后调用 update() 重新解析，也可关闭重开恢复。实例销毁只清理自有容器与监听，保留目标业务节点和样式。</p>
      <p class="demo-hint">attach 改变挂载位置，预览仍按视口布局；补偿祖先平移和正向轴缩放，不能越过祖先 overflow 裁剪或层叠上下文，整页预览建议挂 body。挂载迁移后重建焦点锚点并保留内部焦点，拖动/捏合/过渡结束当前手势；全屏退场期间保留自有挂载容器至动画结束，随后移除。切换 modal/modeless 会按现有模板结构重建显示视图，但保留预览状态；不承诺跨模式保留输入节点。旋转/倾斜/透视及完整 SSR/水合仍未支持。</p>
      <p class="demo-hint">imageScale 的 min/max/step/defaultScale 必须为有限正数，缺省或非法字段回退 0.5/2/0.2/1，max 小于 min 时收敛到 min，默认比例限制到区间；动态配置重设比例，缩放加减消除常见小数累积误差。工具栏和上下键按步长缩放，滚轮仅在图片区域响应并以指针位置为锚点，每 50ms 最多处理一次；双指距离不变不缩放。原始大小重置为配置的默认比例，同时复位旋转、镜像和位移。modeless 也支持鼠标切图与图片滚轮。</p>
      <p class="demo-hint">viewerScale 提供 minWidth/minHeight 像素最小值，仅用于 modeless，非法字段忽略；宽高分别受视口 90vw/80vh 约束，整个面板最高 90vh，必要时内部滚动。锁定上游 1.20.11 仅声明此属性，未实际消费；这里明确实现最小面板尺寸，modal 全屏不使用此配置。</p>
      <p class="demo-hint">缩略图加载不标记主图成功，缩略图失败可继续等待主图；主图失败显示库内重试按钮。每次切图/换源/重试使用独立请求视图，旧请求的加载/失败回调不会覆盖新图，空列表不发空 src 请求。File 主图/缩略图共享实例内 URL，移除或销毁释放。isSvg 使用浏览器 img 渲染 SVG，支持地址/File、referrerpolicy、缩放与拖动，不把远端 SVG 文本注入业务 DOM；不提供上游 shadow DOM 内联节点访问。</p>
      <p class="demo-hint">download=false 隐藏并阻止下载；订阅 (download) 时由调用方接管默认动作，只收到原始地址/File。未订阅时，同源/data/blob 通过临时链接下载，File 和 CORS 跨域资源生成临时 URL；跨域请求不携带凭据，沿用 imageReferrerpolicy，30 秒超时，失败不跳转、不抛出未处理错误。换图、关闭、再次下载与销毁取消旧请求，临时 URL 点击后 1 秒释放或随实例清理；文件名从地址路径获取，移除查询/哈希并清理非法字符。浏览器下载策略及跨域服务的 CORS 设置仍决定下载是否允许。</p>
      <h2 class="docs-section__title" id="image-viewer-api">API</h2>
      <div class="api-table__scroll">
        <api-table component="TImageViewer" />
      </div>

      <docs-page-nav current="/image-viewer" />
    </article>
  `,
})
export class ImageViewerDocs {}
