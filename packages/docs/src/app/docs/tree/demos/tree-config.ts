import { Component, computed, inject } from '@angular/core';
import { TTree } from '@tdesign-ng/components';
import type { TreeOption } from '@tdesign-ng/components';
import { DemoConfigStore } from '../../demo-config';

/** Tree 配置卡：checkable / checkStrictly / hover / line / expandAll。 */
@Component({
  selector: 'demo-tree-config',
  imports: [TTree],
  template: `
    <div style="width: 100%; max-width: 320px">
      <t-tree
        [data]="data"
        [defaultExpanded]="expanded"
        [checkable]="checkable()"
        [checkStrictly]="checkStrictly()"
        [hover]="hover()"
        [line]="line()"
        [expandAll]="expandAll()"
      />
    </div>
  `,
})
export class DemoTreeConfig {
  private readonly store = inject(DemoConfigStore);
  private readonly config = computed(() => this.store.values('tree-config'));

  protected readonly expanded = ['1'];

  protected readonly data: TreeOption[] = [
    {
      value: '1',
      label: '华东区域',
      children: [
        { value: '1-1', label: '上海' },
        {
          value: '1-2',
          label: '南京',
          children: [{ value: '1-2-1', label: '玄武区' }],
        },
      ],
    },
    {
      value: '2',
      label: '华南区域',
      children: [
        { value: '2-1', label: '广州' },
        { value: '2-2', label: '深圳', disabled: true },
      ],
    },
    { value: '3', label: '海外区域' },
  ];

  protected readonly checkable = computed(() => this.config()['checkable'] === true);
  protected readonly checkStrictly = computed(() => this.config()['checkStrictly'] === true);
  protected readonly hover = computed(() => this.config()['hover'] === true);
  protected readonly line = computed(() => this.config()['line'] === true);
  protected readonly expandAll = computed(() => this.config()['expandAll'] === true);
}

