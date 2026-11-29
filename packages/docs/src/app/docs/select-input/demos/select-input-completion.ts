import { Component, signal, viewChild } from '@angular/core';
import { TButton, TInput, TSelectInput, type SelectInputPopupProps, type SelectInputValue } from '@tdesign-ng/components';

@Component({
  selector: 'demo-select-input-completion',
  imports: [TButton, TInput, TSelectInput],
  template: `
    <div class="completion-controls">
      <t-button variant="outline" (click)="multiple.set(!multiple())">多选 {{ multiple() }}</t-button>
      <t-button variant="outline" (click)="autoWidth.set(!autoWidth())">自适应 {{ autoWidth() }}</t-button>
      <t-button variant="outline" (click)="accept.set(!accept())">接受提案 {{ accept() }}</t-button>
      <t-button variant="outline" (click)="attachTo('select-input-target-a')">挂载 A</t-button>
      <t-button variant="outline" (click)="attachTo('select-input-target-b')">挂载 B</t-button>
      <t-button variant="outline" (click)="popupOptions.set({})">默认挂载</t-button>
    </div>
    <div id="select-input-target-a" class="completion-target">业务区域 A</div>
    <div id="select-input-target-b" class="completion-target">业务区域 B</div>
    <ng-template #panel>
      <div class="completion-panel">
        <t-input class="panel-draft" placeholder="挂载迁移后保留草稿" />
        <t-button class="panel-first" variant="outline" (click)="count.set(count() + 1)">面板操作 {{ count() }}</t-button>
        <t-button class="panel-second" variant="text" (click)="visible.set(false)">关闭面板</t-button>
        <t-button variant="text" (click)="attachTo('select-input-target-b')">迁移 B</t-button>
      </div>
    </ng-template>
    <ng-template #display let-value="value" let-close="onClose">
      <span class="custom-display">自定义 {{ value.join(' / ') }}</span>
      <t-button class="display-remove" variant="text" size="small" (click)="$event.stopPropagation(); close(0)">移除首个</t-button>
    </ng-template>
    @if (mounted()) {
      <t-select-input #select class="completion-select" [multiple]="multiple()" [allowInput]="allowInput()" clearable
        [autoWidth]="autoWidth()" [value]="value()" [inputValue]="keyword()" [popupVisible]="visible()" [defaultPopupVisible]="defaultVisible()"
        [panel]="hasPanel() ? panel : undefined" [popupProps]="popupOptions()" [disabled]="disabled()" [readonly]="readonly()"
        [valueDisplay]="customDisplay() ? display : undefined" [minCollapsedNum]="collapse()" [tag]="tag()" [reserveKeyword]="reserve()"
        label="筛选" placeholder="输入关键字" [size]="size()" (inputChange)="onInput($event.value)" (valueChange)="onValue($event)"
        (popupVisibleChange)="onVisible($event)" (popupVisibleChangeContext)="contexts.update(increment)"
        (focus)="focuses.update(increment)" (blur)="blurs.update(increment)" (clear)="clears.update(increment)" (enter)="enters.update(increment)" />
    }
    <t-button class="completion-outside" variant="outline">组件外部</t-button>
    <p class="demo-hint">显隐上下文 {{ contexts() }}；focus {{ focuses() }}；blur {{ blurs() }}；输入提案 {{ inputs() }}。</p>
  `,
  styles: [`
    .completion-controls { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
    .completion-target { border: 1px dashed var(--td-component-border); padding: 8px; margin-bottom: 8px; }
    .completion-select { display: inline-block; min-width: 160px; }
    .completion-panel { display: flex; flex-wrap: wrap; gap: 8px; padding: 12px; max-width: 520px; }
    .completion-outside { display: inline-block; margin-left: 12px; }
  `],
})
export class DemoSelectInputCompletion {
  readonly select = viewChild<TSelectInput>('select');
  readonly mounted = signal(true);
  readonly multiple = signal(true);
  readonly allowInput = signal(true);
  readonly value = signal<SelectInputValue | undefined>(['第一项', '第二项', '第三项']);
  readonly keyword = signal<string | undefined>('');
  readonly visible = signal<boolean | undefined>(undefined);
  readonly defaultVisible = signal(false);
  readonly hasPanel = signal(true);
  readonly popupOptions = signal<SelectInputPopupProps>({});
  readonly autoWidth = signal(false);
  readonly disabled = signal(false);
  readonly readonly = signal(false);
  readonly customDisplay = signal(false);
  readonly collapse = signal(2);
  readonly tag = signal<string | undefined>(undefined);
  readonly reserve = signal(false);
  readonly size = signal<'small' | 'medium' | 'large'>('medium');
  readonly accept = signal(true);
  readonly count = signal(0);
  readonly contexts = signal(0);
  readonly focuses = signal(0);
  readonly blurs = signal(0);
  readonly clears = signal(0);
  readonly enters = signal(0);
  readonly inputs = signal(0);
  readonly increment = (n: number) => n + 1;
  onInput(value: string): void { this.inputs.update(this.increment); if (this.accept()) this.keyword.set(value); }
  onValue(value: SelectInputValue): void { if (this.accept()) this.value.set(value); }
  onVisible(value: boolean): void { if (this.accept()) this.visible.set(value); }
  attachTo(id: string): void { this.popupOptions.update(options => ({ ...options, attach: '#' + id })); }
}
