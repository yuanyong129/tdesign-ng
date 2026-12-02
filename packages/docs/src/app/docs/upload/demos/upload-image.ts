import { Component, signal } from '@angular/core';
import { TButton, TUpload } from '@tdesign-ng/components';
import type { RequestMethodResponse, UploadFile, UploadImageViewerProps } from '@tdesign-ng/components';

const SVG_A =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='%230052d6'/%3E%3Cstop offset='1' stop-color='%2300a870'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='400' height='300' fill='url(%23g)'/%3E%3C/svg%3E";
const SVG_B =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='400'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='0' y2='1'%3E%3Cstop offset='0' stop-color='%23d54941'/%3E%3Cstop offset='1' stop-color='%23ed7b2f'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='300' height='400' fill='url(%23g)'/%3E%3C/svg%3E";
const SVG_C =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='1' y1='0' x2='0' y2='1'%3E%3Cstop offset='0' stop-color='%23005a8a'/%3E%3Cstop offset='1' stop-color='%2341b6c3'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='400' height='300' fill='url(%23g)'/%3E%3C/svg%3E";

/** 示例用自定义上传：不发起真实请求，延时后返回成功。 */
function mockUpload(): Promise<RequestMethodResponse> {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ status: 'success', response: {} }), 800);
  });
}

@Component({
  selector: 'demo-upload-image',
  imports: [TButton, TUpload],
  template: `
    <div style="max-width: 640px">
      <div style="display: flex; gap: 8px; margin-bottom: 8px">
        <t-button size="small" variant="outline" (click)="showName.set(!showName())">
          {{ showName() ? '隐藏文件名' : '显示文件名' }}
        </t-button>
        <t-button size="small" variant="outline" (click)="reset()">重置图片</t-button>
      </div>
      <t-upload
        theme="image"
        [(files)]="files"
        [multiple]="true"
        [max]="4"
        [showImageFileName]="showName()"
        [abridgeName]="[8, 6]"
        [imageViewerProps]="viewerProps"
        [requestMethod]="requestMethod"
        [mockProgressDuration]="120"
      />
      <p class="demo-hint">
        theme=image 使用 t-upload__card 真实类名渲染缩略图；鼠标悬停出现预览/删除遮罩。文件名按
        abridgeName=[8,6] 省略，showImageFileName 控制是否显示；预览复用 TImageViewer，imageViewerProps
        只透传 closeBtn / closeOnOverlay / zIndex 等真实支持的字段。
      </p>
    </div>

    <div style="max-width: 640px; margin-top: 20px">
      <t-upload
        theme="file-flow"
        [(files)]="flowFiles"
        [multiple]="true"
        [showThumbnail]="true"
        [isBatchUpload]="true"
        [requestMethod]="requestMethod"
        [mockProgressDuration]="120"
      />
      <p class="demo-hint">
        theme=file-flow 的表格：showThumbnail 打开缩略图列（图片类型走 t-image，视频显示播放图标，其他显示文件图标）；
        isBatchUpload 在文件全部上传完成后把「删除」合并成一列批量操作。
      </p>
    </div>
  `,
})
export class DemoUploadImage {
  protected readonly showName = signal(true);
  protected readonly requestMethod = mockUpload;

  protected readonly viewerProps: UploadImageViewerProps = {
    closeOnOverlay: true,
    zIndex: 2600,
    navigationArrow: true,
  };

  protected readonly files = signal<UploadFile[]>(this.seedImages());

  protected readonly flowFiles = signal<UploadFile[]>([
    { name: '品牌主视觉-banner-summer-sale.png', type: 'image/png', url: SVG_A, size: 184320, status: 'success' },
    { name: '活动海报-autumn-preview.svg', type: 'image/svg+xml', url: SVG_B, size: 92160, status: 'success' },
    { name: '需求说明-product-requirement-document.docx', type: 'application/msword', size: 20480, status: 'success' },
    { name: '产品演示-product-demo-video.mp4', type: 'video/mp4', size: 2097152, status: 'success' },
  ]);

  protected reset(): void {
    this.files.set(this.seedImages());
  }

  private seedImages(): UploadFile[] {
    return [
      { name: '营销主图-summer-campaign-cover.svg', type: 'image/svg+xml', url: SVG_A, size: 65536, status: 'success' },
      { name: '产品海报-autumn-edition-poster.svg', type: 'image/svg+xml', url: SVG_B, size: 73728, status: 'success' },
      { name: '品牌横图-brand-hero-banner.svg', type: 'image/svg+xml', url: SVG_C, size: 81920, status: 'success' },
    ];
  }
}
