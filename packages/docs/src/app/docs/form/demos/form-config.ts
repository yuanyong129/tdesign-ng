import { Component, computed, inject } from '@angular/core';
import { TFormModule, TInputModule } from '@tdesign-ng/components';
import type { FormLabelAlign, FormLayout } from '@tdesign-ng/components';
import { DemoConfigStore } from '../../demo-config';

/** Form 配置卡：layout / labelAlign / labelWidth / colon / disabled。 */
@Component({
  selector: 'demo-form-config',
  imports: [TFormModule, TInputModule],
  template: `
    <t-form
      style="width: 100%; max-width: 340px"
      [layout]="layout()"
      [labelAlign]="labelAlign()"
      [labelWidth]="labelWidth()"
      [colon]="colon()"
      [disabled]="disabled()"
    >
      <t-form-item label="姓名" name="name">
        <t-input [disabled]="disabled()" placeholder="请输入姓名" />
      </t-form-item>
      <t-form-item label="邮箱" name="email">
        <t-input [disabled]="disabled()" placeholder="name@example.com" />
      </t-form-item>
    </t-form>
  `,
})
export class DemoFormConfig {
  private readonly store = inject(DemoConfigStore);
  private readonly config = computed(() => this.store.values('form-config'));

  protected readonly layout = computed<FormLayout>(
    () => (this.config()['layout'] as FormLayout) ?? 'vertical',
  );
  protected readonly labelAlign = computed<FormLabelAlign>(
    () => (this.config()['labelAlign'] as FormLabelAlign) ?? 'right',
  );
  protected readonly labelWidth = computed(() => String(this.config()['labelWidth'] ?? '100px'));
  protected readonly colon = computed(() => this.config()['colon'] === true);
  protected readonly disabled = computed(() => this.config()['disabled'] === true);
}
