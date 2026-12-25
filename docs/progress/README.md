# 组件开发进度

> 本文件由 `pnpm gen:progress` 生成，请勿手改。每个组件的明细见同目录 `<组件目录>.md`。

| 指标 | 数值 |
| --- | --- |
| 组件目录 | 75 |
| 上游属性 | 1656 |
| 已对齐 | 1275 |
| 覆盖率 | 77.0% |
| 深度债 | 0 项 |
| 零债务组件 | 75 / 75 |

状态图例：✅ 无债务；🚧 有深度债（D1 表格与选择线 / D2 录入与反馈 / D3 其余）；⚠️ 有未登记缺失。

## 按覆盖率排序

| 组件 | 目录 | 上游 | 已对齐 | 覆盖率 | D1 | D2 | D3 | 未登记 | 示例 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [Input 输入框](input.md) | `input` | 46 | 26 | 56.5% | 0 | 0 | 0 | 0 | 11 | ✅ |
| [Link 链接](link.md) | `link` | 13 | 8 | 61.5% | 0 | 0 | 0 | 0 | 6 | ✅ |
| [Textarea 多行文本框](textarea.md) | `textarea` | 21 | 13 | 61.9% | 0 | 0 | 0 | 0 | 7 | ✅ |
| [Message 全局提示](message.md) | `message` | 8 | 5 | 62.5% | 0 | 0 | 0 | 0 | 5 | ✅ |
| [Notification 消息通知](notification.md) | `notification` | 11 | 7 | 63.6% | 0 | 0 | 0 | 0 | 5 | ✅ |
| [TimePicker 时间选择器](time-picker.md) | `time-picker` | 33 | 21 | 63.6% | 0 | 0 | 0 | 0 | 5 | ✅ |
| [AutoComplete 自动填充](auto-complete.md) | `auto-complete` | 32 | 21 | 65.6% | 0 | 0 | 0 | 0 | 4 | ✅ |
| [Divider 分割线](divider.md) | `divider` | 6 | 4 | 66.7% | 0 | 0 | 0 | 0 | 4 | ✅ |
| [Layout 布局](layout.md) | `layout` | 6 | 4 | 66.7% | 0 | 0 | 0 | 0 | 3 | ✅ |
| [TagInput 标签输入框](tag-input.md) | `tag-input` | 39 | 26 | 66.7% | 0 | 0 | 0 | 0 | 4 | ✅ |
| [Drawer 抽屉](drawer.md) | `drawer` | 31 | 21 | 67.7% | 0 | 0 | 0 | 0 | 8 | ✅ |
| [RangeInput 范围输入框](range-input.md) | `range-input` | 28 | 19 | 67.9% | 0 | 0 | 0 | 0 | 4 | ✅ |
| [Tabs 选项卡](tabs.md) | `tabs` | 16 | 11 | 68.8% | 0 | 0 | 0 | 0 | 8 | ✅ |
| [CheckTag 可选标签](check-tag.md) | `check-tag` | 20 | 14 | 70.0% | 0 | 0 | 0 | 0 | 4 | ✅ |
| [Dialog 对话框](dialog.md) | `dialog` | 37 | 26 | 70.3% | 0 | 0 | 0 | 0 | 8 | ✅ |
| [InputNumber 数字输入框](input-number.md) | `input-number` | 31 | 22 | 71.0% | 0 | 0 | 0 | 0 | 4 | ✅ |
| [Affix 固钉](affix.md) | `affix` | 7 | 5 | 71.4% | 0 | 0 | 0 | 0 | 3 | ✅ |
| [Guide 引导](guide.md) | `guide` | 21 | 15 | 71.4% | 0 | 0 | 0 | 0 | 3 | ✅ |
| [Skeleton 骨架屏](skeleton.md) | `skeleton` | 7 | 5 | 71.4% | 0 | 0 | 0 | 0 | 3 | ✅ |
| [Tag 标签](tag.md) | `tag` | 14 | 10 | 71.4% | 0 | 0 | 0 | 0 | 5 | ✅ |
| [SelectInput 筛选器输入框](select-input.md) | `select-input` | 43 | 31 | 72.1% | 0 | 0 | 0 | 0 | 5 | ✅ |
| [Button 按钮](button.md) | `button` | 18 | 13 | 72.2% | 0 | 0 | 0 | 0 | 12 | ✅ |
| [Table 表格](table.md) | `table` | 117 | 85 | 72.6% | 0 | 0 | 0 | 0 | 33 | ✅ |
| [Alert 警告提醒](alert.md) | `alert` | 11 | 8 | 72.7% | 0 | 0 | 0 | 0 | 3 | ✅ |
| [TreeSelect 树选择](tree-select.md) | `tree-select` | 44 | 32 | 72.7% | 0 | 0 | 0 | 0 | 8 | ✅ |
| [Tree 树](tree.md) | `tree` | 50 | 37 | 74.0% | 0 | 0 | 0 | 0 | 8 | ✅ |
| [Upload 上传](upload.md) | `upload` | 63 | 47 | 74.6% | 0 | 0 | 0 | 0 | 7 | ✅ |
| [DatePicker 日期选择器](date-picker.md) | `date-picker` | 44 | 33 | 75.0% | 0 | 0 | 0 | 0 | 16 | ✅ |
| [DateRangePicker 日期范围](date-range-picker.md) | `date-range-picker` | 44 | 33 | 75.0% | 0 | 0 | 0 | 0 | 7 | ✅ |
| [Popconfirm 气泡确认框](popconfirm.md) | `popconfirm` | 16 | 12 | 75.0% | 0 | 0 | 0 | 0 | 4 | ✅ |
| [Popup 弹出层](popup.md) | `popup` | 24 | 18 | 75.0% | 0 | 0 | 0 | 0 | 8 | ✅ |
| [Radio 单选框](radio.md) | `radio` | 25 | 19 | 76.0% | 0 | 0 | 0 | 0 | 8 | ✅ |
| [Select 选择器](select.md) | `select` | 55 | 42 | 76.4% | 0 | 0 | 0 | 0 | 10 | ✅ |
| [Calendar 日历](calendar.md) | `calendar` | 22 | 17 | 77.3% | 0 | 0 | 0 | 0 | 3 | ✅ |
| [StickyTool 侧边栏](sticky-tool.md) | `sticky-tool` | 9 | 7 | 77.8% | 0 | 0 | 0 | 0 | 4 | ✅ |
| [Split 分割面板](split.md) | `split` | 14 | 11 | 78.6% | 0 | 0 | 0 | 0 | 7 | ✅ |
| [Checkbox 多选框](checkbox.md) | `checkbox` | 24 | 19 | 79.2% | 0 | 0 | 0 | 0 | 8 | ✅ |
| [Menu 导航菜单](menu.md) | `menu` | 34 | 27 | 79.4% | 0 | 0 | 0 | 0 | 5 | ✅ |
| [Avatar 头像](avatar.md) | `avatar` | 15 | 12 | 80.0% | 0 | 0 | 0 | 0 | 5 | ✅ |
| [List 列表](list.md) | `list` | 10 | 8 | 80.0% | 0 | 0 | 0 | 0 | 5 | ✅ |
| [Switch 开关](switch.md) | `switch` | 10 | 8 | 80.0% | 0 | 0 | 0 | 0 | 6 | ✅ |
| [Transfer 穿梭框](transfer.md) | `transfer` | 26 | 21 | 80.8% | 0 | 0 | 0 | 0 | 6 | ✅ |
| [Slider 滑块](slider.md) | `slider` | 16 | 13 | 81.3% | 0 | 0 | 0 | 0 | 5 | ✅ |
| [BackTop 回到顶部](back-top.md) | `back-top` | 11 | 9 | 81.8% | 0 | 0 | 0 | 0 | 3 | ✅ |
| [Collapse 折叠面板](collapse.md) | `collapse` | 11 | 9 | 81.8% | 0 | 0 | 0 | 0 | 3 | ✅ |
| [ColorPicker 颜色选择器](color-picker.md) | `color-picker` | 22 | 18 | 81.8% | 0 | 0 | 0 | 0 | 3 | ✅ |
| [Steps 步骤条](steps.md) | `steps` | 17 | 14 | 82.4% | 0 | 0 | 0 | 0 | 4 | ✅ |
| [ImageViewer 图片预览](image-viewer.md) | `image-viewer` | 23 | 19 | 82.6% | 0 | 0 | 0 | 0 | 4 | ✅ |
| [Pagination 分页](pagination.md) | `pagination` | 23 | 19 | 82.6% | 0 | 0 | 0 | 0 | 6 | ✅ |
| [Anchor 锚点](anchor.md) | `anchor` | 12 | 10 | 83.3% | 0 | 0 | 0 | 0 | 3 | ✅ |
| [Breadcrumb 面包屑](breadcrumb.md) | `breadcrumb` | 19 | 16 | 84.2% | 0 | 0 | 0 | 0 | 5 | ✅ |
| [Typography 排版](typography.md) | `typography` | 20 | 17 | 85.0% | 0 | 0 | 0 | 0 | 5 | ✅ |
| [Empty 空状态](empty.md) | `empty` | 7 | 6 | 85.7% | 0 | 0 | 0 | 0 | 4 | ✅ |
| [Rate 评分](rate.md) | `rate` | 14 | 12 | 85.7% | 0 | 0 | 0 | 0 | 5 | ✅ |
| [Form 表单](form.md) | `form` | 34 | 30 | 88.2% | 0 | 0 | 0 | 0 | 9 | ✅ |
| [Grid 栅格](grid.md) | `grid` | 17 | 15 | 88.2% | 0 | 0 | 0 | 0 | 4 | ✅ |
| [Image 图片](image.md) | `image` | 17 | 15 | 88.2% | 0 | 0 | 0 | 0 | 3 | ✅ |
| [Cascader 级联组件](cascader.md) | `cascader` | 53 | 47 | 88.7% | 0 | 0 | 0 | 0 | 9 | ✅ |
| [Badge 徽标](badge.md) | `badge` | 10 | 9 | 90.0% | 0 | 0 | 0 | 0 | 2 | ✅ |
| [Dropdown 下拉菜单](dropdown.md) | `dropdown` | 21 | 19 | 90.5% | 0 | 0 | 0 | 0 | 3 | ✅ |
| [Scrollbar 滚动条](scrollbar.md) | `scrollbar` | 11 | 10 | 90.9% | 0 | 0 | 0 | 0 | 8 | ✅ |
| [QRCode 二维码](qrcode.md) | `qrcode` | 12 | 11 | 91.7% | 0 | 0 | 0 | 0 | 3 | ✅ |
| [Timeline 时间轴](timeline.md) | `timeline` | 12 | 11 | 91.7% | 0 | 0 | 0 | 0 | 3 | ✅ |
| [Card 卡片](card.md) | `card` | 25 | 23 | 92.0% | 0 | 0 | 0 | 0 | 5 | ✅ |
| [Loading 加载](loading.md) | `loading` | 13 | 12 | 92.3% | 0 | 0 | 0 | 0 | 3 | ✅ |
| [Descriptions 描述](descriptions.md) | `descriptions` | 15 | 14 | 93.3% | 0 | 0 | 0 | 0 | 4 | ✅ |
| [Swiper 轮播框](swiper.md) | `swiper` | 15 | 14 | 93.3% | 0 | 0 | 0 | 0 | 3 | ✅ |
| [Watermark 水印](watermark.md) | `watermark` | 17 | 16 | 94.1% | 0 | 0 | 0 | 0 | 3 | ✅ |
| [Comment 评论](comment.md) | `comment` | 7 | 7 | 100.0% | 0 | 0 | 0 | 0 | 3 | ✅ |
| [全局特性配置](config-provider.md) | `config-provider` | 1 | 1 | 100.0% | 0 | 0 | 0 | 0 | 11 | ✅ |
| [InputAdornment 输入装饰器](input-adornment.md) | `input-adornment` | 2 | 2 | 100.0% | 0 | 0 | 0 | 0 | 2 | ✅ |
| [Progress 进度条](progress.md) | `progress` | 8 | 8 | 100.0% | 0 | 0 | 0 | 0 | 5 | ✅ |
| [Space 间距](space.md) | `space` | 5 | 5 | 100.0% | 0 | 0 | 0 | 0 | 6 | ✅ |
| [Statistic 统计数值](statistic.md) | `statistic` | 15 | 15 | 100.0% | 0 | 0 | 0 | 0 | 4 | ✅ |
| [Tooltip 文字提示](tooltip.md) | `tooltip` | 6 | 6 | 100.0% | 0 | 0 | 0 | 0 | 4 | ✅ |

## 无上游对照

这些类在 `align-check.config` 里声明了 `upstream: null`，不参与覆盖率统计。

| 类 | 说明 |
| --- | --- |
| `TButtonGroup` | TDesign 没有 button-group 组件，用 space + variant 组合替代 |
| `TThumb` | 内部实现组件，不对外 |

## 怎么更新

```bash
pnpm gen:progress     # 按当前源码与 align-check 重新生成
pnpm check:progress   # 校验入库版本是否最新（integrator 跑）
```

债务分类来自 `scripts/align-check.config/<TXxx>.mjs` 的 `ignoreUpstream` 原因前缀；`pnpm depth:report` 会给出同一套口径的汇总。
