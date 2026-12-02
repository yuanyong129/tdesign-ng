import { Component, signal } from '@angular/core';
import { TMenuModule } from '@tdesign-ng/components';
import type { MenuValue } from '@tdesign-ng/components';

/**
 * 路由跳转：`to` 支持字符串路径与路由对象，`routerLink` 让菜单项同时渲染成真实链接
 * （右键新窗口打开也能用），`replace` 控制是否替换历史记录。
 */
@Component({
  selector: 'demo-menu-router',
  imports: [TMenuModule],
  template: `
    <t-menu [(value)]="selected">
      <t-menu-item value="button" routerLink to="/button">跳转到 Button（routerLink）</t-menu-item>
      <t-menu-item value="input" [to]="{ path: '/input' }">跳转到 Input（路由对象）</t-menu-item>
      <t-menu-item value="replace" to="/date-picker" replace>替换历史后到 DatePicker</t-menu-item>
      <t-menu-item value="external" href="https://tdesign.tencent.com/vue-next/" target="_blank">
        官方文档（外链）
      </t-menu-item>
    </t-menu>
    <p>
      前两项在当前页内跳转并保留浏览器历史；第三项用 <code>replace</code> 替换当前记录；最后一项是普通
      <code>href</code> 外链，不经过 Router。
    </p>
  `,
})
export class DemoMenuRouter {
  readonly selected = signal<MenuValue | undefined>('button');
}
