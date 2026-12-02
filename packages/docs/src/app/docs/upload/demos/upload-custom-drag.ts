import { Component, signal } from '@angular/core';
import { TUpload } from '@tdesign-ng/components';
import type { RequestMethodResponse } from '@tdesign-ng/components';

/** 示例用自定义上传：不发起真实请求，延时后返回成功。 */
function mockUpload(): Promise<RequestMethodResponse> {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ status: 'success', response: { url: 'data:text/plain;charset=utf-8,demo' } }), 600);
  });
}

@Component({
  selector: 'demo-upload-custom-drag',
  imports: [TUpload],
  template: `
    <div style="max-width: 480px">
      <t-upload
        theme="custom"
        [draggable]="true"
        [dragContent]="dragTpl"
        [inputAttributes]="{ id: 'upload-custom-drag-input', title: '选择或拖拽文件' }"
        [requestMethod]="requestMethod"
        [mockProgressDuration]="120"
        (success)="result.set('上传成功')"
        (fail)="result.set('上传失败')"
      />
      <p class="demo-hint">最近一次上传：{{ result() }}</p>
      <p class="demo-hint">
        theme=custom + draggable 时，dragContent 字符串或模板会整体替换拖拽区内容；模板上下文里有
        dragActive / files / triggerUpload，拖拽中可据此切换提示。非 draggable 的 custom 主题仍用默认插槽。
      </p>
    </div>

    <ng-template #dragTpl let-context>
      <div
        style="display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 24px 16px; color: #666"
      >
        <strong style="color: var(--td-brand-color)">{{ context.dragActive ? '松开鼠标上传' : '拖拽文件到这里' }}</strong>
        <span style="font-size: 12px">或点击此区域选择文件（自定义 dragContent）</span>
        <span style="font-size: 12px">当前 {{ context.files.length }} 个文件</span>
      </div>
    </ng-template>
  `,
})
export class DemoUploadCustomDrag {
  protected readonly requestMethod = mockUpload;
  protected readonly result = signal('尚未上传');
}
