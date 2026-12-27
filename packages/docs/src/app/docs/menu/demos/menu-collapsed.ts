import { Component, signal } from '@angular/core';
import { TButtonModule, TMenuModule, TSpaceModule } from '@tdesign-ng/components';
import { TIcon } from '@tdesign-ng/icons';

@Component({
  selector: 'demo-menu-collapsed',
  imports: [TMenuModule, TButtonModule, TSpaceModule, TIcon],
  template: `
    <ng-template #iconHome><t-icon name="home" /></ng-template>
    <ng-template #iconFolder><t-icon name="folder" /></ng-template>
    <ng-template #iconSetting><t-icon name="setting" /></ng-template>

    <t-space direction="vertical" [size]="16">
      <t-button variant="outline" (click)="menu.toggleCollapsed()">
        {{ collapsed() ? '展开菜单' : '收起菜单' }}
      </t-button>

      <t-menu
        #menu
        [collapsed]="collapsed()"
        (collapsedChange)="collapsed.set($event)"
        defaultValue="dashboard"
        collapsedWidth="64px"
      >
        <t-menu-item value="dashboard" [icon]="iconHome">仪表盘</t-menu-item>
        <t-submenu value="resources" title="资源管理" [icon]="iconFolder">
          <t-menu-item value="resource-list">资源列表</t-menu-item>
          <t-menu-item value="resource-detail">资源详情</t-menu-item>
          <t-submenu value="resource-archive" title="归档资源">
            <t-menu-item value="resource-archive-2023">2023 年</t-menu-item>
            <t-menu-item value="resource-archive-2024">2024 年</t-menu-item>
          </t-submenu>
        </t-submenu>
        <t-menu-item value="settings" [icon]="iconSetting">系统设置</t-menu-item>
      </t-menu>
    </t-space>
  `,
})
export class DemoMenuCollapsed {
  protected readonly collapsed = signal(false);
}
