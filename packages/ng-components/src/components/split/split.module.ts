import { NgModule } from '@angular/core';
import { TSplit } from './split.component';
import { TSplitPanel } from './split-panel.component';

@NgModule({
  imports: [TSplit, TSplitPanel],
  exports: [TSplit, TSplitPanel],
})
export class TSplitModule {}
