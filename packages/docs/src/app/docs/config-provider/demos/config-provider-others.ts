// @docs-demo-full-source
import { Component, computed, viewChild, TemplateRef } from '@angular/core';
import {
  TSelect,
  TCascader,
  TTreeSelect,
  TTree,
  TTransfer,
  TTimePicker,
  TImage,
  TTag,
  TSteps,
  TStepItem,
  TForm,
  TFormItem,
  TInput,
  TSpace,
  TConfigProvider,
  enUS,
  mergeGlobalConfig,
} from '@tdesign-ng/components';

@Component({
  selector: 'demo-config-provider-others',
  imports: [
    TConfigProvider,
    TSelect,
    TCascader,
    TTreeSelect,
    TTree,
    TTransfer,
    TTimePicker,
    TImage,
    TTag,
    TSteps,
    TStepItem,
    TForm,
    TFormItem,
    TInput,
    TSpace,
  ],
  template: `
    <ng-template #close>
      <svg class="t-icon" viewBox="0 0 24 24" width="1em" height="1em">
        <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="2" />
      </svg>
    </ng-template>
    <ng-template #error>
      <svg class="t-icon" viewBox="0 0 24 24" width="1em" height="1em">
        <circle cx="12" cy="12" r="10" fill="currentColor" />
        <path d="M12 6v8m0 2v2" stroke="white" stroke-width="2" />
      </svg>
    </ng-template>
    <ng-template #folder>
      <svg class="t-icon" viewBox="0 0 24 24" width="1em" height="1em">
        <path
          d="m9 5 7 7-7 7"
          stroke="currentColor"
          fill="none"
          stroke-width="2"
        />
      </svg>
    </ng-template>
    <t-config-provider [globalConfig]="config()">
      <t-space direction="vertical" size="24px" style="width: 100%">
        <t-form>
          <t-form-item
            label="Account"
            name="account"
            [rules]="{ required: true }"
          >
            <t-input placeholder="There is no required mark" />
          </t-form-item>
        </t-form>
        <t-transfer [data]="transferData" [search]="true" />
        <t-select
          [options]="options"
          clearable
          placeholder="Select with options"
        />
        <t-select [options]="[]" />
        <t-select loading />
        <t-cascader [options]="[]" />
        <t-tree-select [data]="[]" />
        <t-tree-select [data]="[]" loading />
        <t-time-picker />
        <t-space>
          <t-tag theme="primary" closable>Feature Tag</t-tag>
          <t-tag theme="success" closable>Feature Tag</t-tag>
        </t-space>
        <t-tree [data]="[]" />
        <t-tree [data]="treeData" />
        <t-steps [current]="2" layout="vertical">
          <t-step-item title="First Step" content="Click the blue button" />
          <t-step-item title="Second Step" content="Fill your information" />
          <t-step-item
            title="Error Step"
            status="error"
            content="Something wrong"
          />
        </t-steps>
        <t-image
          src="https://tdesign.gtimg.com/demo/demo-image-1.png"
          style="width: 300px; height: 180px"
        />
      </t-space>
    </t-config-provider>
  `,
})
export class DemoConfigProviderOthers {
  private readonly close = viewChild<TemplateRef<unknown>>('close');
  private readonly error = viewChild<TemplateRef<unknown>>('error');
  private readonly folder = viewChild<TemplateRef<unknown>>('folder');
  protected readonly treeData = [
    {
      value: '1',
      label: 'Parent',
      children: [{ value: '1-1', label: 'Child' }],
    },
  ];
  protected readonly config = computed(() =>
    mergeGlobalConfig(enUS, {
      form: { requiredMark: false },
      tree: { empty: 'Tree Empty Data', folderIcon: this.folder() },
      transfer: { placeholder: 'type keyword to search' },
      select: { clearIcon: this.close() },
      tag: { closeIcon: this.close() },
      steps: { errorIcon: this.error() },
      image: {
        replaceImageSrc: () =>
          'https://tdesign.gtimg.com/demo/demo-image-1.png',
      },
    }),
  );
  protected readonly options = [
    { label: 'Apple', value: 'apple' },
    { label: 'Orange', value: 'orange' },
  ];
  protected readonly transferData = Array.from({ length: 20 }, (_, i) => ({
    value: String(i),
    label: 'content ' + (i + 1),
    disabled: i % 4 === 0,
  }));
}
