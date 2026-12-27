import { Component } from '@angular/core';
import { ApiTable } from '../../api/api-table.component';
import { DemoBlock } from '../demo-block';
import type { DemoConfigSchema } from '../demo-config';
import { PageNav } from '../page-nav';
import { DemoTableActiveRow } from './demos/table-active-row';
import { DemoTableConfig } from './demos/table-config';
import { DemoTableAffix } from './demos/table-affix';
import { DemoTableBasic } from './demos/table-basic';
import { DemoTableCell } from './demos/table-cell';
import { DemoTableExpand } from './demos/table-expand';
import { DemoTableExpandClick } from './demos/table-expand-click';
import { DemoTableTree } from './demos/table-tree';
import { DemoTableTreeSelect } from './demos/table-tree-select';
import { DemoTableCustomRow } from './demos/table-custom-row';
import { DemoTableDisplayColumns } from './demos/table-display-columns';
import { DemoTableColumnController } from './demos/table-column-controller';
import { DemoTableDragSort } from './demos/table-drag-sort';
import { DemoTableEditable } from './demos/table-editable';
import { DemoTableFilter } from './demos/table-filter';
import { DemoTableFilterRow } from './demos/table-filter-row';
import { DemoTableAsyncLoading } from './demos/table-async-loading';
import { DemoTableAttach } from './demos/table-attach';
import { DemoTableLazyLoad } from './demos/table-lazy-load';
import { DemoTableFooter } from './demos/table-footer';
import { DemoTableFullRow } from './demos/table-full-row';
import { DemoTableFixed } from './demos/table-fixed';
import { DemoTableGroupHeader } from './demos/table-group-header';
import { DemoTableMerge } from './demos/table-merge';
import { DemoTablePagination } from './demos/table-pagination';
import { DemoTableVirtual } from './demos/table-virtual';
import { DemoTableResizable } from './demos/table-resizable';
import { DemoTableSelect } from './demos/table-select';
import { DemoTableSelectClick } from './demos/table-select-click';
import { DemoTableSize } from './demos/table-size';
import { DemoTableSort } from './demos/table-sort';
import { DemoTableState } from './demos/table-state';
import { DemoTableStyle } from './demos/table-style';

@Component({
  selector: 'table-docs',
  imports: [
    ApiTable,
    DemoBlock,
    PageNav,
    DemoTableConfig,
    DemoTableBasic,
    DemoTableStyle,
    DemoTableSize,
    DemoTableState,
    DemoTableSort,
    DemoTableCell,
    DemoTableSelect,
    DemoTableSelectClick,
    DemoTableExpand,
    DemoTableExpandClick,
    DemoTableTree,
    DemoTableTreeSelect,
    DemoTableFilter,
    DemoTableFilterRow,
    DemoTableAsyncLoading,
    DemoTableAttach,
    DemoTableLazyLoad,
    DemoTableFixed,
    DemoTablePagination,
    DemoTableGroupHeader,
    DemoTableMerge,
    DemoTableVirtual,
    DemoTableResizable,
    DemoTableActiveRow,
    DemoTableAffix,
    DemoTableCustomRow,
    DemoTableFooter,
    DemoTableFullRow,
    DemoTableDisplayColumns,
    DemoTableColumnController,
    DemoTableDragSort,
    DemoTableEditable,
  ],
  template: `
    <div class="docs-page">
      <h1 class="docs-page__title">表格 Table</h1>
      <p class="docs-page__lead">
        表格用于展示结构化数据。当前版本支持列配置、模板式单元格、排序、表头筛选、固定列、行选择、展开行、分页联动、多级表头、
        合并单元格、虚拟滚动、列宽拖拽、边框、斑马纹、悬停高亮、尺寸、对齐、省略、加载与空态、筛选结果行与表尾异步加载；
        筛选弹层可用 attach 指定挂载容器，自定义筛选 / 排序图标（filterIcon / sortIcon）、排序提示（hideSortTips）与排序列底色
        （showSortColumnBgColor）按需开启；lazyLoad 可把整张表的首次渲染推迟到进入可视区域时，tree 则把带 children 的数据渲染成可折叠树并支持父子联动选择；
        传入 columnController 后表头区域会出现「列配置」按钮，在弹层里勾选显示列并确认后生效；
        dragSort 支持行 / 列拖拽排序（原生 HTML5 拖拽），列为 edit 配置 component 后可按单元格编辑并校验。
      </p>

      <docs-demo id="table-config" [config]="tableConfig">
        <demo-table-config />
      </docs-demo>

      <docs-demo id="table-basic" title="基础用法" description="columns 声明列，data 提供行数据。">
        <demo-table-basic />
      </docs-demo>

      <docs-demo id="table-style" title="边框与斑马纹" description="bordered / stripe / hover 的组合。">
        <demo-table-style />
      </docs-demo>

      <docs-demo id="table-size" title="尺寸与省略" description="size 三档，ellipsis 列超出省略。">
        <demo-table-size />
      </docs-demo>

      <docs-demo id="table-state" title="加载与空态" description="loading 显示遮罩，empty 自定义空态文案。">
        <demo-table-state />
      </docs-demo>

      <docs-demo id="table-sort" title="排序" description="列上声明 sorter 即可排序，点击表头在升序/降序/取消之间切换。">
        <demo-table-sort />
      </docs-demo>

      <docs-demo id="table-cell" title="自定义单元格" description="用 ng-template + tTableCell 渲染标签、按钮等任意内容。">
        <demo-table-cell />
      </docs-demo>

      <docs-demo
        id="table-filter"
        title="表头筛选"
        description="列上声明 filter 即可筛选：single 单选、multiple 多选、input 输入；showConfirmAndReset 时点确定才提交。"
      >
        <demo-table-filter />
      </docs-demo>

      <docs-demo
        id="table-attach"
        title="筛选弹层挂载"
        description="attach 把筛选弹层挂到指定容器（元素 / 选择器 / 函数），目标无效时回退到默认容器；与 TPopup 的 attach 同一套取值。"
      >
        <demo-table-attach />
      </docs-demo>

      <docs-demo
        id="table-filter-row"
        title="筛选结果行"
        description="筛选仍由表头弹层触发；有生效条件后表体第一行渲染筛选结果行（searchResultText 汇总 + 清空筛选按钮），清空时发出 trigger='clear' 的 filterChange。filterRow 可传字符串/模板替换默认内容，传 null 隐藏整行。"
      >
        <demo-table-filter-row />
      </docs-demo>

      <docs-demo
        id="table-lazy-load"
        title="整表懒加载"
        description="lazyLoad 首屏只渲染空容器，表格滚动进入可视区域后再渲染；与行级虚拟滚动职责不同。"
      >
        <demo-table-lazy-load />
      </docs-demo>

      <docs-demo
        id="table-fixed"
        title="固定列"
        description="列上声明 fixed: 'left' | 'right' 即可固定，固定列需要同时声明宽度；横向滚动时两侧出现阴影分界线。"
      >
        <demo-table-fixed />
      </docs-demo>

      <docs-demo
        id="table-select"
        title="行选择"
        description="列上声明 type: 'multiple' 渲染多选列（'single' 为单选），配合 selectedRowKeys 使用；表头复选框支持全选与半选。"
      >
        <demo-table-select />
      </docs-demo>

      <docs-demo
        id="table-select-click"
        title="点击行选中"
        description="打开 selectOnRowClick 后点击整行即可选中，再点已选行取消选中。"
      >
        <demo-table-select-click />
      </docs-demo>

      <docs-demo
        id="table-expand"
        title="展开行"
        description="用 ng-template tTableExpandedRow 提供展开内容，展开状态由 expandedRowKeys 控制。"
      >
        <demo-table-expand />
      </docs-demo>

      <docs-demo
        id="table-expand-click"
        title="点击行展开"
        description="打开 expandOnRowClick 后点击整行即可展开 / 收起，行首图标仍然可用。"
      >
        <demo-table-expand-click />
      </docs-demo>

      <docs-demo
        id="table-tree"
        title="树形数据展开 / 折叠"
        description="tree 传入后 data 按 childrenKey 扁平化：未展开的父节点不渲染子孙，缩进与加减方块图标落在 treeNodeColumnIndex 指定的列。"
      >
        <demo-table-tree />
      </docs-demo>

      <docs-demo
        id="table-tree-select"
        title="树形 + 行选择"
        description="父子关联（checkStrictly=false）：勾父级联子孙，子全选后父选中、部分选中为半选；checkStrictly=true 时互不影响。"
      >
        <demo-table-tree-select />
      </docs-demo>

      <docs-demo
        id="table-async-loading"
        title="异步加载更多"
        description="asyncLoading='load-more' 时表尾渲染可点击的加载更多，'loading' 显示加载中；点击发出 (asyncLoadingClick)，由调用方追加数据后把状态切回或设为 undefined 结束。"
      >
        <demo-table-async-loading />
      </docs-demo>

      <docs-demo
        id="table-pagination"
        title="分页联动"
        description="传入 pagination 后表格底部显示分页；数据超过一页时自动本地切页，disableDataPage 可改为服务端分页。"
      >
        <demo-table-pagination />
      </docs-demo>

      <docs-demo
        id="table-group-header"
        title="多级表头"
        description="列上声明 children 后成为分组列，表头按层级自动合并；排序、筛选写在最末级叶子列上。"
      >
        <demo-table-group-header />
      </docs-demo>

      <docs-demo
        id="table-merge"
        title="合并单元格"
        description="rowspanAndColspan 返回 { rowspan, colspan } 的单元格会与相邻单元格合并，被覆盖的格子自动跳过。"
      >
        <demo-table-merge />
      </docs-demo>

      <docs-demo
        id="table-virtual"
        title="虚拟滚动"
        description="scroll.type 为 virtual 且行数超过 threshold 时只渲染可视区域的行，适合上万行的大表格。"
      >
        <demo-table-virtual />
      </docs-demo>

      <docs-demo
        id="table-resizable"
        title="列宽拖拽"
        description="表格上声明 resizable 后，拖动表头右边缘即可调整列宽；列上可用 resizable 关闭、用 resize 限定最小/最大宽度。"
      >
        <demo-table-resizable />
      </docs-demo>

      <docs-demo
        id="table-active-row"
        title="高亮行"
        description="activeRowType 打开行高亮（single / multiple），activeRowKeys 受控高亮行；聚焦表格后支持上下键移动、空格切换、Shift + 空格连选、Esc 清空、Ctrl + A 全选。"
      >
        <demo-table-active-row />
      </docs-demo>

      <docs-demo
        id="table-footer"
        title="表尾"
        description="列的 foot 声明表尾单元格，footData 提供表尾行；footerSummary 渲染整行汇总，表格定高时表尾吸底。"
      >
        <demo-table-footer />
      </docs-demo>

      <docs-demo
        id="table-full-row"
        title="首尾整行与空单元格"
        description="firstFullRow / lastFullRow 在表体首尾插入通栏内容，cellEmptyContent 给空单元格补占位。"
      >
        <demo-table-full-row />
      </docs-demo>

      <docs-demo
        id="table-custom-row"
        title="自定义行样式"
        description="rowClassName 追加行类名，rowAttributes 注入属性与内联样式，都支持回调；topContent / bottomContent 在表格上下加说明。"
      >
        <demo-table-custom-row />
      </docs-demo>

      <docs-demo
        id="table-affix"
        title="吸顶表头与吸底表尾"
        description="headerAffixedTop / footerAffixedBottom / paginationAffixedBottom / horizontalScrollAffixedBottom 借 TAffix 把表头、表尾、分页器与横向滚动条吸附到视口边缘，都支持传入 AffixProps 对象。"
      >
        <demo-table-affix />
      </docs-demo>

      <docs-demo
        id="table-display-columns"
        title="显示列与展开内容"
        description="displayColumns 受控决定渲染哪些列，expandedRow 直接给出展开内容，reserveSelectedRowOnPaginate 控制翻页后是否保留其他页的选中项。"
      >
        <demo-table-display-columns />
      </docs-demo>

      <docs-demo
        id="table-column-controller"
        title="列控制器"
        description="传入 columnController 后按 placement 在表格顶部 / 底部渲染「列配置」按钮；弹层里勾选显示列触发 (columnChange)，点确认写入 displayColumns 并触发 (displayColumnsChange)，取消 / 关闭 / 遮罩 / Esc 丢弃草稿。"
      >
        <demo-table-column-controller />
      </docs-demo>

      <docs-demo
        id="table-drag-sort"
        title="行拖拽排序"
        description="dragSort=&quot;row&quot; 整行可拖（原生 HTML5 拖拽）：落位后发出 (dragSort) 的 newData，由调用方写回数据；beforeDragSort 返回 false 可取消本次拖拽。"
      >
        <demo-table-drag-sort />
      </docs-demo>

      <docs-demo
        id="table-editable"
        title="可编辑单元格"
        description="列上声明 edit.component（input / number / select / textarea 或自定义模板）：点击进入编辑，Enter / 失焦保存并校验，Esc 退出；validateTrigger 可选 exit（默认，退出时校验）/ change（输入即校验）/ blur（失焦时校验，官方 1.21.0 新增）；(rowEdit) 值变化、(rowValidate) 单元格校验、(validate) 累计错误表。"
      >
        <demo-table-editable />
      </docs-demo>

      <h2 class="docs-section__title" id="table-api">API</h2>
      <div class="api-table__scroll">
        <api-table component="TTable" />
      </div>

      <docs-page-nav current="/table" />
    </div>
  `,
})
export class TableDocs {
  protected readonly tableConfig: DemoConfigSchema = {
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
      { key: 'stripe', label: 'stripe', type: 'switch' },
      { key: 'bordered', label: 'bordered', type: 'switch' },
      { key: 'hover', label: 'hover', type: 'switch', value: true },
      { key: 'loading', label: 'loading', type: 'switch' },
      { key: 'selection', label: 'rowSelection', type: 'switch' },
    ],
  };
}
