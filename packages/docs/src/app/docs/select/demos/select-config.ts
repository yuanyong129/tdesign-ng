import { Component, computed, inject } from '@angular/core';
import { TSelectModule } from '@tdesign-ng/components';
import type {
  SelectMultipleValue,
  SelectOptionObj,
  SelectSingleValue,
  SelectSize,
  SelectStatus,
} from '@tdesign-ng/components';
import { DemoConfigStore } from '../../demo-config';

/** Select 配置卡：multiple / filterable 等由面板驱动本地状态。 */
@Component({
  selector: 'demo-select-config',
  imports: [TSelectModule],
  template: `
    <div style="width: 260px">
      <t-select
        [options]="options"
        [size]="size()"
        [multiple]="multiple()"
        [clearable]="clearable()"
        [filterable]="filterable()"
        [disabled]="disabled()"
        [status]="status()"
        [(value)]="value"
        placeholder="请选择"
      />
    </div>
  `,
})
export class DemoSelectConfig {
  private readonly store = inject(DemoConfigStore);
  private readonly config = computed(() => this.store.values('select-config'));

  protected readonly options: SelectOptionObj[] = [
    { label: '选项一', value: '1' },
    { label: '选项二', value: '2' },
    { label: '选项三', value: '3' },
  ];

  protected value: SelectSingleValue | SelectMultipleValue = null;

  protected readonly size = computed<SelectSize>(() => (this.config()['size'] as SelectSize) ?? 'medium');
  protected readonly status = computed<SelectStatus>(
    () => (this.config()['status'] as SelectStatus) ?? 'default',
  );
  protected readonly multiple = computed(() => this.config()['multiple'] === true);
  protected readonly clearable = computed(() => this.config()['clearable'] === true);
  protected readonly filterable = computed(() => this.config()['filterable'] === true);
  protected readonly disabled = computed(() => this.config()['disabled'] === true);
}
