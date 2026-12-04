import { Component } from '@angular/core';
import {
  TCheckboxModule,
  TSpaceModule,
  type CheckboxGroupValue,
  type CheckboxOption,
} from '@tdesign-ng/components';

@Component({
  selector: 'demo-checkbox-lazy-load',
  imports: [TCheckboxModule, TSpaceModule],
  template: `
    <div
      style="height: 420px; padding: 12px; border: 1px dashed var(--td-component-border); border-radius: 6px; color: var(--td-text-color-placeholder)"
    >
      ↓ 向下滚动，复选框进入可视区域后才渲染内部结构
    </div>

    <t-space direction="vertical" [size]="12">
      <t-checkbox [lazyLoad]="true" label="延迟渲染（label 输入）" />
      <t-checkbox [lazyLoad]="true">延迟渲染（内容投影）</t-checkbox>
      <t-checkbox [lazyLoad]="true" [disabled]="true" label="延迟渲染（禁用）" />
      <t-checkbox-group [options]="options" [lazyLoad]="true" [(value)]="checked" />
      <p class="demo-hint">选中：{{ checked.join('、') || '（空）' }}</p>
    </t-space>

    <p class="demo-hint">
      单个复选框的 lazyLoad 让它先只渲染空 label，进入视口后再补上 input、勾选框与文字（未渲染时不可聚焦）；
      t-checkbox-group 的 lazyLoad 只对 options 渲染模式生效，会下发给每个内部复选框。内容投影的子项由调用方创建，
      组件无法延迟渲染，所以组件的 lazyLoad 不会影响投影模式下的子项。
    </p>
  `,
})
export class DemoCheckboxLazyLoad {
  protected checked: CheckboxGroupValue = ['apple'];
  protected options: CheckboxOption[] = [
    { label: '苹果', value: 'apple' },
    { label: '香蕉', value: 'banana' },
    { label: '橘子（不可选）', value: 'orange', disabled: true },
  ];
}
