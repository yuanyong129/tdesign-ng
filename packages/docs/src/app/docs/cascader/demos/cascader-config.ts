import { Component, computed, inject, signal } from '@angular/core';
import { TCascader } from '@tdesign-ng/components';
import type { CascaderOption, CascaderValue } from '@tdesign-ng/components';
import { DemoConfigStore } from '../../demo-config';

/** Cascader 配置卡：size / status / clearable / multiple / checkStrictly。 */
@Component({
  selector: 'demo-cascader-config',
  imports: [TCascader],
  template: `
    <div style="width: 100%; max-width: 320px">
      <t-cascader
        [options]="options"
        [value]="value()"
        [size]="size()"
        [status]="status()"
        [clearable]="clearable()"
        [multiple]="multiple()"
        [checkStrictly]="checkStrictly()"
        (change)="value.set($event.value)"
      />
    </div>
  `,
})
export class DemoCascaderConfig {
  private readonly store = inject(DemoConfigStore);
  private readonly config = computed(() => this.store.values('cascader-config'));

  protected readonly value = signal<CascaderValue | undefined>(['nanshan']);

  protected readonly options: CascaderOption[] = [
    {
      label: '广东省',
      value: 'guangdong',
      children: [
        {
          label: '深圳市',
          value: 'shenzhen',
          children: [
            { label: '南山区', value: 'nanshan' },
            { label: '福田区', value: 'futian' },
          ],
        },
        {
          label: '广州市',
          value: 'guangzhou',
          children: [
            { label: '天河区', value: 'tianhe' },
            { label: '越秀区', value: 'yuexiu', disabled: true },
          ],
        },
      ],
    },
    {
      label: '浙江省',
      value: 'zhejiang',
      children: [
        {
          label: '杭州市',
          value: 'hangzhou',
          children: [
            { label: '西湖区', value: 'xihu' },
            { label: '滨江区', value: 'binjiang' },
          ],
        },
      ],
    },
  ];

  protected readonly size = computed<'small' | 'medium' | 'large'>(
    () => (this.config()['size'] as 'small' | 'medium' | 'large') ?? 'medium',
  );
  protected readonly status = computed<'default' | 'success' | 'warning' | 'error'>(
    () => (this.config()['status'] as 'default' | 'success' | 'warning' | 'error') ?? 'default',
  );
  protected readonly clearable = computed(() => this.config()['clearable'] === true);
  protected readonly multiple = computed(() => this.config()['multiple'] === true);
  protected readonly checkStrictly = computed(() => this.config()['checkStrictly'] === true);
}
