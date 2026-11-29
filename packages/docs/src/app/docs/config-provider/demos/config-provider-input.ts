// @docs-demo-full-source
import { Component, computed, viewChild, TemplateRef } from '@angular/core';
import {
  TInput,
  TConfigProvider,
  type TGlobalConfig,
} from '@tdesign-ng/components';

@Component({
  selector: 'demo-config-provider-input',
  imports: [TConfigProvider, TInput],
  template: `
    <ng-template #locked>
      <svg class="t-icon" viewBox="0 0 24 24" width="1em" height="1em">
        <rect
          x="5"
          y="10"
          width="14"
          height="11"
          rx="2"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        />
        <path
          d="M8 10V7a4 4 0 0 1 8 0v3"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        />
      </svg>
    </ng-template>
    <ng-template #unlocked>
      <svg class="t-icon" viewBox="0 0 24 24" width="1em" height="1em">
        <rect
          x="5"
          y="10"
          width="14"
          height="11"
          rx="2"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        />
        <path
          d="M8 10V7a4 4 0 0 1 8 0"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        />
      </svg>
    </ng-template>
    <t-config-provider [globalConfig]="config()">
      <div style="width: 320px; max-width: 100%">
        <t-input type="password" defaultValue="520 TDesign" />
      </div>
    </t-config-provider>
  `,
})
export class DemoConfigProviderInput {
  private readonly locked = viewChild<TemplateRef<unknown>>('locked');
  private readonly unlocked = viewChild<TemplateRef<unknown>>('unlocked');
  protected readonly config = computed<TGlobalConfig>(() => ({
    icon: { BrowseOffIcon: this.locked(), BrowseIcon: this.unlocked() },
  }));
}
