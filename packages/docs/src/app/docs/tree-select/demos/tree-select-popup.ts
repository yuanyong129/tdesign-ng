import { Component, signal } from '@angular/core';
import { TButton, TTreeSelect } from '@tdesign-ng/components';
import type { TreeSelectData, TreeSelectSingleValue, TreeSelectValue } from '@tdesign-ng/components';

@Component({
  selector: 'demo-tree-select-popup',
  imports: [TButton, TTreeSelect],
  template: `
    <div class="demo-tree-select-row" style="max-width: 400px">
      <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 8px">
        <t-button size="small" variant="outline" (click)="visible.set(true)">打开面板</t-button>
        <t-button size="small" variant="outline" (click)="visible.set(false)">收起面板</t-button>
        <t-button size="small" variant="text" (click)="value.set(undefined)">清空值</t-button>
      </div>
      <t-tree-select
        [data]="data"
        [value]="value()"
        [popupVisible]="visible()"
        [valueDisplay]="display"
        (popupVisibleChange)="visible.set($event)"
        (change)="value.set($event.value)"
      />
      <p class="demo-hint">
        面板：{{ visible() ? '展开' : '收起' }}，当前值：{{ labelOf(value()) }}。弹层由外部 signal 控制，
        组件只通过 popupVisibleChange 发提案；valueDisplay 模板替换了默认回显。
      </p>
    </div>

    <ng-template #display let-value>
      <span style="display: inline-flex; align-items: center; gap: 6px">
        <span
          style="width: 6px; height: 6px; border-radius: 50%; background: var(--td-brand-color)"></span>
        <strong style="font-weight: 500">{{ labelOf(value) }}</strong>
      </span>
    </ng-template>
  `,
})
export class DemoTreeSelectPopup {
  protected readonly visible = signal(false);
  protected readonly value = signal<TreeSelectValue | undefined>('nanshan');

  protected readonly data: TreeSelectData[] = [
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
        { label: '广州市', value: 'guangzhou' },
      ],
    },
    {
      label: '浙江省',
      value: 'zhejiang',
      children: [
        { label: '杭州市', value: 'hangzhou' },
        { label: '宁波市', value: 'ningbo' },
      ],
    },
  ];

  /** 回显模板上下文里的 value 已经是补过 label / value 字段的数据项。 */
  protected labelOf(value: TreeSelectValue | undefined): string {
    if (Array.isArray(value)) {
      return value.length ? value.map((item) => this.itemLabel(item)).join('、') : '（空）';
    }
    return this.itemLabel(value);
  }

  private itemLabel(value: TreeSelectSingleValue | undefined): string {
    if (value === undefined || value === null) return '（空）';
    if (typeof value === 'object') return String(value['label'] ?? '');
    return String(value);
  }
}
