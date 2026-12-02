import { Component, signal } from '@angular/core';
import { TTag, TTreeSelect } from '@tdesign-ng/components';
import type { TreeSelectData, TreeSelectTagProps, TreeSelectValue } from '@tdesign-ng/components';

@Component({
  selector: 'demo-tree-select-appearance',
  imports: [TTag, TTreeSelect],
  template: `
    <div class="demo-tree-select-row" style="max-width: 400px; margin-bottom: 20px">
      <p class="demo-hint" style="margin: 0 0 8px">无边框 + 内容自适应 + 后缀文案 + popupProps 指定右下角弹出</p>
      <t-tree-select
        [data]="data"
        [value]="single()"
        [borderless]="true"
        [autoWidth]="true"
        suffix="地区"
        [popupProps]="{ placement: 'bottom-right' }"
        (change)="single.set($event.value)"
      />
    </div>

    <div class="demo-tree-select-row" style="max-width: 400px; margin-bottom: 20px">
      <p class="demo-hint" style="margin: 0 0 8px">只读（clearable 仍在，但不可清空、不可展开）</p>
      <t-tree-select
        [data]="data"
        value="fe"
        [readonly]="true"
        [clearable]="true"
        [selectInputProps]="{ status: 'success', label: '部门' }"
      />
    </div>

    <div class="demo-tree-select-row" style="max-width: 400px; margin-bottom: 20px">
      <p class="demo-hint" style="margin: 0 0 8px">minCollapsedNum=2 + tagProps：主题、变体与最大宽度都来自 TTag</p>
      <t-tree-select
        [data]="data"
        [value]="multiple()"
        [multiple]="true"
        [minCollapsedNum]="2"
        [tagProps]="tagOptions"
        [clearable]="true"
        (change)="multiple.set($event.value)"
      />
      <p class="demo-hint">值：{{ format(multiple()) }}</p>
    </div>

    <div class="demo-tree-select-row" style="max-width: 400px">
      <p class="demo-hint" style="margin: 0 0 8px">
        collapsedItems：自定义折叠内容，模板拿到 value / count / onClose
      </p>
      <t-tree-select
        [data]="data"
        [value]="collapsedValue()"
        [multiple]="true"
        [minCollapsedNum]="2"
        [collapsedItems]="collapsed"
        [clearable]="true"
        (change)="collapsedValue.set($event.value)"
      />
      <p class="demo-hint">值：{{ format(collapsedValue()) }}</p>
    </div>

    <ng-template #collapsed let-items="value" let-count="count" let-onClose="onClose">
      @for (item of items.slice(0, 2); track item['value']) {
        <t-tag theme="primary" variant="light" [maxWidth]="96" style="margin-right: 4px">
          {{ item['label'] }}
        </t-tag>
      }
      @if (count > 0) {
        <t-tag
          theme="default"
          variant="light"
          [closable]="true"
          title="移除第一个被折叠项"
          (close)="onClose({ index: 0 })"
        >
          +{{ count }}
        </t-tag>
      }
    </ng-template>
  `,
})
export class DemoTreeSelectAppearance {
  protected readonly single = signal<TreeSelectValue | undefined>('shenzhen');
  protected readonly multiple = signal<TreeSelectValue | undefined>(['fe-arch', 'fe-biz', 'be']);
  protected readonly collapsedValue = signal<TreeSelectValue | undefined>(['fe-arch', 'fe-biz', 'be', 'qa']);

  /** 显式 tagProps 优先于 selectInputProps.tagProps；未写的字段保留内置默认值。 */
  protected readonly tagOptions: TreeSelectTagProps = { theme: 'primary', variant: 'light', maxWidth: 96 };

  protected readonly data: TreeSelectData[] = [
    {
      label: '技术部',
      value: 'tech',
      children: [
        {
          label: '前端',
          value: 'fe',
          children: [
            { label: '架构组', value: 'fe-arch' },
            { label: '业务组', value: 'fe-biz' },
          ],
        },
        { label: '后端', value: 'be' },
      ],
    },
    {
      label: '质量部',
      value: 'quality',
      children: [
        { label: '测试组', value: 'qa' },
        { label: '体验组', value: 'ux' },
      ],
    },
  ];

  protected format(value: TreeSelectValue | undefined): string {
    if (Array.isArray(value)) return value.length ? `[${value.join(', ')}]` : '[]';
    return value === undefined ? '（空）' : String(value);
  }
}
