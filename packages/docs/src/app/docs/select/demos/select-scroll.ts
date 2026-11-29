import { Component, TemplateRef, computed, signal, viewChild } from '@angular/core';
import { TButton, TSelect, type SelectOptionInput, type SelectScroll, type SelectSingleValue, type SelectMultipleValue } from '@tdesign-ng/components';

@Component({
  selector: 'demo-select-scroll',
  imports: [TButton, TSelect],
  template: `
    <div class="scroll-controls">
      <t-button variant="outline" (click)="mode.set('virtual'); measured.set(false)">固定行高</t-button>
      <t-button variant="outline" (click)="mode.set('virtual'); measured.set(true)">实测行高</t-button>
      <t-button variant="outline" (click)="mode.set('lazy')">懒渲染</t-button>
      <t-button variant="outline" (click)="value.set(4999)">选中最后一项</t-button>
    </div>
    <ng-template #tall><div style="padding:12px 0">较高选项<br />第二行<br />第三行</div></ng-template>
    <t-select #select class="scroll-select" [options]="list()"
      [scroll]="config()" [value]="value()" (valueChange)="value.set($event)" filterable clearable placeholder="5000 条选项，Home / End 快速定位" />
    <p class="demo-hint">{{ mode() }} / {{ measured() ? '实测行高' : '固定行高' }}；仅挂载窗口内选项，懒渲染在接近底部时追加。</p>
  `,
  styles: [`.scroll-controls{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}.scroll-select{width:400px;max-width:100%}`],
})
export class DemoSelectScroll {
  readonly select = viewChild<TSelect>('select');
  readonly options: SelectOptionInput[] = Array.from({ length: 5000 }, (_, value) => ({ value, label: `选项 ${value}`, disabled: value === 1 }));
  readonly mode = signal<'virtual' | 'lazy'>('virtual');
  readonly measured = signal(false);
  readonly value = signal<SelectSingleValue | SelectMultipleValue>(null);
  private readonly tall = viewChild<TemplateRef<unknown>>('tall');
  readonly list = computed<SelectOptionInput[]>(() => this.measured() ? [{ value: -1, label: '较高选项', content: this.tall() }, ...this.options] : this.options);
  readonly config = computed<SelectScroll>(() => ({ type: this.mode(), rowHeight: 32, bufferSize: 6, threshold: 100, isFixedRowHeight: !this.measured() }));
}
