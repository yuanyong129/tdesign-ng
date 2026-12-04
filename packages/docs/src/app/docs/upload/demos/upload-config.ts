import { Component, computed, inject } from '@angular/core';
import { TUploadModule } from '@tdesign-ng/components';
import type { RequestMethodResponse, UploadTheme } from '@tdesign-ng/components';
import { DemoConfigStore } from '../../demo-config';

/** 配置卡里的上传不发真实请求，避免示例页出现 4xx。 */
function mockUpload(): Promise<RequestMethodResponse> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        status: 'success',
        response: { url: 'data:image/svg+xml;charset=utf-8,upload-config', uploadTime: '2026-01-01 10:00:00' },
      });
    }, 700);
  });
}

/** Upload 配置卡：theme / draggable / multiple / autoUpload / showThumbnail。 */
@Component({
  selector: 'demo-upload-config',
  imports: [TUploadModule],
  template: `
    <div style="display: flex; flex-direction: column; gap: 12px; width: 100%; max-width: 520px">
      <t-upload
        [theme]="theme()"
        [draggable]="draggable()"
        [multiple]="multiple()"
        [autoUpload]="autoUpload()"
        [showThumbnail]="showThumbnail()"
        [requestMethod]="requestMethod"
        [max]="5"
        [mockProgressDuration]="120"
        accept=".txt,.md,.pdf,.png,.jpg"
      />
    </div>
  `,
})
export class DemoUploadConfig {
  private readonly store = inject(DemoConfigStore);
  private readonly config = computed(() => this.store.values('upload-config'));

  protected readonly requestMethod = mockUpload;

  protected readonly theme = computed<UploadTheme>(() => (this.config()['theme'] as UploadTheme) ?? 'file');
  protected readonly draggable = computed(() => this.config()['draggable'] === true);
  protected readonly multiple = computed(() => this.config()['multiple'] !== false);
  protected readonly autoUpload = computed(() => this.config()['autoUpload'] !== false);
  protected readonly showThumbnail = computed(() => this.config()['showThumbnail'] === true);
}
