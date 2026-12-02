import { Component } from '@angular/core';
import { TBreadcrumbModule } from '@tdesign-ng/components';

/**
 * 路由跳转：`to` 支持字符串路径与路由对象，配合 `replace` 控制是否替换历史记录。
 * 有 `to` 的项会渲染成真实链接，悬停地址栏、右键新窗口打开都能用，点击交给 Angular Router。
 */
@Component({
  selector: 'demo-breadcrumb-router',
  imports: [TBreadcrumbModule],
  template: `
    <t-breadcrumb>
      <t-breadcrumb-item to="/">首页</t-breadcrumb-item>
      <t-breadcrumb-item [to]="{ path: '/menu' }">导航菜单</t-breadcrumb-item>
      <t-breadcrumb-item to="/breadcrumb" replace>面包屑（replace）</t-breadcrumb-item>
      <t-breadcrumb-item>当前页</t-breadcrumb-item>
    </t-breadcrumb>
    <p>
      前两项用普通 push 跳转，第三项用 <code>replace</code> 替换当前历史记录；最后一项没有
      <code>to</code>，只是文本并带 <code>aria-current="page"</code>。
    </p>
  `,
})
export class DemoBreadcrumbRouter {}
