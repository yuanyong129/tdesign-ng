import { Component, signal } from '@angular/core';
import { TButton, TUpload } from '@tdesign-ng/components';
import type {
  RequestMethodResponse,
  UploadButtonProps,
  UploadFile,
} from '@tdesign-ng/components';

const SVG_A =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='%230052d6'/%3E%3Cstop offset='1' stop-color='%2300a870'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='400' height='300' fill='url(%23g)'/%3E%3C/svg%3E";
const SVG_B =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='400'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='0' y2='1'%3E%3Cstop offset='0' stop-color='%23d54941'/%3E%3Cstop offset='1' stop-color='%23ed7b2f'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='300' height='400' fill='url(%23g)'/%3E%3C/svg%3E";

/** 示例用慢速上传：3 秒后返回成功，便于观察进度与取消。 */
function slowUpload(): Promise<RequestMethodResponse> {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ status: 'success', response: {} }), 3000);
  });
}

@Component({
  selector: 'demo-upload-batch',
  imports: [TButton, TUpload],
  template: `
    <div style="max-width: 640px">
      <t-upload
        theme="image-flow"
        [(files)]="files"
        [multiple]="true"
        [isBatchUpload]="true"
        [autoUpload]="false"
        [max]="6"
        [triggerButtonProps]="triggerButton"
        [inputAttributes]="{ id: 'upload-batch-input', ariaLabel: '选择批量上传的图片' }"
        [cancelUploadButton]="cancelButton"
        [uploadButton]="uploadButton"
        [requestMethod]="requestMethod"
        [mockProgressDuration]="150"
        (cancelUpload)="lastAction.set('已取消：中断请求，未完成的文件回到待上传')"
        (success)="lastAction.set('批量上传成功：本次结果替换整个列表')"
        (fail)="lastAction.set('批量上传失败')"
      />
      <div style="display: flex; gap: 8px; margin-top: 8px">
        <t-button size="small" variant="outline" (click)="reset()">重置为待上传</t-button>
      </div>
      <p class="demo-hint">最近动作：{{ lastAction() }}</p>
      <p class="demo-hint">
        autoUpload=false 时 flow 底部出现「取消上传 / 开始上传」：点击开始上传观察进度，再点取消；
        取消会中断请求与 mock 进度，未完成的文件回到 waiting、percent 归零。isBatchUpload 让本次上传结果
        替换整个列表而不是拼接；triggerButtonProps / cancelUploadButton / uploadButton 都只收 TButton
        白名单字段，inputAttributes 只收原生 input 的非语义属性（type / value / multiple / accept 不可覆盖）。
      </p>
    </div>
  `,
})
export class DemoUploadBatch {
  protected readonly requestMethod = slowUpload;
  protected readonly lastAction = signal('尚未操作');

  protected readonly triggerButton: UploadButtonProps = {
    content: '选择图片',
    theme: 'primary',
    variant: 'outline',
  };

  protected readonly cancelButton: UploadButtonProps = {
    content: '取消上传',
    theme: 'danger',
    variant: 'outline',
  };

  protected readonly uploadButton: UploadButtonProps = {
    content: '开始上传',
    theme: 'primary',
  };

  protected readonly files = signal<UploadFile[]>(this.seed());

  protected reset(): void {
    this.files.set(this.seed());
    this.lastAction.set('已重置为待上传');
  }

  private seed(): UploadFile[] {
    return [
      { name: '营销主图-summer-campaign-cover.svg', type: 'image/svg+xml', url: SVG_A, size: 65536, status: 'waiting' },
      { name: '产品海报-autumn-edition-poster.svg', type: 'image/svg+xml', url: SVG_B, size: 73728, status: 'waiting' },
    ];
  }
}
