import { Component, ViewEncapsulation } from '@angular/core';
import { ApiTable } from '../../api/api-table.component';
import { DemoBlock } from '../demo-block';
import type { DemoConfigSchema } from '../demo-config';
import { PageNav } from '../page-nav';
import { DemoUploadBase } from './demos/upload-base';
import { DemoUploadBatch } from './demos/upload-batch';
import { DemoUploadConfig } from './demos/upload-config';
import { DemoUploadCustomDrag } from './demos/upload-custom-drag';
import { DemoUploadDrag } from './demos/upload-drag';
import { DemoUploadImage } from './demos/upload-image';
import { DemoUploadList } from './demos/upload-list';

@Component({
  selector: 'upload-docs',
  imports: [
    ApiTable,
    DemoBlock,
    PageNav,
    DemoUploadConfig,
    DemoUploadBase,
    DemoUploadDrag,
    DemoUploadList,
    DemoUploadImage,
    DemoUploadBatch,
    DemoUploadCustomDrag,
  ],
  // 仅本页使用的组件样式改为页面级 CSS chunk，不再进全局首屏样式。
  styleUrls: ['../../../../../styles/components/upload.less'],
  encapsulation: ViewEncapsulation.None,
  template: `
    <article class="docs-page">
      <h1 class="docs-page__title">上传 Upload</h1>
      <p class="docs-page__lead">
        上传用于把本地文件发送到服务端。<code>action</code> 走内置的 XMLHttpRequest，需要自定义请求时改用
        <code>requestMethod</code>，两者取其一；进度、状态与列表都由组件内部维护，也可以通过
        <code>fileListDisplay</code> 完全接管。主题覆盖 file / file-input / image / image-flow /
        file-flow / custom：图片主题与预览复用 <code>TImage</code> / <code>TImageViewer</code>，
        批量上传、取消、按钮与 input 属性、文案都走白名单配置。
      </p>

      <docs-demo id="upload-config" [config]="uploadConfig">
        <demo-upload-config />
      </docs-demo>

      <docs-demo
        id="upload-base"
        title="基础用法"
        description="选择文件后立即上传，accept 限制可选类型，max 限制数量，sizeLimit 限制单个文件大小；超限的文件不会进入列表。"
      >
        <demo-upload-base />
      </docs-demo>

      <docs-demo
        id="upload-drag"
        title="拖拽上传"
        description="draggable 把触发区换成拖拽区域，文件拖入时高亮，释放后取 dataTransfer 里的文件；同一组件同时支持点击选择。"
      >
        <demo-upload-drag />
      </docs-demo>

      <docs-demo
        id="upload-list"
        title="文件列表"
        description="autoUpload 为 false 时选中的文件先进入待上传状态，调用 uploadFiles 才开始上传；fileListDisplay 接管列表内容，可以自行排版。"
      >
        <demo-upload-list />
      </docs-demo>

      <docs-demo
        id="upload-image"
        title="图片列表与缩略图预览"
        description="theme=image 渲染图片卡片，悬停出现预览/删除遮罩，预览复用 TImageViewer；file-flow 配合 showThumbnail 显示缩略图列。"
      >
        <demo-upload-image />
      </docs-demo>

      <docs-demo
        id="upload-batch"
        title="批量上传与取消"
        description="isBatchUpload 让本次上传结果替换整个列表；autoUpload=false 时底部出现取消/上传按钮，取消会中断请求并清理进度。"
      >
        <demo-upload-batch />
      </docs-demo>

      <docs-demo
        id="upload-custom-drag"
        title="自定义拖拽区"
        description="theme=custom 配合 draggable 与 dragContent，用模板整体替换拖拽区内容，模板上下文提供 dragActive / files。"
      >
        <demo-upload-custom-drag />
      </docs-demo>

      <h2 class="docs-section__title" id="upload-api">API</h2>
      <div class="api-table__scroll">
        <api-table component="TUpload" />
      </div>

      <docs-page-nav current="/upload" />
    </article>
  `,
})
export class UploadDocs {
  protected readonly uploadConfig: DemoConfigSchema = {
    controls: [
      {
        key: 'theme',
        label: 'theme',
        type: 'select',
        value: 'file',
        options: [
          { label: 'file', value: 'file' },
          { label: 'file-input', value: 'file-input' },
          { label: 'file-flow', value: 'file-flow' },
          { label: 'image', value: 'image' },
          { label: 'image-flow', value: 'image-flow' },
        ],
      },
      { key: 'draggable', label: 'draggable', type: 'switch' },
      { key: 'multiple', label: 'multiple', type: 'switch', value: true },
      { key: 'autoUpload', label: 'autoUpload', type: 'switch', value: true },
      { key: 'showThumbnail', label: 'showThumbnail', type: 'switch' },
    ],
  };
}
