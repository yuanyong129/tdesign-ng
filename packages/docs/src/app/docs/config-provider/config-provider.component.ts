import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ApiTable } from '../../api/api-table.component';
import { DemoBlock } from '../demo-block';
import { PageNav } from '../page-nav';
import { DemoConfigProviderBase } from './demos/config-provider-base';
import { DemoConfigProviderPagination } from './demos/config-provider-pagination';
import { DemoConfigProviderInput } from './demos/config-provider-input';
import { DemoConfigProviderDatePicker } from './demos/config-provider-date-picker';
import { DemoConfigProviderCalendar } from './demos/config-provider-calendar';
import { DemoConfigProviderDialog } from './demos/config-provider-dialog';
import { DemoConfigProviderPopconfirm } from './demos/config-provider-popconfirm';
import { DemoConfigProviderTable } from './demos/config-provider-table';
import { DemoConfigProviderOthers } from './demos/config-provider-others';
import { DemoConfigProviderAttach } from './demos/config-provider-attach';
import { DemoConfigProviderAnimation } from './demos/config-provider-animation';

@Component({
  selector: 'config-provider-docs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ApiTable,
    DemoBlock,
    PageNav,
    DemoConfigProviderBase,
    DemoConfigProviderPagination,
    DemoConfigProviderInput,
    DemoConfigProviderDatePicker,
    DemoConfigProviderCalendar,
    DemoConfigProviderDialog,
    DemoConfigProviderPopconfirm,
    DemoConfigProviderTable,
    DemoConfigProviderOthers,
    DemoConfigProviderAttach,
    DemoConfigProviderAnimation,
  ],
  template: `
    <article class="docs-page">
      <h1 class="docs-page__title">ConfigProvider 全局特性配置</h1>
      <p class="docs-page__lead">
        统一设置各个组件的文本语言与通用配置，减少重复配置。
      </p>
      <h2 class="docs-section__title" id="languages">国际化配置</h2>
      <p>
        支持以下语言，从 &#64;tdesign-ng/components
        导入对应配置即可使用。未配置的字段保留默认值；嵌套 Provider
        继承上层配置，兄弟 Provider 互不影响。
      </p>
      <table class="config-languages">
        <thead>
          <tr>
            <th>语言</th>
            <th>导出名称</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>简体中文</td>
            <td>zhCN</td>
          </tr>
          <tr>
            <td>繁体中文</td>
            <td>zhTW</td>
          </tr>
          <tr>
            <td>英语</td>
            <td>enUS</td>
          </tr>
          <tr>
            <td>韩语</td>
            <td>koKR</td>
          </tr>
          <tr>
            <td>日语</td>
            <td>jaJP</td>
          </tr>
          <tr>
            <td>俄语</td>
            <td>ruRU</td>
          </tr>
          <tr>
            <td>意大利语</td>
            <td>itIT</td>
          </tr>
          <tr>
            <td>阿拉伯语</td>
            <td>arKW</td>
          </tr>
        </tbody>
      </table>
      <docs-demo
        language="typescript"
        id="config-provider-base"
        title="全局配置用法"
        description="在应用最外层提供语言配置，可在语言包基础上覆盖单个字段。"
        ><demo-config-provider-base
      /></docs-demo>
      <docs-demo
        language="typescript"
        id="config-provider-pagination"
        title="Pagination 分页"
        description="使用占位符自定义每页条数、跳转与总条数文案。"
        ><demo-config-provider-pagination
      /></docs-demo>
      <docs-demo
        language="typescript"
        id="config-provider-input"
        title="Input 密码框"
        description="通过全局 icon 配置替换密码框的显示与隐藏图标。"
        ><demo-config-provider-input
      /></docs-demo>
      <docs-demo
        language="typescript"
        id="config-provider-date-picker"
        title="DatePicker 日期选择器"
        description="自定义日期占位文字、星期、月份、显示格式和范围分隔符。"
        ><demo-config-provider-date-picker
      /></docs-demo>
      <docs-demo
        language="typescript"
        id="config-provider-calendar"
        title="Calendar 日历"
        description="配置年月选择、星期、控制区按钮文案与样式。"
        ><demo-config-provider-calendar
      /></docs-demo>
      <docs-demo
        language="typescript"
        id="config-provider-dialog"
        title="Dialog 对话框"
        description="配置不同主题的确认按钮颜色和操作按钮。"
        ><demo-config-provider-dialog
      /></docs-demo>
      <docs-demo
        language="typescript"
        id="config-provider-popconfirm"
        title="Popconfirm 气泡对话框"
        description="统一气泡确认与抽屉的操作按钮。"
        ><demo-config-provider-popconfirm
      /></docs-demo>
      <docs-demo
        language="typescript"
        id="config-provider-table"
        title="Table 表格"
        description="配置表格空态、展开图标及排序图标。"
        ><demo-config-provider-table
      /></docs-demo>
      <docs-demo
        language="typescript"
        id="config-provider-others"
        title="其他组件"
        description="统一设置表单、穿梭框、选择器、时间选择器、树等组件的默认文案。"
        ><demo-config-provider-others
      /></docs-demo>
      <docs-demo
        language="typescript"
        id="config-provider-attach"
        title="全局浮层挂载节点"
        description="通过 globalConfig.attach 统一设置 Dialog、Drawer、Popup 和 ImageViewer 的挂载节点。组件显式传入的 attach 优先。"
        ><demo-config-provider-attach
      /></docs-demo>
      <docs-demo
        language="typescript"
        id="config-provider-animation"
        title="全局动画配置"
        description="使用 animation.exclude 关闭水波纹、展开和渐变动画，也可用 include 仅保留需要的动画。"
        ><demo-config-provider-animation
      /></docs-demo>
      <h2 class="docs-section__title" id="config-provider-api">API</h2>
      <div class="api-table__scroll">
        <api-table component="TConfigProvider" />
      </div>
      <h3 class="docs-section__title" id="global-config-api">
        GlobalConfig 配置
      </h3>
      <table class="config-languages">
        <thead>
          <tr>
            <th>字段</th>
            <th>说明</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>pagination / datePicker / calendar</td>
            <td>分页、日期选择器与日历的语言配置。</td>
          </tr>
          <tr>
            <td>dialog / drawer / popconfirm</td>
            <td>
              confirm、cancel 按钮文本或配置；confirmBtnTheme
              按主题指定按钮颜色。
            </td>
          </tr>
          <tr>
            <td>table</td>
            <td>空态、加载文案、筛选按钮及展开、排序图标模板。</td>
          </tr>
          <tr>
            <td>icon</td>
            <td>图标模板，BrowseIcon / BrowseOffIcon 用于密码框。</td>
          </tr>
          <tr>
            <td>attach</td>
            <td>
              选择器、HTMLElement 或返回节点的函数；也可按 dialog / drawer /
              popup / imageViewer 设置。
            </td>
          </tr>
          <tr>
            <td>animation</td>
            <td>include / exclude 数组，可选 ripple、expand、fade。</td>
          </tr>
        </tbody>
      </table>
      <docs-page-nav current="/config-provider" />
    </article>
  `,
  styles: `
    .config-languages {
      width: 100%;
      border-collapse: collapse;
      margin: 24px 0;
    }
    .config-languages th,
    .config-languages td {
      padding: 12px 16px;
      border-bottom: 1px solid var(--td-component-border);
      text-align: left;
    }
    .config-languages th {
      background: var(--td-bg-color-secondarycontainer);
    }
  `,
})
export class ConfigProviderDocs {}
