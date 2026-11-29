import { Component, signal, viewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TButton, TInput, TSelect, type InputOptions, type SelectChangeEvent, type SelectInputProps, type SelectKeys, type SelectMultipleValue, type SelectOption, type SelectOptionInput, type SelectPopupProps, type SelectSingleValue, type SelectInputTagInputProps, type SelectInputTagProps } from '@tdesign-ng/components';

@Component({
  selector: 'demo-select-completion',
  imports: [TButton, TInput, TSelect, ReactiveFormsModule],
  template: `
    <div class="select-controls">
      <t-button variant="outline" (click)="accept.set(!accept())">接受提案 {{ accept() }}</t-button>
      <t-button variant="outline" (click)="customDisplay.set(!customDisplay())">自定义回显 {{ customDisplay() }}</t-button>
      <t-button variant="outline" (click)="customCollapse.set(!customCollapse())">折叠模板 {{ customCollapse() }}</t-button>
      <t-button variant="outline" (click)="async.set(!async()); keyword.set('a')">异步过滤 {{ async() }}</t-button>
      <t-button variant="outline" (click)="popup.set({ attach: '#select-attach-target' })">挂到业务区域</t-button>
      <t-button variant="outline" (click)="popup.set({})">默认挂载</t-button>
    </div>
    <div id="select-attach-target" class="select-target">业务区域（关闭后保留内部草稿）</div>
    <ng-template #top><t-input class="select-panel-draft" placeholder="面板内草稿" /></ng-template>
    <ng-template #bottom><t-button class="select-panel-action" variant="text" (click)="actions.update(increment)">面板操作 {{ actions() }}</t-button></ng-template>
    <ng-template #display let-labels="displayValue" let-close="onClose">
      <span class="select-custom-display">已选 {{ labels.join(' / ') }}</span>
      <t-button class="select-display-remove" size="small" variant="text" (click)="$event.stopPropagation(); close(0)">移除首项</t-button>
    </ng-template>
    <ng-template #collapsed let-values="value" let-count="count" let-close="onClose">
      <span class="select-custom-collapse">共 {{ values.length }} 项，折叠 {{ count }} 项</span>
      <t-button class="select-collapse-remove" size="small" variant="text" (click)="$event.stopPropagation(); close({ index: 0, e: $event })">移除首个折叠项</t-button>
    </ng-template>
    @if (mounted()) {
      <t-select #select class="completion-select" [options]="options()" [keys]="keys()" [valueType]="objectValue() ? 'object' : 'value'"
        [multiple]="multiple()" [filterable]="filterable()" [creatable]="creatable()" clearable [value]="value()" [defaultValue]="defaults()"
        [inputValue]="keyword()" [defaultInputValue]="defaultKeyword()" [popupVisible]="visible()" [defaultPopupVisible]="defaultVisible()"
        [filter]="async() ? asyncFilter : customFilter()" [reserveKeyword]="reserve()" [max]="max()" [minCollapsedNum]="collapse()"
        [valueDisplay]="customDisplay() ? display : undefined" [collapsedItems]="customCollapse() ? collapsed : undefined"
        [panelTopContent]="top" [panelBottomContent]="bottom" [popupProps]="popup()" [inputProps]="inputOptions()" [selectInputProps]="presentation()"
        [tagInputProps]="tagInputOptions()" [tagProps]="tagOptions()" [disabled]="disabled()" [readonly]="readonly()" [loading]="loading()"
        [autoWidth]="autoWidth()" label="对象选项" tips="keys 映射字段，valueType=object 回传原始选项" placeholder="搜索或选择"
        (valueChange)="onValue($event)" (inputChange)="onInput($event.value)" (popupVisibleChange)="onVisible($event)"
        (change)="changes.update(increment); lastChange.set($event)" (search)="searches.update(increment)" (enter)="enters.update(increment)"
        (focus)="focuses.update(increment)" (blur)="blurs.update(increment)" (remove)="removes.update(increment)" (clear)="clears.update(increment)" (create)="creates.update(increment)" />
    }
    <t-button class="select-outside" variant="outline">组件外部</t-button>
    <p class="demo-hint">选择提案 {{ changes() }}；输入提案 {{ inputs() }}；失焦 {{ blurs() }}。</p>
    <p>表单延迟到离开整个控件区域再提交（updateOn: blur）</p>
    <t-select class="select-form" [formControl]="control" [options]="['Alpha', 'Beta']" [panelTopContent]="top" clearable />
    <t-button class="select-form-reset" variant="outline" (click)="control.reset()">重置表单</t-button>
  `,
  styles: [`
    .select-controls { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:12px; }
    .select-target { border:1px dashed var(--td-component-border); padding:8px; margin-bottom:12px; }
    .completion-select, .select-form { width:360px; max-width:100%; display:inline-block; vertical-align:middle; }
    .select-outside, .select-form-reset { margin-left:12px; }
  `],
})
export class DemoSelectCompletion {
  readonly select = viewChild<TSelect>('select');
  readonly mounted = signal(true);
  readonly options = signal<SelectOptionInput[]>([
    { group: '推荐', children: [{ id: 0, name: 'Alpha' }, { id: 1, name: 'Beta' }, { id: 2, name: 'Gamma', locked: true }] },
    { id: 3, name: 'Delta' },
  ]);
  readonly keys = signal<SelectKeys | undefined>({ value: 'id', label: 'name', disabled: 'locked' });
  readonly objectValue = signal(true);
  readonly multiple = signal(true);
  readonly filterable = signal(true);
  readonly creatable = signal(true);
  readonly value = signal<SelectSingleValue | SelectMultipleValue | undefined>([{ id: 0, name: 'Alpha' }, { id: 1, name: 'Beta' }, { id: 3, name: 'Delta' }]);
  readonly defaults = signal<SelectSingleValue | SelectMultipleValue | undefined>(undefined);
  readonly keyword = signal<string | undefined>('');
  readonly defaultKeyword = signal('');
  readonly visible = signal<boolean | undefined>(undefined);
  readonly defaultVisible = signal(false);
  readonly accept = signal(true);
  readonly async = signal(false);
  readonly customFilter = signal<((words: string, option: SelectOption) => boolean | Promise<boolean>) | undefined>(undefined);
  readonly asyncFilter = (words: string, option: SelectOption) => new Promise<boolean>(resolve => setTimeout(() => resolve(String(typeof option === 'object' ? option['name' as keyof typeof option] : option).toLowerCase().includes(words.toLowerCase())), 180));
  readonly popup = signal<SelectPopupProps>({});
  readonly inputOptions = signal<InputOptions>({ name: 'select-project' });
  readonly presentation = signal<SelectInputProps>({});
  readonly tagInputOptions = signal<SelectInputTagInputProps>({});
  readonly tagOptions = signal<SelectInputTagProps>({ theme: 'primary' });
  readonly customDisplay = signal(false);
  readonly customCollapse = signal(false);
  readonly collapse = signal(2);
  readonly reserve = signal(false);
  readonly autoWidth = signal(false);
  readonly disabled = signal(false);
  readonly readonly = signal(false);
  readonly loading = signal(false);
  readonly max = signal<number | undefined>(undefined);
  readonly actions = signal(0);
  readonly changes = signal(0);
  readonly inputs = signal(0);
  readonly searches = signal(0);
  readonly enters = signal(0);
  readonly focuses = signal(0);
  readonly blurs = signal(0);
  readonly removes = signal(0);
  readonly clears = signal(0);
  readonly creates = signal(0);
  readonly lastChange = signal<SelectChangeEvent | undefined>(undefined);
  readonly increment = (n: number) => n + 1;
  readonly control = new FormControl<SelectSingleValue | SelectMultipleValue>('Alpha', { updateOn: 'blur' });
  onValue(value: SelectSingleValue | SelectMultipleValue): void { if (this.accept()) this.value.set(value); }
  onInput(value: string): void { this.inputs.update(this.increment); if (this.accept()) this.keyword.set(value); }
  onVisible(value: boolean): void { if (this.accept()) this.visible.set(value); }
}
