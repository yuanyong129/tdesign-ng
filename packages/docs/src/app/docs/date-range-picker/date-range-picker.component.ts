import { Component } from '@angular/core';
import { ApiTable } from '../../api/api-table.component';
import { DemoBlock } from '../demo-block';
import { PageNav } from '../page-nav';
import { DemoDateRangePickerBasic } from './demos/date-range-picker-basic';
import { DemoDateRangePickerOptions } from './demos/date-range-picker-options';
import { DemoDateRangePickerPresets } from './demos/date-range-picker-presets';
import { DemoDateRangePickerState } from './demos/date-range-picker-state';
import { DemoDateRangePickerTime } from './demos/date-range-picker-time';
import { DemoDateRangePickerCell } from './demos/date-range-picker-cell';
import { DemoDateRangePickerAppearance } from './demos/date-range-picker-appearance';

@Component({
  selector: 'date-range-picker-docs',
  imports: [
    ApiTable,
    DemoBlock,
    PageNav,
    DemoDateRangePickerBasic,
    DemoDateRangePickerOptions,
    DemoDateRangePickerPresets,
    DemoDateRangePickerState,
    DemoDateRangePickerTime,
    DemoDateRangePickerCell,
    DemoDateRangePickerAppearance,
  ],
  template: `
    <div class="docs-page">
      <h1 class="docs-page__title">日期范围 DateRangePicker</h1>
      <p class="docs-page__lead">
        日期范围选择器并排展示两个面板，先点开始日期、再点结束日期：支持自定义回传格式（格式串 / 时间戳 / Date）、
        显示格式、一周起始日、禁用日期、可选范围限制、预设范围、手动输入、自定义分隔符、日期 + 时间、标签提示、
        清空、禁用与三种尺寸。面板支持 mode（日 / 周 / 月 / 季 / 年）、cell 自定义单元格、panelActiveDate 初始年月、
        panelPreselection 悬停预选、cancelRangeSelectLimit，时间列支持 disableTime 与 timePickerProps 白名单；
        suffixIcon / popupProps / rangeInputProps 走白名单透传，并通过 (pick) / (confirm) / (focus) / (blur) /
        (monthChange) / (yearChange) 等输出暴露面板事件。
      </p>

      <docs-demo id="date-range-picker-basic" title="基础用法" description="value 是 [开始, 结束] 数组；两次点击后 change 抛出 { value, trigger } 并收起面板。">
        <demo-date-range-picker-basic />
      </docs-demo>

      <docs-demo id="date-range-picker-options" title="禁用与尺寸" description="disableDate 支持函数与日期数组；size 支持 small / medium / large。">
        <demo-date-range-picker-options />
      </docs-demo>

      <docs-demo id="date-range-picker-presets" title="预设与手动输入" description="presets 提供快捷范围；allowInput 可直接输入，separator 自定义分隔符。">
        <demo-date-range-picker-presets />
      </docs-demo>

      <docs-demo id="date-range-picker-state" title="范围限制与状态" description="range 限定可选日期；label / tips / status 控制文案与校验态；borderless / readonly 控制外观。">
        <demo-date-range-picker-state />
      </docs-demo>

      <docs-demo id="date-range-picker-time" title="日期 + 时间" description="enableTimePicker 展示时分秒列，先选两端日期再点「确定」；needConfirm=false 时选完结束日期立即提交。">
        <demo-date-range-picker-time />
      </docs-demo>

      <docs-demo id="date-range-picker-cell" title="单元格与面板模式" description="cell 改写每格文案；panelActiveDate 指定两侧初始年月；mode 切换周 / 月 / 季 / 年面板；受控时 change 只作提案。">
        <demo-date-range-picker-cell />
      </docs-demo>

      <docs-demo id="date-range-picker-appearance" title="外观与透传" description="suffixIcon 替换图标，popupProps 定制弹层；disableTime / timePickerProps 控制时间列，rangeInputProps 配置两侧原生输入。">
        <demo-date-range-picker-appearance />
      </docs-demo>

      <h2 class="docs-section__title" id="date-range-picker-api">API</h2>
      <div class="api-table__scroll">
        <api-table component="TDateRangePicker" />
      </div>

      <docs-page-nav current="/date-range-picker" />
    </div>
  `,
})
export class DateRangePickerDocs {}
