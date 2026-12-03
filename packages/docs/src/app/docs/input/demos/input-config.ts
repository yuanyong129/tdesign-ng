import { Component, computed, inject } from '@angular/core';
import { TInputModule } from '@tdesign-ng/components';
import type { InputSize, InputStatus } from '@tdesign-ng/components';
import { TIcon } from '@tdesign-ng/icons';
import { DemoConfigStore } from '../../demo-config';

/** Input 配置卡：面板改值驱动本地状态，不改 TInput 的公开 API。 */
@Component({
  selector: 'demo-input-config',
  imports: [TInputModule, TIcon],
  template: `
    <div style="width: 260px">
      <t-input
        [size]="size()"
        [status]="status()"
        [disabled]="disabled()"
        [readonly]="readonly()"
        [clearable]="clearable()"
        [maxlength]="maxlength()"
        placeholder="请输入内容"
        [(value)]="value"
      >
        @if (prefix() !== 'none') {
          <t-icon tInputPrefixIcon [name]="prefix()" />
        }
        @if (suffix() !== 'none') {
          <t-icon tInputSuffixIcon [name]="suffix()" />
        }
      </t-input>
    </div>
  `,
})
export class DemoInputConfig {
  private readonly store = inject(DemoConfigStore);
  private readonly config = computed(() => this.store.values('input-config'));

  protected value = '';

  protected readonly size = computed<InputSize>(() => (this.config()['size'] as InputSize) ?? 'medium');
  protected readonly status = computed<InputStatus>(
    () => (this.config()['status'] as InputStatus) ?? 'default',
  );
  protected readonly disabled = computed(() => this.config()['disabled'] === true);
  protected readonly readonly = computed(() => this.config()['readonly'] === true);
  protected readonly clearable = computed(() => this.config()['clearable'] === true);
  protected readonly maxlength = computed(() => {
    const value = this.config()['maxlength'];
    return value && value !== 'none' ? Number(value) : undefined;
  });
  protected readonly prefix = computed(() => String(this.config()['prefix'] ?? 'none'));
  protected readonly suffix = computed(() => String(this.config()['suffix'] ?? 'none'));
}
