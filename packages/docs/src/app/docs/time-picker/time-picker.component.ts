import { Component } from '@angular/core';
import { ApiTable } from '../../api/api-table.component';
import { DemoBlock } from '../demo-block';
import { PageNav } from '../page-nav';
import { DemoTimePickerBasic } from './demos/time-picker-basic';
import { DemoTimePickerOptions } from './demos/time-picker-options';
import { DemoTimePickerPresets } from './demos/time-picker-presets';
import { DemoTimePickerAppearance } from './demos/time-picker-appearance';
import { DemoTimePickerPopup } from './demos/time-picker-popup';

@Component({
  selector: 'time-picker-docs',
  imports: [
    ApiTable,
    DemoBlock,
    PageNav,
    DemoTimePickerBasic,
    DemoTimePickerOptions,
    DemoTimePickerPresets,
    DemoTimePickerAppearance,
    DemoTimePickerPopup,
  ],
  template: `
    <div class="docs-page">
      <h1 class="docs-page__title">时间选择器 TimePicker</h1>
      <p class="docs-page__lead">
        时间选择器用时 / 分 / 秒三列选择时间：支持自定义格式（HH / mm / ss）、列步长、预设时间、禁用时间、
        手动输入、自定义回显、清空、禁用与三种尺寸。面板里选中只更新草稿，点「确定」后才提交。
        外观支持 status / tips / label / borderless / readonly / suffixIcon，并通过 inputProps / selectInputProps /
        popupProps 白名单透传编辑区与弹层配置；(focus) / (blur) / (inputChange) / (open) / (close) / (pick)
        分别通知聚焦、手输、弹层显隐与面板列点击。
      </p>

      <docs-demo id="time-picker-basic" title="基础用法" description="value 控制选中时间，change 在点「确定」后抛出 { value, trigger }。">
        <demo-time-picker-basic />
      </docs-demo>

      <docs-demo id="time-picker-options" title="格式与步长" description="format 控制列数，steps 控制每列步长；另含 clearable / disabled / size。">
        <demo-time-picker-options />
      </docs-demo>

      <docs-demo id="time-picker-presets" title="预设、禁用与手动输入" description="presets 提供快捷时间，disableTime / hideDisabledTime 禁用候选，allowInput 可直接输入，tTimePickerValueDisplay 自定义回显。">
        <demo-time-picker-presets />
      </docs-demo>

      <docs-demo id="time-picker-appearance" title="外观与提示" description="status / tips / label 控制校验态与文案，borderless 走无边框模式，readonly 阻止编辑与展开，suffixIcon 替换默认时钟图标。">
        <demo-time-picker-appearance />
      </docs-demo>

      <docs-demo id="time-picker-popup" title="弹层与手输" description="popupProps 定制位置、箭头与销毁；allowInput + inputProps 配置手输；(open) / (close) / (inputChange) 给出计数。">
        <demo-time-picker-popup />
      </docs-demo>

      <h2 class="docs-section__title" id="time-picker-api">API</h2>
      <div class="api-table__scroll">
        <api-table component="TTimePicker" />
      </div>

      <docs-page-nav current="/time-picker" />
    </div>
  `,
})
export class TimePickerDocs {}
