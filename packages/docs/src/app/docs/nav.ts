/**
 * 文档站导航的单一数据源：侧边栏、上一页/下一页都从这里读，
 * 新增组件页时只要加一项，不会出现三处不同步。
 *
 * 中英两份名称都放在同一条记录里：
 * - `label` / `group` 是中文，`scripts/gen-progress-docs.mjs` 与 `scripts/wire-component.mjs`
 *   依赖它们的写法（`path` 后紧跟 `label`），改结构前先看这两个脚本；
 * - `labelEn` / `groupEn` 只用于外壳的英文模式，缺省回退到中文，保证
 *   `wire-component.mjs` 以后插入的新条目不会因为缺英文而不可用。
 *
 * 分组、命名与顺序严格对齐官方 Vue Next 站（2026-12 截图逐项核对，1.20.11）。
 */
import type { DocsLang } from './docs-locale';

export interface DocsNavItem {
  /** 路由路径，带前导斜杠。 */
  path: string;
  /** 侧边栏显示名（中文）。 */
  label: string;
  /** 分组标题（中文），同一分组的相邻项在侧边栏里归在一起。 */
  group: string;
  /** 英文显示名，可选；缺省回退 `label`。 */
  labelEn?: string;
  /** 英文分组标题，可选；缺省回退 `group`。 */
  groupEn?: string;
}

/** 分组中文名 → 英文名，新增分组时同步这里。 */
const GROUP_EN: Record<string, string> = {
  开始: 'Getting Started',
  全局配置: 'Global Config',
  高阶组件: 'Advanced',
  基础: 'Basic',
  布局: 'Layout',
  导航: 'Navigation',
  输入: 'Data Entry',
  数据展示: 'Data Display',
  消息提醒: 'Feedback',
  指南: 'Guides',
};

// 官方侧栏顺序：开始 → 全局配置 → 高阶组件 → 基础 → 布局 → 导航 → 输入 → 数据展示 → 消息提醒。
// 官方但本站暂未建页的分组/条目（最佳实践、MCP、自定义主题、深色模式、Icon、AI Chat、Update 徽标）
// 只记在 docs/archive/plans/docs-site-plan.md，不在侧栏放占位项。
export const DOCS_NAV: DocsNavItem[] = [
  { path: '/getting-started', label: '快速开始', group: '开始', labelEn: 'Getting Started' },
  { path: '/best-practices', label: '最佳实践', group: '开始', labelEn: 'Best Practices' },
  { path: '/changelog', label: '更新日志', group: '开始', labelEn: 'Changelog' },
  { path: '/overview', label: '组件概览', group: '开始', labelEn: 'Overview' },
  { path: '/config-provider', label: '全局特性配置', group: '全局配置', labelEn: 'ConfigProvider' },
  { path: '/theme', label: '自定义主题', group: '全局配置', labelEn: 'Custom Theme' },
  { path: '/dark-mode', label: '深色模式', group: '全局配置', labelEn: 'Dark Mode' },
  { path: '/button', label: 'Button 按钮', group: '基础', labelEn: 'Button' },
  { path: '/icon', label: 'Icon 图标', group: '基础', labelEn: 'Icon' },
  { path: '/link', label: 'Link 链接', group: '基础', labelEn: 'Link' },
  { path: '/typography', label: 'Typography 排版', group: '基础', labelEn: 'Typography' },
  { path: '/divider', label: 'Divider 分割线', group: '布局', labelEn: 'Divider' },
  { path: '/grid', label: 'Grid 栅格', group: '布局', labelEn: 'Grid' },
  { path: '/layout', label: 'Layout 布局', group: '布局', labelEn: 'Layout' },
  { path: '/space', label: 'Space 间距', group: '布局', labelEn: 'Space' },
  { path: '/scrollbar', label: 'Scrollbar 滚动条', group: '布局', labelEn: 'Scrollbar' },
  { path: '/split', label: 'Split 分割面板', group: '布局', labelEn: 'Split' },
  { path: '/affix', label: 'Affix 固钉', group: '导航', labelEn: 'Affix' },
  { path: '/anchor', label: 'Anchor 锚点', group: '导航', labelEn: 'Anchor' },
  { path: '/back-top', label: 'BackTop 回到顶部', group: '导航', labelEn: 'BackTop' },
  { path: '/breadcrumb', label: 'Breadcrumb 面包屑', group: '导航', labelEn: 'Breadcrumb' },
  { path: '/dropdown', label: 'Dropdown 下拉菜单', group: '导航', labelEn: 'Dropdown' },
  { path: '/menu', label: 'Menu 导航菜单', group: '导航', labelEn: 'Menu' },
  { path: '/pagination', label: 'Pagination 分页', group: '导航', labelEn: 'Pagination' },
  { path: '/steps', label: 'Steps 步骤条', group: '导航', labelEn: 'Steps' },
  { path: '/sticky-tool', label: 'StickyTool 侧边栏', group: '导航', labelEn: 'StickyTool' },
  { path: '/tabs', label: 'Tabs 选项卡', group: '导航', labelEn: 'Tabs' },
  { path: '/auto-complete', label: 'AutoComplete 自动填充', group: '输入', labelEn: 'AutoComplete' },
  { path: '/cascader', label: 'Cascader 级联组件', group: '输入', labelEn: 'Cascader' },
  { path: '/checkbox', label: 'Checkbox 多选框', group: '输入', labelEn: 'Checkbox' },
  { path: '/color-picker', label: 'ColorPicker 颜色选择器', group: '输入', labelEn: 'ColorPicker' },
  { path: '/date-picker', label: 'DatePicker 日期选择器', group: '输入', labelEn: 'DatePicker' },
  { path: '/form', label: 'Form 表单', group: '输入', labelEn: 'Form' },
  { path: '/input', label: 'Input 输入框', group: '输入', labelEn: 'Input' },
  { path: '/input-adornment', label: 'InputAdornment 输入装饰器', group: '输入', labelEn: 'InputAdornment' },
  { path: '/input-number', label: 'InputNumber 数字输入框', group: '输入', labelEn: 'InputNumber' },
  { path: '/tag-input', label: 'TagInput 标签输入框', group: '输入', labelEn: 'TagInput' },
  { path: '/radio', label: 'Radio 单选框', group: '输入', labelEn: 'Radio' },
  { path: '/range-input', label: 'RangeInput 范围输入框', group: '输入', labelEn: 'RangeInput' },
  { path: '/select', label: 'Select 选择器', group: '输入', labelEn: 'Select' },
  { path: '/select-input', label: 'SelectInput 筛选器输入框', group: '输入', labelEn: 'SelectInput' },
  { path: '/slider', label: 'Slider 滑块', group: '输入', labelEn: 'Slider' },
  { path: '/switch', label: 'Switch 开关', group: '输入', labelEn: 'Switch' },
  { path: '/textarea', label: 'Textarea 多行文本框', group: '输入', labelEn: 'Textarea' },
  { path: '/transfer', label: 'Transfer 穿梭框', group: '输入', labelEn: 'Transfer' },
  { path: '/time-picker', label: 'TimePicker 时间选择器', group: '输入', labelEn: 'TimePicker' },
  { path: '/tree-select', label: 'TreeSelect 树选择', group: '输入', labelEn: 'TreeSelect' },
  { path: '/upload', label: 'Upload 上传', group: '输入', labelEn: 'Upload' },
  { path: '/avatar', label: 'Avatar 头像', group: '数据展示', labelEn: 'Avatar' },
  { path: '/badge', label: 'Badge 徽标', group: '数据展示', labelEn: 'Badge' },
  { path: '/calendar', label: 'Calendar 日历', group: '数据展示', labelEn: 'Calendar' },
  { path: '/card', label: 'Card 卡片', group: '数据展示', labelEn: 'Card' },
  { path: '/collapse', label: 'Collapse 折叠面板', group: '数据展示', labelEn: 'Collapse' },
  { path: '/comment', label: 'Comment 评论', group: '数据展示', labelEn: 'Comment' },
  { path: '/descriptions', label: 'Descriptions 描述', group: '数据展示', labelEn: 'Descriptions' },
  { path: '/empty', label: 'Empty 空状态', group: '数据展示', labelEn: 'Empty' },
  { path: '/image', label: 'Image 图片', group: '数据展示', labelEn: 'Image' },
  { path: '/image-viewer', label: 'ImageViewer 图片预览', group: '数据展示', labelEn: 'ImageViewer' },
  { path: '/list', label: 'List 列表', group: '数据展示', labelEn: 'List' },
  { path: '/loading', label: 'Loading 加载', group: '数据展示', labelEn: 'Loading' },
  { path: '/progress', label: 'Progress 进度条', group: '数据展示', labelEn: 'Progress' },
  { path: '/qrcode', label: 'QRCode 二维码', group: '数据展示', labelEn: 'QRCode' },
  { path: '/skeleton', label: 'Skeleton 骨架屏', group: '数据展示', labelEn: 'Skeleton' },
  { path: '/statistic', label: 'Statistic 统计数值', group: '数据展示', labelEn: 'Statistic' },
  { path: '/swiper', label: 'Swiper 轮播框', group: '数据展示', labelEn: 'Swiper' },
  { path: '/table', label: 'Table 表格', group: '数据展示', labelEn: 'Table' },
  { path: '/tag', label: 'Tag 标签', group: '数据展示', labelEn: 'Tag' },
  { path: '/timeline', label: 'Timeline 时间轴', group: '数据展示', labelEn: 'Timeline' },
  { path: '/tooltip', label: 'Tooltip 文字提示', group: '数据展示', labelEn: 'Tooltip' },
  { path: '/tree', label: 'Tree 树', group: '数据展示', labelEn: 'Tree' },
  { path: '/watermark', label: 'Watermark 水印', group: '数据展示', labelEn: 'Watermark' },
  { path: '/rate', label: 'Rate 评分', group: '数据展示', labelEn: 'Rate' },
  { path: '/alert', label: 'Alert 警告提醒', group: '消息提醒', labelEn: 'Alert' },
  { path: '/dialog', label: 'Dialog 对话框', group: '消息提醒', labelEn: 'Dialog' },
  { path: '/drawer', label: 'Drawer 抽屉', group: '消息提醒', labelEn: 'Drawer' },
  { path: '/guide', label: 'Guide 引导', group: '消息提醒', labelEn: 'Guide' },
  { path: '/message', label: 'Message 全局提示', group: '消息提醒', labelEn: 'Message' },
  { path: '/notification', label: 'Notification 消息通知', group: '消息提醒', labelEn: 'Notification' },
  { path: '/popconfirm', label: 'Popconfirm 气泡确认框', group: '消息提醒', labelEn: 'Popconfirm' },
  { path: '/popup', label: 'Popup 弹出层', group: '消息提醒', labelEn: 'Popup' },
];

/**
 * 有页面、但不进侧边栏的条目：
 * - 官方没有独立的 DateRangePicker / CheckTag 页面，我们保留路由与页面（避免深链失效），
 *   放进搜索，并在 DatePicker / Tag 页补说明（C2 由页面 owner 补链接）。
 * - 以后新增「最佳实践 / MCP」这类没有侧栏入口的指南页也放这里。
 *
 * 注意：gen-progress-docs 的正则要求 `path` 后紧跟 `label`，这里的写法保持一致。
 */
export const DOCS_GUIDES: DocsNavItem[] = [
  { path: '/date-range-picker', label: 'DateRangePicker 日期范围', group: '输入', labelEn: 'DateRangePicker' },
  { path: '/check-tag', label: 'CheckTag 可选标签', group: '数据展示', labelEn: 'CheckTag' },
];

/**
 * 上一页 / 下一页的完整顺序：侧栏条目 + 不在侧栏的独立页面，
 * 后者紧随它的父组件（DateRangePicker 在 DatePicker 后、CheckTag 在 Tag 后），
 * 这样这些页面底部仍有翻页入口。
 */
export const DOCS_PAGE_ORDER: DocsNavItem[] = DOCS_NAV.flatMap((item) => {
  const extra = DOCS_GUIDES.filter(
    (guide) =>
      (item.path === '/date-picker' && guide.path === '/date-range-picker') ||
      (item.path === '/tag' && guide.path === '/check-tag'),
  );
  return [item, ...extra];
});

/** 取条目的显示名；英文缺失时回退中文。 */export function navLabel(item: DocsNavItem, lang: DocsLang = 'zh'): string {
  return lang === 'en' ? item.labelEn || item.label : item.label;
}

/** 取条目的分组显示名；英文缺失时回退中文。 */
export function navGroup(item: DocsNavItem, lang: DocsLang = 'zh'): string {
  if (lang !== 'en') return item.group;
  return item.groupEn || GROUP_EN[item.group] || item.group;
}

/** 按当前语言复制一份导航（不改原始数据）。 */
export function localizedNav(lang: DocsLang = 'zh'): DocsNavItem[] {
  return DOCS_NAV.map((item) => ({
    ...item,
    label: navLabel(item, lang),
    group: navGroup(item, lang),
  }));
}

/** 按分组统计，保持 DOCS_NAV 里的先后顺序。 */
export function groupNav(lang: DocsLang = 'zh'): { title: string; items: DocsNavItem[] }[] {
  const groups: { title: string; items: DocsNavItem[] }[] = [];
  for (const item of localizedNav(lang)) {
    let group = groups.find((candidate) => candidate.title === item.group);
    if (!group) {
      group = { title: item.group, items: [] };
      groups.push(group);
    }
    group.items.push(item);
  }
  return groups;
}
