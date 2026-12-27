import { Component } from '@angular/core';
import {
  TSelectModule,
  TSpaceModule,
  type SelectMultipleValue,
  type SelectOptionGroupObj,
  type SelectOptionInput,
  type SelectSingleValue,
} from '@tdesign-ng/components';

@Component({
  selector: 'demo-select-group',
  imports: [TSelectModule, TSpaceModule],
  template: `
    <t-space direction="vertical" [size]="12">
      <t-select [options]="options" [(value)]="value" placeholder="请选择城市" [clearable]="true" />
      <p class="demo-hint">
        选中：{{ value }}。成都位于「西南」分组（列表较下方）：关闭后重新打开下拉，会自动滚动到该选中项（官方 1.21.0
        修复：带分组的下拉按相对滚动容器的真实位置定位选中项）。
      </p>
    </t-space>
  `,
})
export class DemoSelectGroup {
  protected readonly groups: SelectOptionGroupObj[] = [
    {
      group: '华东',
      children: [
        { label: '上海', value: 'shanghai' },
        { label: '杭州', value: 'hangzhou' },
        { label: '南京', value: 'nanjing' },
        { label: '苏州', value: 'suzhou' },
        { label: '宁波', value: 'ningbo' },
      ],
    },
    {
      group: '华南',
      children: [
        { label: '广州', value: 'guangzhou' },
        { label: '深圳', value: 'shenzhen' },
        { label: '厦门', value: 'xiamen' },
        { label: '福州', value: 'fuzhou' },
      ],
    },
    {
      group: '华北',
      children: [
        { label: '北京', value: 'beijing' },
        { label: '天津', value: 'tianjin' },
        { label: '石家庄', value: 'shijiazhuang' },
        { label: '太原', value: 'taiyuan' },
      ],
    },
    {
      group: '华中',
      children: [
        { label: '武汉', value: 'wuhan' },
        { label: '长沙', value: 'changsha' },
        { label: '郑州', value: 'zhengzhou' },
        { label: '南昌', value: 'nanchang' },
      ],
    },
    {
      group: '西南',
      children: [
        { label: '成都', value: 'chengdu' },
        { label: '重庆', value: 'chongqing' },
        { label: '昆明', value: 'kunming' },
        { label: '贵阳', value: 'guiyang' },
      ],
    },
    {
      group: '西北',
      children: [
        { label: '西安', value: 'xian' },
        { label: '兰州', value: 'lanzhou' },
        { label: '银川', value: 'yinchuan' },
        { label: '乌鲁木齐', value: 'urumqi' },
      ],
    },
    {
      group: '东北',
      children: [
        { label: '沈阳', value: 'shenyang' },
        { label: '大连', value: 'dalian' },
        { label: '长春', value: 'changchun' },
        { label: '哈尔滨', value: 'harbin' },
      ],
    },
  ];

  protected readonly options: SelectOptionInput[] = this.groups;

  protected value: SelectSingleValue | SelectMultipleValue = 'chengdu';
}
