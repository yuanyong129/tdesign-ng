import { NgModule } from '@angular/core';
import { TTree } from './tree.component';
import {
  TTreeEmptyTemplate,
  TTreeIconTemplate,
  TTreeOperationsTemplate,
  TTreeLabelTemplate,
} from './tree-content.directives';

@NgModule({
  imports: [TTree, TTreeLabelTemplate, TTreeIconTemplate, TTreeEmptyTemplate, TTreeOperationsTemplate],
  exports: [TTree, TTreeLabelTemplate, TTreeIconTemplate, TTreeEmptyTemplate, TTreeOperationsTemplate],
})
export class TTreeModule {}
