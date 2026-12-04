import { Component } from '@angular/core';
import { ApiTable } from '../../api/api-table.component';
import { DemoBlock } from '../demo-block';
import type { DemoConfigSchema } from '../demo-config';
import { PageNav } from '../page-nav';
import { DemoDatePickerBasic } from './demos/date-picker-basic';
import { DemoDatePickerConfig } from './demos/date-picker-config';
import { DemoDatePickerAppearance } from './demos/date-picker-appearance';
import { DemoDatePickerPopup } from './demos/date-picker-popup';
import { DemoDatePickerDisabled } from './demos/date-picker-disabled';
import { DemoDatePickerOptions } from './demos/date-picker-options';
import { DemoDatePickerPresets } from './demos/date-picker-presets';
import { DemoDatePickerTime } from './demos/date-picker-time';
import { DemoDatePickerTimeEvents } from './demos/date-picker-time-events';
import { DemoDatePickerLocale } from './demos/date-picker-locale';
import { DemoDatePickerMode } from './demos/date-picker-mode';
import { DemoDatePickerQuarter } from './demos/date-picker-quarter';
import { DemoDatePickerMultiple } from './demos/date-picker-multiple';
import { DemoDatePickerRange } from './demos/date-picker-range';
import { DemoDatePickerRender } from './demos/date-picker-render';
import { DemoDatePickerWeek } from './demos/date-picker-week';

@Component({
  selector: 'date-picker-docs',
  imports: [
    ApiTable,
    DemoBlock,
    PageNav,
    DemoDatePickerConfig,
    DemoDatePickerBasic,
    DemoDatePickerAppearance,
    DemoDatePickerPopup,
    DemoDatePickerOptions,
    DemoDatePickerPresets,
    DemoDatePickerTime,
    DemoDatePickerTimeEvents,
    DemoDatePickerLocale,
    DemoDatePickerMode,
    DemoDatePickerWeek,
    DemoDatePickerQuarter,
  DemoDatePickerMultiple,
    DemoDatePickerRange,
  DemoDatePickerRender,
    DemoDatePickerDisabled,
  ],
  template: `
    <div class="docs-page">
      <h1 class="docs-page__title">日期选择器 DatePicker</h1>
      <p class="docs-page__lead">
        日期选择器支持单日期、日期 + 时间，以及周 / 月份 / 季度 / 年份模式：自定义回传格式（格式串 / 时间戳 / Date）、显示格式、
        一周起始日、禁用日期与可选范围、预设日期、自定义单元格、手动输入、多选、清空、禁用与三种尺寸。范围选择请使用 DateRangePicker。
        外观上支持 status / tips / label / borderless / readonly / suffixIcon，并通过 inputProps / selectInputProps / popupProps
        白名单透传编辑区与弹层配置；时间列支持 disableTime 与 timePickerProps（steps / hideDisabledTime）。
        输入框聚焦 / 失焦通过 (focus)/(blur) 输出，面板年月变化通过 (monthChange)/(yearChange) 通知，点格、确认、清空与预设
        另有 (pick)/(confirm)/(clear)/(presetClick) 补充入口。
      </p>

      <docs-demo id="date-picker-config" [config]="datePickerConfig">
        <demo-date-picker-config />
      </docs-demo>

      <docs-demo id="date-picker-basic" title="基础用法" description="value 控制选中日期，change 抛出 { value, trigger }；选中后自动收起面板。">
        <demo-date-picker-basic />
      </docs-demo>

      <docs-demo id="date-picker-options" title="更多配置" description="clearable 清空、size 尺寸、disabled 禁用；format 控制显示格式，valueType 控制回传格式。">
        <demo-date-picker-options />
      </docs-demo>

      <docs-demo id="date-picker-appearance" title="状态与提示" description="status 切换校验状态，tips 与 label 支持文本，borderless 走无边框模式，readonly 只阻止编辑与展开面板。">
        <demo-date-picker-appearance />
      </docs-demo>

      <docs-demo id="date-picker-popup" title="弹层与图标配置" description="popupProps 定制位置、箭头与关闭销毁，suffixIcon 替换默认日历图标，inputProps / selectInputProps 走白名单。">
        <demo-date-picker-popup />
      </docs-demo>

      <docs-demo id="date-picker-presets" title="预设与手动输入" description="presets 提供快捷日期，presetsPlacement 控制位置；allowInput 可直接输入，panelActiveDate 指定初始年月。">
        <demo-date-picker-presets />
      </docs-demo>

      <docs-demo id="date-picker-time" title="日期 + 时间" description="enableTimePicker 显示时分秒列；needConfirm 默认 true，点「确定」才提交，false 时点日期立即提交。">
        <demo-date-picker-time />
      </docs-demo>

      <docs-demo id="date-picker-time-events" title="时间禁用与事件" description="disableTime 禁用时间列候选（默认置灰），timePickerProps 控制步长与隐藏；pick / confirm / clear / presetClick 是独立的补充事件。">
        <demo-date-picker-time-events />
      </docs-demo>

      <docs-demo id="date-picker-locale" title="英文语言包" description="用 t-config-provider 传入 enUS：占位符、星期与月份、确定 / 此刻、翻页按钮的可访问名都随语言包切换，中文默认值不变。">
        <demo-date-picker-locale />
      </docs-demo>

      <docs-demo id="date-picker-mode" title="月份与年份模式" description="mode=month 只选月份、回传 YYYY-MM；mode=year 只选年份、回传 YYYY。">
        <demo-date-picker-mode />
      </docs-demo>

            <docs-demo id="date-picker-week" title="周选择" description="mode=week 时每行代表一整周，首列为 ISO 周号，点击任意一天选中整周，回传 YYYY-[W]WW。">
        <demo-date-picker-week />
      </docs-demo>

      <docs-demo id="date-picker-quarter" title="季度选择" description="mode=quarter 时面板展示四个季度，选中后回传 YYYY-[Q]Q。">
        <demo-date-picker-quarter />
      </docs-demo>

      <docs-demo id="date-picker-render" title="自定义单元格与回显" description="cell 返回每个日期格的文案，valueDisplay 改写输入框回显。">
        <demo-date-picker-render />
      </docs-demo>

      <docs-demo
      id="date-picker-multiple"
      title="多选"
      description="multiple 为 true 时值为数组，输入框以标签展示，点击日期可切换选中，面板不自动收起。"
    >
      <demo-date-picker-multiple />
    </docs-demo>

    <docs-demo id="date-picker-range" title="可选范围" description="range 传 [start, end] 限制可选窗口，或传函数按日期判断是否可选。">
        <demo-date-picker-range />
      </docs-demo>

      <docs-demo id="date-picker-disabled" title="禁用日期" description="disableDate 支持函数、日期数组与范围对象（from / to / before / after）。">
        <demo-date-picker-disabled />
      </docs-demo>

      <h2 class="docs-section__title" id="date-picker-api">API</h2>
      <div class="api-table__scroll">
        <api-table component="TDatePicker" />
      </div>

      <docs-page-nav current="/date-picker" />
    </div>
  `,
})
export class DatePickerDocs {
  protected readonly datePickerConfig: DemoConfigSchema = {
    controls: [
      {
        key: 'size',
        label: 'size',
        type: 'select',
        value: 'medium',
        options: [
          { label: 'small', value: 'small' },
          { label: 'medium', value: 'medium' },
          { label: 'large', value: 'large' },
        ],
      },
      {
        key: 'status',
        label: 'status',
        type: 'select',
        value: 'default',
        options: [
          { label: 'default', value: 'default' },
          { label: 'success', value: 'success' },
          { label: 'warning', value: 'warning' },
          { label: 'error', value: 'error' },
        ],
      },
      { key: 'clearable', label: 'clearable', type: 'switch' },
      { key: 'disabled', label: 'disabled', type: 'switch' },
      { key: 'readonly', label: 'readonly', type: 'switch' },
      {
        key: 'mode',
        label: 'mode',
        type: 'select',
        value: 'date',
        options: [
          { label: 'date', value: 'date' },
          { label: 'week', value: 'week' },
          { label: 'month', value: 'month' },
        ],
      },
    ],
  };
}



