import { Component, signal } from '@angular/core';
import { TButtonModule, TMenuModule } from '@tdesign-ng/components';
import { TIcon } from '@tdesign-ng/icons';

/**
 * 对齐官方「侧边导航（深色 + 折叠）」形态：theme="dark"、collapsed 后只显示图标，
 * 底部通过 operations 插槽放折叠/展开按钮；子项图标用 TDesign 图标。
 */
@Component({
  selector: 'demo-menu-collapsed-dark',
  imports: [TMenuModule, TButtonModule, TIcon],
  template: `
    <ng-template #iconDashboard><t-icon name="home" /></ng-template>
    <ng-template #iconResources><t-icon name="folder" /></ng-template>
    <ng-template #iconRoot><t-icon name="file" /></ng-template>
    <ng-template #iconPlatform><t-icon name="setting" /></ng-template>
    <ng-template #iconMonitor><t-icon name="search" /></ng-template>
    <ng-template #iconMail><t-icon name="mail" /></ng-template>
    <ng-template #iconUser><t-icon name="user" /></ng-template>
    <ng-template #iconPlay><t-icon name="play" /></ng-template>
    <ng-template #iconEdit><t-icon name="edit" /></ng-template>
    <ng-template #operations>
      <t-button
        variant="outline"
        shape="square"
        [ariaLabel]="collapsed() ? '展开菜单' : '收起菜单'"
        (click)="collapsed.set(!collapsed())"
      >
        <t-icon [name]="collapsed() ? 'chevron-right' : 'chevron-left'" />
      </t-button>
    </ng-template>

    <t-menu
      theme="dark"
      [collapsed]="collapsed()"
      [operations]="operations"
      (collapsedChange)="collapsed.set($event)"
      defaultValue="platform"
      collapsedWidth="64px"
    >
      <t-menu-item value="dashboard" [icon]="iconDashboard">仪表盘</t-menu-item>
      <t-menu-item value="resources" [icon]="iconResources">资源列表</t-menu-item>
      <t-menu-item value="root" [icon]="iconRoot">根目录</t-menu-item>
      <t-menu-item value="platform" [icon]="iconPlatform">调度平台</t-menu-item>
      <t-menu-item value="monitor" [icon]="iconMonitor">精准监控</t-menu-item>
      <t-menu-item value="mail" [icon]="iconMail">消息区</t-menu-item>
      <t-menu-item value="user" [icon]="iconUser">个人中心</t-menu-item>
      <t-menu-item value="play" [icon]="iconPlay">视频区</t-menu-item>
      <t-menu-item value="edit" [icon]="iconEdit">资源编辑</t-menu-item>
    </t-menu>

    <p class="demo-hint">
      theme="dark" + collapsed：折叠成 64px 的图标列，选中项高亮；operations 插槽放在菜单底部作为收起/展开按钮，点击切换 collapsed。
      当前：{{ collapsed() ? '已折叠（只显示图标）' : '已展开' }}
    </p>
  `,
})
export class DemoMenuCollapsedDark {
  protected readonly collapsed = signal(true);
}
