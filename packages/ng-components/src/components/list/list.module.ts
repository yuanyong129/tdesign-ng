import { NgModule } from '@angular/core';
import { TList } from './list.component';
import { TListItem } from './list-item.component';
import { TListItemMeta } from './list-item-meta.component';
import { TListItemTemplate } from './list-item-template.directive';

@NgModule({
  imports: [TList, TListItem, TListItemMeta, TListItemTemplate],
  exports: [TList, TListItem, TListItemMeta, TListItemTemplate],
})
export class TListModule {}
