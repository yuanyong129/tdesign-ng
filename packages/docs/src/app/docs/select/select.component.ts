import { Component } from '@angular/core';
import { ApiTable } from '../../api/api-table.component';
import { DemoBlock } from '../demo-block';
import type { DemoConfigSchema } from '../demo-config';
import { PageNav } from '../page-nav';
import { DemoSelectBasic } from './demos/select-basic';
import { DemoSelectConfig } from './demos/select-config';
import { DemoSelectCreatable } from './demos/select-creatable';
import { DemoSelectFilterable } from './demos/select-filterable';
import { DemoSelectGroup } from './demos/select-group';
import { DemoSelectMultiple } from './demos/select-multiple';
import { DemoSelectSize } from './demos/select-size';
import { DemoSelectState } from './demos/select-state';
import { DemoSelectCompletion } from './demos/select-completion';
import { DemoSelectScroll } from './demos/select-scroll';

@Component({
  selector: 'select-docs',
  imports: [
    ApiTable,
    DemoBlock,
    PageNav,
    DemoSelectConfig,
    DemoSelectBasic,
    DemoSelectMultiple,
    DemoSelectFilterable,
    DemoSelectGroup,
    DemoSelectSize,
    DemoSelectState,
    DemoSelectCreatable,
    DemoSelectCompletion,
    DemoSelectScroll,
  ],
  template: `
    <div class="docs-page">
      <h1 class="docs-page__title">选择器 Select</h1>
      <p class="docs-page__lead">
        选择器用于从一组选项中选择一个或多个值，下拉面板由 CDK Overlay 渲染，不会被祖先容器裁切。
      </p>

      <docs-demo id="select-config" [config]="selectConfig">
        <demo-select-config />
      </docs-demo>

      <docs-demo id="select-basic" title="基础用法" description="用 options 声明选项，[(value)] 双向绑定选中的值。">
        <demo-select-basic />
      </docs-demo>

      <docs-demo id="select-multiple" title="多选" description="multiple 打开多选，选中项以标签形式展示。">
        <demo-select-multiple />
      </docs-demo>

      <docs-demo id="select-filterable" title="可搜索" description="filterable 允许在下拉框内输入关键字过滤选项。">
        <demo-select-filterable />
      </docs-demo>

      <docs-demo id="select-group" title="分组选项" description="options 里传 { group, children } 即可分组展示；选中项在列表较下方时重新打开下拉会自动滚动到选中项（官方 1.21.0 修复）。">
        <demo-select-group />
      </docs-demo>

      <docs-demo id="select-size" title="尺寸" description="尺寸有 small、medium（默认）、large 三档。">
        <demo-select-size />
      </docs-demo>

      <docs-demo id="select-state" title="禁用、只读与状态" description="disabled 与 readonly 互不相同，status 支持 error / success / warning。">
        <demo-select-state />
      </docs-demo>

      <docs-demo id="select-creatable" title="可创建" description="creatable 配合 filterable，输入不存在的选项时回车即可创建。">
        <demo-select-creatable />
      </docs-demo>

      <docs-demo id="select-completion" title="状态、对象选项与面板组合" description="拒绝提案时保持实际值；支持异步过滤、字段映射、模板和自定义挂载。">
        <demo-select-completion />
      </docs-demo>
      <docs-demo id="select-scroll" title="大数据滚动" description="5000 条选项，固定或实测行高虚拟窗口及懒渲染；键盘定位自动滚入可见区域。">
        <demo-select-scroll />
      </docs-demo>
      <h2 class="docs-section__title" id="select-contract">状态与组合约定</h2>
      <p>value / inputValue / popupVisible 显式绑定时，操作只发出提案；通过 valueChange / inputChange / popupVisibleChange 接受提案。
        defaultValue / defaultInputValue / defaultPopupVisible 仅初始化一次，CVA 写值优先，程序同步不重复发事件。
        change 保留原始 option / selectedOptions 与 trigger / e，remove 提供 value / data / e；enter 提供 inputValue / value / e。
        search 仅通知用户输入，inputChange 还通知清空和选择导致的文本变化；popupVisibleChangeContext 记录显隐来源。</p>
      <p>keys.value / label 支持字段名或取值函数，keys.disabled 为字段名。valueType="object" 返回原始选项对象，匹配仍按 keys.value；
        重复 key 使用首项，缺失、非原始值或非有限数 key 的选项被忽略。0、false、空串与 bigint 都可作为 key。
        creatable 会保存本地新选项并发 create，调用方可更新 options；自定义字段名也会写入新选项，函数映射的新建对象保留标准 value / label。</p>
      <p>filter 返回 boolean 或 Promise&lt;boolean&gt;，接收原始选项；单独配置 filter 也启用编辑，非空搜索词启动过滤，旧请求、异常和销毁后的结果不能覆盖新结果。
        异步过滤期间显示 loadingText 且不接受选择。默认匹配 label，不区分大小写。reserveKeyword 控制选择或实际关闭后的关键词保留。
        多选 max 限制新增，已选项仍可移除；checkAll 对当前过滤范围内非禁用普通选项操作并遵守 max。</p>
      <p>面板顶部、底部、empty、loadingText、label、tips、suffixIcon 和 option.content 接受文字或 TemplateRef。
        valueDisplay 模板提供 value / displayValue / onClose(index)，搜索编辑期间显示输入；collapsedItems 替换整个标签区域，
        提供全部原选项 value、collapsedSelectedItems、折叠数 count 及 onClose({{ '{' }} index, e {{ '}' }})，index 相对于折叠列表。
        自定义操作使用库内 TButton / TInput，并由模板管理业务焦点。</p>
      <p>inputProps、tagInputProps、tagProps 与 popupProps 复用 SelectInput 的已实现白名单，支持输入回调、标签外观/关闭和弹层挂载/样式/定位/生命周期。
        selectInputProps 仅配置外观及这些嵌套配置，值、输入、面板和显隐由 Select 管理；同名嵌套配置以顶层对象为准，
        size/status 的 selectInputProps 配置优先，label/tips/placeholder 顶层优先，布尔开关取并集。
        不接受任意完整 Vue InputProps / TagInputProps / Popper modifier。update() 刷新挂载目标与定位。</p>
      <p>scroll.type="virtual" 按 rowHeight 估算窗口，bufferSize 为两侧预渲染行数，threshold 为启用条数；
        isFixedRowHeight=false 使用 ResizeObserver 测量已挂载行，未访问行仍用估值，远距离跳转后可能修正位置。
        lazy 仅逐批挂载本地 options，不发网络请求；过滤、尺寸或滚动配置变化会复位窗口。方向键跳过禁用项，Home / End 定位首末项，Enter 选择，Escape 关闭。
        输入和自身面板共享 focus/blur 边界，CVA updateOn: blur 在离开整个区域时提交。</p>
      <h2 class="docs-section__title" id="select-api">API</h2>
      <div class="api-table__scroll">
        <api-table component="TSelect" />
      </div>

      <docs-page-nav current="/select" />
    </div>
  `,
})
export class SelectDocs {
  protected readonly selectConfig: DemoConfigSchema = {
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
      { key: 'multiple', label: 'multiple', type: 'switch' },
      { key: 'clearable', label: 'clearable', type: 'switch' },
      { key: 'filterable', label: 'filterable', type: 'switch' },
      { key: 'disabled', label: 'disabled', type: 'switch' },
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
    ],
  };
}
