import { Component, signal, viewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TButton, TCascader, TForm, TInput, type CascaderChangeEvent, type CascaderCheckProps, type CascaderColumnFilter, type CascaderKeys, type CascaderNode, type CascaderOption, type CascaderPopupProps, type CascaderSelectInputProps, type CascaderValue, type CascaderValueMode, type InputOptions, type SelectInputTagInputProps, type SelectInputTagProps } from '@tdesign-ng/components';

@Component({
  selector: 'demo-cascader-completion', imports: [TCascader, TButton, TInput, TForm, ReactiveFormsModule],
  template: `
    <div class="cascader-controls">
      <t-button variant="outline" (click)="accept.set(!accept())">接受提案 {{ accept() }}</t-button>
      <t-button variant="outline" (click)="multiple.set(!multiple()); value.set(multiple() ? [] : undefined)">多选 {{ multiple() }}</t-button>
      <t-button variant="outline" (click)="full.set(!full())">完整路径 {{ full() }}</t-button>
      <t-button variant="outline" (click)="hover.set(!hover())">悬停展开 {{ hover() }}</t-button>
      <t-button variant="outline" (click)="customDisplay.set(!customDisplay())">自定义回显 {{ customDisplay() }}</t-button>
      <t-button variant="outline" (click)="customCollapse.set(!customCollapse())">自定义折叠 {{ customCollapse() }}</t-button>
      <t-button variant="outline" (click)="popup.set({attach:'#cascader-attach-target'})">挂载业务区</t-button>
      <t-button variant="outline" (click)="popup.set({})">默认挂载</t-button>
    </div>
    <div id="cascader-attach-target" class="cascader-target">独立业务挂载区域</div>
    <ng-template #top><t-input class="cascader-panel-draft" placeholder="面板内草稿" /></ng-template>
    <ng-template #bottom><t-button class="cascader-panel-action" variant="text" (click)="actions.update(increment)">面板操作 {{ actions() }}</t-button></ng-template>
    <ng-template #header let-index="panelIndex" let-filter="onFilter">
      <span class="cascader-header">第 {{ index + 1 }} 级</span>
      <t-input class="cascader-column-filter" size="small" placeholder="当前列过滤" (valueChange)="filter($event)" />
    </ng-template>
    <ng-template #footer let-options="options" let-filtered="filteredOptions" let-filter="onFilter">
      <t-button class="cascader-column-clear" size="small" variant="text" (click)="filter('')">{{ filtered.length }} / {{ options.length }}，恢复</t-button>
    </ng-template>
    <ng-template #option let-item="item" let-node="node" let-change="onChange" let-expand="onExpand">
      <span class="cascader-custom-option">{{ node.label }}</span>
      <t-button class="cascader-custom-pick" size="small" variant="text" (click)="change()">选择</t-button>
      <t-button class="cascader-custom-expand" size="small" variant="text" (click)="expand()">展开</t-button>
    </ng-template>
    <ng-template #display let-options="selectedOptions" let-close="onClose">
      <span class="cascader-custom-display">已选 {{ options.length }} 项</span>
      <t-button class="cascader-display-remove" size="small" variant="text" (click)="$event.stopPropagation(); close(0)">移除首项</t-button>
    </ng-template>
    <ng-template #collapsed let-value="value" let-count="count" let-close="onClose">
      <span class="cascader-custom-collapse">共 {{ value.length }} 项，折叠 {{ count }}</span>
      <t-button class="cascader-collapse-remove" size="small" variant="text" (click)="$event.stopPropagation(); close({index:0,e:$event})">移除首个折叠项</t-button>
    </ng-template>
    <t-form [readonly]="formReadonly()">
      @if (mounted()) {
        <t-cascader #cascader class="completion-cascader" [options]="options()" [keys]="keys()" [value]="value()" [defaultValue]="defaults()"
          [multiple]="multiple()" [checkStrictly]="strict()" [valueMode]="mode()" [valueType]="full() ? 'full' : 'single'" [trigger]="hover() ? 'hover' : 'click'"
          [popupVisible]="visible()" (popupVisibleChange)="onVisible($event)" (popupVisibleChangeContext)="contexts.update(increment)"
          [filterable]="filterable()" [filter]="filter()" [reserveKeyword]="reserve()" [max]="max()" clearable
          [lazy]="lazy()" [load]="loader()" [loading]="loading()" [disabled]="disabled()" [readonly]="readonly()" [autofocus]="autofocus()"
          [inputProps]="inputOptions()" [tagInputProps]="tagInputOptions()" [tagProps]="tagOptions()" [selectInputProps]="presentation()" [checkProps]="checks()" [popupProps]="popup()"
          [minCollapsedNum]="collapse()" [collapsedItems]="customCollapse() ? collapsed : undefined" [valueDisplay]="customDisplay() ? display : undefined"
          [panelTopContent]="top" [panelBottomContent]="bottom" [columnHeader]="columns() ? header : undefined" [columnFooter]="columns() ? footer : undefined" [option]="customOption() ? option : undefined"
          label="地区" tips="键盘左右切层，上下定位，Enter 选择" [status]="status()" [borderless]="borderless()" [showAllLevels]="allLevels()"
          [prefixIcon]="prefix()" [suffix]="suffix()" [suffixIcon]="suffixIcon()" (valueChange)="onValue($event)"
          (change)="changes.update(increment); last.set($event)" (remove)="removes.update(increment)" (focus)="focuses.update(increment)" (blur)="blurs.update(increment)" />
      }
    </t-form>
    <t-button class="cascader-outside" variant="outline">控件外部</t-button>
    <p class="demo-hint">选择提案 {{ changes() }}，显隐提案 {{ contexts() }}，失焦 {{ blurs() }}。</p>
    <p>表单 updateOn: blur：离开输入与自身面板后提交</p>
    <t-cascader class="cascader-form" [options]="formOptions" [formControl]="control" [panelTopContent]="top" clearable />
    <t-button class="cascader-form-reset" variant="outline" (click)="control.reset()">重置</t-button>
  `,
  styles: [`.cascader-controls{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}.cascader-target{padding:8px;border:1px dashed var(--td-component-border);margin-bottom:12px}.completion-cascader,.cascader-form{width:380px;max-width:100%}.cascader-form{display:inline-block;vertical-align:middle}.cascader-form-reset{margin-left:12px}`],
})
export class DemoCascaderCompletion {
  readonly cascader = viewChild<TCascader>('cascader');
  readonly mounted = signal(true);
  readonly options = signal<CascaderOption[]>([
    {value:'a',label:'华南',children:[{value:'a1',label:'深圳'},{value:'a2',label:'广州'},{value:'a3',label:'禁用城市',disabled:true}]},
    {value:'b',label:'华东',children:[{value:'b1',label:'杭州'},{value:'b2',label:'宁波'}]},
  ]);
  readonly formOptions: CascaderOption[] = [{value:'root',label:'地区',children:[{value:'first',label:'甲'},{value:'second',label:'乙'}]}];
  readonly value = signal<CascaderValue | undefined>(['a1','a2','b1']);
  readonly defaults = signal<CascaderValue | undefined>(undefined);
  readonly keys = signal<CascaderKeys>({});
  readonly visible = signal<boolean | undefined>(undefined);
  readonly multiple = signal(true);
  readonly strict = signal(false);
  readonly mode = signal<CascaderValueMode>('onlyLeaf');
  readonly full = signal(false);
  readonly hover = signal(false);
  readonly filterable = signal(true);
  readonly filter = signal<((words:string,node:CascaderNode)=>boolean | Promise<boolean>) | undefined>(undefined);
  readonly reserve = signal(true);
  readonly max = signal(0);
  readonly lazy = signal(true);
  readonly loader = signal<((node:CascaderNode)=>Promise<CascaderOption[]>) | undefined>(undefined);
  readonly loading = signal(false);
  readonly disabled = signal(false);
  readonly readonly = signal(false);
  readonly formReadonly = signal(false);
  readonly autofocus = signal(false);
  readonly borderless = signal(false);
  readonly status = signal<'default'|'success'|'warning'|'error'>('default');
  readonly allLevels = signal(true);
  readonly prefix = signal<string | undefined>(undefined);
  readonly suffix = signal<string | undefined>(undefined);
  readonly suffixIcon = signal<string | undefined>(undefined);
  readonly inputOptions = signal<InputOptions>({name:'region'});
  readonly tagInputOptions = signal<SelectInputTagInputProps>({});
  readonly tagOptions = signal<SelectInputTagProps>({theme:'primary'});
  readonly presentation = signal<CascaderSelectInputProps>({});
  readonly checks = signal<CascaderCheckProps>({});
  readonly popup = signal<CascaderPopupProps>({});
  readonly collapse = signal(2);
  readonly customCollapse = signal(false);
  readonly customDisplay = signal(false);
  readonly customOption = signal(false);
  readonly columns = signal(true);
  readonly accept = signal(true);
  readonly actions = signal(0);
  readonly changes = signal(0);
  readonly contexts = signal(0);
  readonly removes = signal(0);
  readonly focuses = signal(0);
  readonly blurs = signal(0);
  readonly last = signal<CascaderChangeEvent | undefined>(undefined);
  readonly control = new FormControl<CascaderValue | undefined>('first', {updateOn:'blur'});
  readonly increment = (n:number) => n+1;
  onValue(value:CascaderValue | undefined): void { if(this.accept())this.value.set(value); }
  onVisible(visible:boolean): void { if(this.accept())this.visible.set(visible); }
}
