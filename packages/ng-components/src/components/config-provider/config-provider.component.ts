import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  effect,
  inject,
  input,
} from '@angular/core';
import { TConfigService } from './config-provider.service';
import type { TGlobalConfig } from './config-provider.types';

/** 全局特性配置。为当前子树提供配置，嵌套 Provider 继承父级并按字段覆盖。 */
@Component({
  selector: 't-config-provider',
  standalone: true,
  providers: [TConfigService],
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class TConfigProvider {
  /** 全局配置。 @zh 全局配置 @en globalConfig */
  globalConfig = input<TGlobalConfig | undefined>(undefined);

  private readonly configService = inject(TConfigService);

  constructor() {
    effect(() => {
      this.configService.setConfig(this.globalConfig());
    });
  }
}
