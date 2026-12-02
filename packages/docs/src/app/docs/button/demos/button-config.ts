import { Component, computed, inject } from '@angular/core';
import { TButtonModule } from '@tdesign-ng/components';
import type { ButtonShape, ButtonSize, ButtonTheme, ButtonVariant } from '@tdesign-ng/components';
import { DemoConfigStore } from '../../demo-config';

/**
 * 官方 Button 页第一张「配置」卡：右侧面板改值，左侧按钮实时联动。
 *
 * 配置只存在文档站（DemoConfigStore），不改 TButton 的公开 API；
 * 「查看代码」展示的是这个示例文件本身，不包含面板/schema 代码。
 */
@Component({
  selector: 'demo-button-config',
  imports: [TButtonModule],
  template: `
    <t-button
      [block]="block()"
      [disabled]="disabled()"
      [loading]="loading()"
      [shape]="shape()"
      [theme]="theme()"
      [size]="size()"
      [variant]="variant()"
    >确定</t-button>
  `,
  styles: `
    :host {
      display: flex;
      justify-content: center;
      width: 100%;
    }
  `,
})
export class DemoButtonConfig {
  private readonly store = inject(DemoConfigStore);
  private readonly config = computed(() => this.store.values('button-config'));

  protected readonly block = computed(() => this.config()['block'] === true);
  protected readonly disabled = computed(() => this.config()['disabled'] === true);
  protected readonly loading = computed(() => this.config()['loading'] === true);
  protected readonly shape = computed<ButtonShape>(() => (this.config()['shape'] as ButtonShape) ?? 'rectangle');
  protected readonly theme = computed<ButtonTheme>(() => (this.config()['theme'] as ButtonTheme) ?? 'default');
  protected readonly size = computed<ButtonSize>(() => (this.config()['size'] as ButtonSize) ?? 'medium');
  protected readonly variant = computed<ButtonVariant>(() => (this.config()['variant'] as ButtonVariant) ?? 'base');
}
