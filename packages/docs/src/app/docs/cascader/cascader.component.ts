import { Component } from '@angular/core';
import { ApiTable } from '../../api/api-table.component';
import { DemoBlock } from '../demo-block';
import type { DemoConfigSchema } from '../demo-config';
import { PageNav } from '../page-nav';
import { DemoCascaderBasic } from './demos/cascader-basic';
import { DemoCascaderConfig } from './demos/cascader-config';
import { DemoCascaderFilter } from './demos/cascader-filter';
import { DemoCascaderLazy } from './demos/cascader-lazy';
import { DemoCascaderLevels } from './demos/cascader-levels';
import { DemoCascaderMultiple } from './demos/cascader-multiple';
import { DemoCascaderOptions } from './demos/cascader-options';
import { DemoCascaderCompletion } from './demos/cascader-completion';
import { DemoCascaderSlot } from './demos/cascader-slot';

@Component({
  selector: 'cascader-docs',
  imports: [
    ApiTable,
    DemoBlock,
    PageNav,
    DemoCascaderConfig,
    DemoCascaderBasic,
    DemoCascaderLevels,
    DemoCascaderMultiple,
    DemoCascaderFilter,
    DemoCascaderLazy,
    DemoCascaderSlot,
    DemoCascaderOptions,
    DemoCascaderCompletion,
  ],
  template: `
    <div class="docs-page">
      <h1 class="docs-page__title">级联选择 Cascader</h1>
      <p class="docs-page__lead">
        级联选择用于在树形结构的数据中逐级选择，支持完整路径回显、自定义字段名、清空、禁用、三种尺寸，
        以及多选、父子不关联（checkStrictly）、三种取值模式、搜索、异步加载与自定义面板 / 回显模板。
      </p>

      <docs-demo id="cascader-config" [config]="cascaderConfig">
        <demo-cascader-config />
      </docs-demo>

      <docs-demo id="cascader-basic" title="基础用法" description="options 提供树形数据，点击逐级展开，选中叶子节点后回填路径，change 抛出 { value, source, option }。">
        <demo-cascader-basic />
      </docs-demo>

      <docs-demo id="cascader-levels" title="回显层级" description="showAllLevels 为 true（默认）显示完整路径，为 false 只显示最后一级。">
        <demo-cascader-levels />
      </docs-demo>

      <docs-demo id="cascader-multiple" title="多选" description="multiple 打开复选框面板；checkStrictly 让父子节点不关联；valueMode 控制回传值是叶子、父优先还是全部。">
        <demo-cascader-multiple />
      </docs-demo>

      <docs-demo id="cascader-filter" title="搜索" description="filterable 输入关键字后切换成扁平结果；filter 可替换默认的整路径匹配。">
        <demo-cascader-filter />
      </docs-demo>

      <docs-demo id="cascader-lazy" title="异步加载" description="lazy 默认开启，load 返回 Promise，展开时先显示加载中再渲染子节点。">
        <demo-cascader-lazy />
      </docs-demo>

      <docs-demo id="cascader-slot" title="面板与回显插槽" description="tCascaderPanelTop / tCascaderPanelBottom 自定义面板上下内容，tCascaderValueDisplay 自定义回显。">
        <demo-cascader-slot />
      </docs-demo>

      <docs-demo id="cascader-options" title="更多配置" description="keys 自定义 label / value / children 字段名，size 控制尺寸，disabled 禁用。">
        <demo-cascader-options />
      </docs-demo>

      <docs-demo id="cascader-completion" title="完整配置、模板与状态控制" description="内部控件演示受控拒绝、完整路径、多选折叠、列过滤、挂载和表单失焦提交。">
        <demo-cascader-completion />
      </docs-demo>
      <h2 class="docs-section__title" id="cascader-contract">状态与组合约定</h2>
      <p>value / popupVisible 显式绑定后只发出 valueChange / popupVisibleChange 提案，调用方更新输入即接受；defaultValue 只初始化一次，清空后不再回填。
        change 提供 value / source / node / 原始 option / e，focus、blur 提供实际 value 和原事件，blur 还提供 inputValue。
        remove 提供被删除值及节点，popupVisibleChangeContext 保留触发来源。CVA 写值优先，updateOn: blur 在离开输入和自身面板后提交。</p>
      <p>valueType="single" 为末级值，多选为末级值数组；valueType="full" 单选为完整路径，如 ['省', '市']，多选为路径数组，如 [['省', '市']]。
        valueMode 控制多选父子关联时输出叶子、父优先或全部已选节点，full 会分别为这些节点生成路径。
        keys 支持 value / label / children / disabled 字段映射，key 可为 string / number / bigint（包含0和空串），重复值只取首项，非法值和循环分支忽略。
        对象输入通过映射 value 匹配，输出依 valueType 生成原始值或路径；切换模式不会主动回写模型。</p>
      <p>checkStrictly 为 true 时父子各自选择；否则父项联动可选叶子，禁用祖先影响后代，已选禁用项不会被其它父项操作移除。
        max 为可选叶子数量上限，父子独立时为已选节点数量；0、负数、非有限值视为不限，正数向下取整。
        trigger="hover" 只控制子列展开，输入区 Popup 的触发方式由 popupProps.trigger 配置。上下/Home/End 定位当前列，左右切层，Enter 选择，Escape 关闭；IME、重复、组合键与 preventDefault 不接管。</p>
      <p>filter 支持 boolean 或 Promise&lt;boolean&gt;，单独配置也可输入；默认整路径匹配，异步期间显示 loadingText，异常按不匹配处理，旧请求与销毁后的结果丢弃。
        filter/load 接收 Angular CascaderNode：data/option 为原始选项，另有 value/label/level/disabled/path/pathNodes/parent/children/getPath()/getChildren()。
        回调节点保留旧选项的额外字段以兼容已有 load(option) 用法；这是本库只读节点子集，不提供上游 TreeStore 的任意修改方法。</p>
      <p>lazy + load 按需加载子项，children=true 或没有子项的非显式叶子可加载，leaf/isLeaf=true 不加载。
        同节点请求去重，失败显示重试标记，再次展开可重试；返回空数组确认叶子，点击加载且仍在当前可操作分支时按叶子选择，悬停/方向键展开不自动选空叶子。
        多选父项勾选会保留加载意图，拿到子项后按当前 max 和禁用规则勾选可选叶子，关闭或换分支不补选。
        切换分支不被旧请求抢回，options/keys/load/lazy 变化使缓存和旧请求失效；关闭后可保存子项结果，但不自动选择，销毁后丢弃结果，不修改调用方 options。
        reserveKeyword 控制选择及实际关闭后的关键字保留。</p>
      <p>columnHeader / columnFooter 模板提供 panelIndex、原始 options、filteredOptions 与 onFilter(string | predicate)。过滤只作用当前列；
        祖先隐藏时收起不可达的后续列，更换分支清除后代列过滤，重新打开清除列过滤。option 模板提供原始 item、node、index、onChange()/onExpand()；
        内部按钮调用回调不会再冒泡触发同一行选择，模板内其它交互由业务管理。</p>
      <p>label/tips/empty/loadingText/prefixIcon/suffix/suffixIcon/panelTopContent/panelBottomContent 支持文字或模板；
        valueDisplay 支持 value/displayValue/selectedOptions/onClose(index)，编辑期间让出输入区；collapsedItems 替换整个标签区域，
        提供原始选项 value、collapsedSelectedItems、count 与 onClose({{ '{' }}index,e{{ '}' }})，index 相对于折叠列表。
        原 tCascaderPanelTop/Bottom/ValueDisplay 投影继续可用，显式输入（包括空串）优先。</p>
      <p>inputProps/tagInputProps/tagProps/popupProps 复用 SelectInput 白名单；selectInputProps 仅展示及嵌套配置，组件持有选择、搜索、面板和显隐。
        同名嵌套配置顶层对象覆盖；size/status 以 selectInputProps 为先，label/tips/suffix 顶层优先，布尔状态取并集。
        checkProps 仅支持 disabled/readonly/name/title/onChange，checked/value/indeterminate 由 Cascader 管理；onChange 接收 CheckboxChangeEvent。
        不接收任意完整 Vue 配置或 Popper modifier。update() 刷新外部挂载目标和位置，destroyOnClose 控制面板模板销毁。</p>
      <h2 class="docs-section__title" id="cascader-api">API</h2>
      <div class="api-table__scroll">
        <api-table component="TCascader" />
      </div>

      <docs-page-nav current="/cascader" />
    </div>
  `,
})
export class CascaderDocs {
  protected readonly cascaderConfig: DemoConfigSchema = {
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
      { key: 'multiple', label: 'multiple', type: 'switch' },
      { key: 'checkStrictly', label: 'checkStrictly', type: 'switch' },
    ],
  };
}
