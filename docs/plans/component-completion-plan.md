# 组件完善计划：由易到难

制定日期：2026-11-27。范围：现有组件的功能、API、演示文档和质量完善。执行状态见第 7 节。

> 最新状态（2026-11-29）：第 4 轮 ImageViewer、第 5 轮 SelectInput / Select / Cascader 余项按用户要求集中补齐，Select 的虚拟/懒滚动提前完成，接续 Tree 基础过滤/勾选 → TreeSelect；完整 SSR/水合、国际化、服务 API 与全库统一弹层栈仍按横切任务追踪，零登记债不表示完整发布验收。执行细节与生成统计见第 7 节最新记录。

> 集成状态（2026-11-29）：SelectInput/Select/Cascader三项提交按用户要求合入main，保留主分支ConfigProvider动态文案及Select清空图标配置；生成物基于合并源码重建。全站示例372，整体1141/1576（72.4%）、登记债128、零债56/73。后续从main继续Tree。

> main集成验证：verify、完整build、最终verify:session、ConfigProvider契约及浏览器集成、三项选择器专项、全量交互回归全部通过；四页issues/badResources为空，progress/diff检查通过。修复合并后暴露的Popup内容动画覆盖CDK偏移transform问题，保留expand全局配置且只在展开播放，关闭/销毁取消；Dialog旧文案断言改查全局配置。保留既有Browserslist、qrcode CommonJS与811.67kB首包预算告警。

## 1. 排序与完成口径

以局部改动范围、状态复杂度、共享依赖和验证成本排序。D1/D2/D3 是债务分类，不是难度等级；债务少也可能涉及虚拟滚动、挂载容器等复杂能力。

- 先做属性、模板、事件等局部补齐，再做多组件组合，最后做拖拽、虚拟滚动和复杂状态机。
- 同一组件分批完善：例如 Tabs 的 action 先做，数据驱动 list 后做；List 的虚拟滚动放到后期。
- 公共能力在首个真实消费组件需要时提炼，不先进行全库重构；已有 Content、PopupOptions 优先复用。
- 每轮只处理一个组件或一组紧密关联组件，完成源码、契约配置、示例、验证后再进入下一项。
- Angular 的投影、事件名、双向绑定映射单独记录，不强求 Vue 属性的字面覆盖率达到 100%。defaultValue 不能仅以“已有 value”视为等价，必须核对非受控初始化行为。
- 不以修改 ignoreUpstream 原因来冒充功能完成；确属框架差异的项目需说明等价用法和验证依据。

## 2. 第 0 轮：校准基线

当前入库 `docs/progress/README.md` 记录：73 个目录、1576 个上游属性、1005 个已对齐、261 项深度债、31 个零债务目录。这是生成文档快照，不是本次运行校验的结论。

已发现该快照中 Table 有 19 项、Pagination 有 3 项未登记缺失；部分当前配置与快照也有差异。开始实施前必须重新核对，不能直接把这些数字当作待开发清单。

1. 使用 `pnpm verify:session` 生成隔离 API 并执行源码类型、文档模板和契约检查，记录实际失败项。
2. 将源码与每个组件配置逐条对照：区分已实现未同步、真实缺失、Angular 映射和过期原因。
3. 对真实缺失列出具体属性和工作量，暂缓项如实登记，保留后续实现任务；不把登记完成计入功能完成。
4. 在统一集成阶段更新 API、demo 和 progress 生成物，再运行 `pnpm depth:report` 形成新基线。

验收：未登记 missing 与 extra 均为 0；快照与当前源码一致；已有构建失败和功能缺陷有明确记录。已有真实缺陷优先修复，不受后续难度排序限制。

## 3. 分轮执行顺序

以下为待核对的候选工作，具体属性以第 0 轮结果和锁定上游契约为准；源码已经实现的项目直接验收，不重复开发。

| 轮次 | 难度 | 组件及顺序 | 主要交付 | 前置与边界 |
| --- | --- | --- | --- | --- |
| 1 | 易：局部模板与事件 | Textarea → Tabs（action）→ Rate → Typography（Text）→ DescriptionItem | Textarea 校验事件与载荷；Tabs 自定义操作区；Rate 自定义图标；Text 复制行为；DescriptionItem 富内容投影 | 复用 Content；复制需有成功/失败反馈与浏览器环境守卫；不把 keydown 冒充 keypress |
| 2 | 易到中：属性组合 | CheckTag/Group → Button/Card → StickyTool/Submenu → Avatar/Group → InputNumber/RangeInput/TagInput → Slider | 选中/未选中样式配置、loadingProps、popupProps、头像折叠面板与 imageProps；输入/标签属性透传；Slider 数字输入联动与提示配置 | 白名单类型先从实际接收组件提取；显式输入与透传对象优先级写清；涉及挂载能力的属性留到第 4 轮 |
| 3 | 中：基础录入状态 | Input → Textarea/Checkbox/Radio/Switch → Form → SelectInput → AutoComplete → Tabs（list）→ Breadcrumb/Steps/Statistic | 事件与输入限制；受控/非受控和 CVA；表单校验联动；组合输入能力；数据驱动页签；折叠、逆序、数值动画 | 已实现内容只回归；默认值仅初始化，不覆盖后续编辑；IME、清空、禁用、动态输入、reset/touched 都要验证；路由整合单独评估 |
| 4 | 中到难：弹层基础与反馈 | Popup → Loading → Message/Notification → Card 共享 Loading 复核 → Dialog → Drawer → ImageViewer | 挂载点与生命周期契约；内容模板化；Card 加载模板、动态主体及遮罩组合复核；开关前钩子、焦点恢复、滚动锁定；自定义容器；最后补 Dialog 拖动、Drawer 尺寸拖动 | Card 第 2 轮完成的是既定 loadingProps 白名单；共享 Loading 完善后复核实际组合，不把零登记债务视为完整行为验收；处理嵌套弹层、多实例与销毁 |
| 5 | 中到难：选择组件 | SelectInput 回归 → Select → Cascader → Tree 基础过滤/勾选 → TreeSelect | 先 label/tips/status/readonly 等外观输入与事件，再受控显隐、搜索、keys、折叠回显与类型化透传，最后补异步与树选择联动 | 依赖第 2～4 轮；Cascader 仅在实际共享树逻辑时等待 Tree；TreeSelect 需验证祖先/后代、半选、禁用、过滤与取值模式组合；虚拟滚动后置 |
| 6 | 难：日期与时间状态 | TimePicker → DatePicker → DateRangePicker → Calendar 回归 | 先常规属性/事件和 popupProps，再时间禁用与 timePickerProps；模板化单元格/回显；最后范围面板、确认/取消和模式组合 | 日期工具同一轮串行维护；覆盖格式解析、闰年、月末、跨年周、空值、非法输入与范围边界；范围时间能力在当前 API 契约范围内验收 |
| 7 | 难：文件与复合数据 | Upload → Transfer → Menu | Upload 模板/按钮配置、图片缩略图/预览、批量及取消/失败重试；Transfer 先 keys/分页，再树形与目标列表拖拽；Menu 路由和嵌套交互 | Upload 依赖 ImageViewer；Transfer 树形依赖 Tree；Menu 路由与 Breadcrumb 统一决定可选 peer/集成方式，保留无 router 消费场景 |
| 8 | 很难：大数据与重型交互 | 公共虚拟滚动最小能力 → List → Tree → Tree 拖拽 → Table（Select 已提前完成） | 先固定行高窗口、滚动定位，再树展开与过滤联动；树落点校验与事件；最后完善 Table 剩余高级能力及其组合 | 每项先核实已有实现；Table 按当前缺口拆分，优先单功能再组合排序/筛选/选择/分页/固定列/多级表头/合并/虚拟滚动/列宽拖拽，不重写已完成部分 |

第 8 轮中可视窗口、树拖拽、表格能力分别交付，避免一次引入多个复杂状态机。若 Table 的残余项只是模板或事件，移到相应早期轮次完成，不因组件名而全部后置。

### Card 的补完位置（2026-11-28 已完成复核批次）

Card 属于第 2 轮 Button/Card 的 loadingProps 批次，当时完成配置白名单和投影常驻；第 4 轮共享 Loading 完善后，本次继续补齐前批核实的行为缺口。当前生成进度仍为 23/25 属性对齐，content / default 映射 ng-content，登记债务为 0；属性数不变，本批扩展已有输入的联合类型与组合行为。

本批位于第 4 轮 Message / Notification 挂载批次后、Dialog 前，已实现下列项目，验证结果见第 7 节最新执行记录：

1. CardLoading 支持 boolean / TemplateRef；模板替换整张卡片的可见内容，正常区块常驻隐藏，模板关闭时销毁其视图。
2. 使用渲染后查询和 MutationObserver 识别主体元素/非空文本的动态增删与清空，并在销毁时断开观察。
3. TLoading 常驻包裹主体，默认加载不隐藏或重建业务内容；遮罩覆盖主体 padding，延迟取消及全屏锁交给共享 Loading 管理。
4. CardLoadingOptions 在原白名单上增加 indicator；显式 loading 决定状态，不接收 attach / content / loading，自定义加载模板不消费默认 Loading 配置。
5. 新增使用 TButton / TInput 的演示，回归业务草稿/焦点、header/footer/actions、poster 主题、空内容及动态样式。完整 SSR / 水合仍按贯穿任务单独验收。

本批不增加组件属性对齐数量，源码、类型和生成文档同步更新。自定义模板替换时的焦点管理由调用方负责，普通遮罩也不自动禁用业务控件；不将本批完成等同于完整发布验收。接续 Dialog → Drawer → ImageViewer。

## 4. 贯穿各轮的质量任务

- **SSR**：首轮排查 Icon 的 DOMParser 与组件直接访问 window/document 的位置，修改相关组件时补环境守卫；后续完成服务端渲染与水合检查。零债务不代表 SSR 已通过。
- **无障碍**：每轮补语义、标签、焦点、键盘操作；弹层验证 Esc/Tab/焦点恢复，选择与树组件验证方向键、选中态和禁用态。
- **国际化**：沿用 ConfigProvider/TConfigService，先用一个组件确立缺省合并与动态更新规则，再随各轮迁移文案；日期格式与周起始日单独验证。
- **自动测试**：第 0 轮核实测试入口，确定最小可运行方案并接 CI；优先覆盖真实风险：CVA、异步取消、树勾选、日期边界、虚拟窗口。纯展示小改动以类型检查和页面验证为主。
- **样式**：始终使用 vendor 的真实类名；bridge 仅做必要宿主和等价选择器适配，说明原因。light/dark、尺寸、禁用和窄屏按涉及范围回归。
- **既有零债务组件**：Divider、Space、Link 等纳入全量回归，不为了清单完整而重写；新增缺陷或真实遗漏再进入对应轮次。

## 5. 每个任务的验收模板

1. 核对锁定上游 `tdesign-vue-next@1.20.11` 的类型、默认值与实际行为，列出本次实现属性及不涉及的残余项。
2. 完成源码、`@zh/@en` 注释、对应 align-check 配置和可操作 demo；新增能力至少展示正常情况和一个重要边界。
3. 执行 `pnpm verify:session -- TComponent`；关联多个组件时分别验证或运行完整 session 校验。
4. 用独立文档端口与 CDP 端口验证页面，要求 `issues: []`、`badResources: []`；同时操作功能验证，不能仅检查页面成功加载。
5. 复杂行为加入有意义的自动测试；报告受控/非受控、键盘、异步/销毁等实际检查结果及残余风险。
6. 由统一集成流程生成 API/demo/progress，运行 `pnpm verify` 与 `pnpm build`；按变更范围执行页面回归，记录新增 warnings 与既有 warnings。

## 6. 执行与里程碑

默认按单线执行上述顺序；每次实现前重新检查工作区与本轮组件状态。若后续安排多会话，沿用 `depth-parallel-plan.md` 的共享文件归属、生成物隔离与独立端口约定。

| 里程碑 | 达成条件 |
| --- | --- |
| M0 基线可信 | 当前 API、债务、映射与缺失清单相符，校验失败有明确原因 |
| M1 局部能力补齐 | 第 1～2 轮验收；形成可复用的内容与透传范式 |
| M2 基础交互稳定 | 第 3～4 轮验收；CVA、弹层焦点和生命周期通过回归 |
| M3 业务组件完整 | 第 5～7 轮验收；选择、日期、上传、穿梭的主要组合场景可用 |
| M4 重型能力稳定 | 第 8 轮验收；大数据、拖拽与 Table 组合场景有性能和正确性证据 |
| M5 发布候选 | 完整构建、契约校验、全站回归与消费项目 smoke 通过；剩余框架差异和限制明确记录 |

每轮记录：已完成行为、剩余真实债务、框架映射、回归结果与风险。不按删除 ignore 条数衡量产出；未核对源码前不承诺精确工期。

**首批执行单**：第 0 轮基线校准 → Textarea 校验事件 → Tabs.action → Rate.icon → Text.copyable。先用这批任务跑通完整交付流程，再推进组合型组件。

## 7. 执行记录

### 2026-11-27：第 0 轮及第 1 轮

- **基线核实完成**：`pnpm verify:session` 通过，missing 0 / extra 0。旧 progress 的 Table/Pagination 缺失源于入库 API 过期，源码已分别对齐 45/62、19/23；本轮没有修改这两个组件的实现。修正生成物前的实际基线是已对齐 1033、深度债 255，不能把旧快照到当前的差额都算成本轮产出。
- **Textarea**：新增 validate 与原生 keypress 事件；超限状态切换和程序写值都参与校验；allowInputOverMax 不再被原生 maxlength 提前拦截；maxcharacter 对齐上游 ASCII/非 ASCII 计数，截断保留完整 Unicode 码点；IME 组合输入结束后仅提交一次。
- **Tabs**：action 支持字符串和 Content 模板，复用 vendor 的 nav-action 类，可与新增按钮共存；测量操作区宽度，为长导航预留空间，避免末尾页签被遮挡。
- **Rate**：icon 支持字符串和 Content 模板，保留双层图标颜色、半星、清空和禁用行为。
- **Text**：copyable 支持 text、suffix（copied 模板上下文）、当前 Tooltip 的类型化配置和 onCopy；包含浏览器环境守卫、禁用、异步销毁与失败反馈。
- **DescriptionItem**：将 textContent 静态快照替换为模板投影；保留组件事件与动态绑定，显式 content 优先。
- **文档与回归**：新增 5 个可交互 demo、`scripts/qa-component-completion.mjs`；源码/模板校验、`pnpm verify`、完整 `pnpm build` 与 5 个页面交互回归通过。最终导航调整后又通过交互回归、组件库构建及文档站生产构建。页面探针均无 console 异常、无失败资源。生成后的指标：已对齐 1036（65.7%）、深度债 250、零债务目录 35/73。

交互回归命令（先启动独立开发服务与 Edge）：

```powershell
pnpm --filter @tdesign-ng/docs exec ng serve --port 4307
# 另一终端
$env:CDP_PORT='9477'
node scripts/headless-edge.mjs start
$env:PORT='4307'
node scripts/qa-component-completion.mjs
```

测试使用独立页面中的剪贴板 mock，覆盖成功、拒绝、禁用和成功回调，不读写用户剪贴板；实际系统权限差异仍需消费环境验证。测试依赖开发模式的 Angular 调试 API，不用于生产构建。

已知既有告警：Dialog/Drawer 未使用的 footer slot imports；Browserslist 数据过期；文档站首包超过 500 kB 告警线（当前 791.13 kB）；qrcode 的 CommonJS 依赖提示。Icon 源码已有 DOMParser/document 守卫，不重复补守卫；完整 SSR/水合验证仍待后续质量任务。

**接续任务**：第 2 轮 CheckTag/CheckTagGroup 的 checkedProps/uncheckedProps → Button/Card 的 loadingProps → StickyTool/Submenu 的 popupProps。其余轮次尚未实施；不将首轮完成等同于全计划完成。

### 2026-11-27：第 2 轮首批（6 个组件入口）

- **CheckTag / CheckTagGroup**：新增 checkedProps / uncheckedProps，覆盖主题、变体、形状、尺寸、颜色、图标、文字宽度、title、禁用和关闭回调。声明 `CheckTagTagProps`，不接收会覆盖选择、内容及点击逻辑的任意 Tag 配置。显式 size 优先，显式禁用和表单禁用不能被状态配置解除。保留宿主结构，确保 vendor 的组内相邻间距规则继续生效；补齐 CVA 的 setDisabledState。
- **Button / Card**：新增 loadingProps，复用现有 LoadingOptions，透传当前可实现的文字、尺寸、颜色继承、延迟、全屏、遮罩、滚动锁定及 zIndex；loading 状态由父组件输入控制，不接收未实现的 attach/indicator 等键。Button 默认继承颜色，延迟期间仍拦截提交。补一条 bridge 等价选择器，恢复 Loading 宿主打断的图标/文字间距，并验证延迟显示前没有空白间距。
- **关联修复**：Card 的投影槽改为常驻，解决初始 loading=false 时主体无法被探测和显示的问题；加载切换保留子组件状态。Loading 延迟变化会重新等待；滚动锁按 Document 计数，每个实例只释放自己的锁，保留外部原有锁，销毁行内 Loading 不影响全屏实例。
- **StickyTool**：整组与单项均支持 PopupOptions；默认值 → 整组配置 → 单项配置 → 单项显式 trigger，语义类与自定义类合并。
- **Submenu**：浮层模式支持 PopupOptions，保留菜单自动定位、主题类和显式禁用；选中菜单项后关闭浮层，内联模式不使用弹层配置。
- **进度同步**：API、demo-sources 与 `docs/progress/` 均由脚本更新。新增 5 个 demo，全部示例共 319 个；已对齐 1036 → 1044（66.2%），真实深度债 250 → 242，零债务目录 35 → 38。CheckTag 仍保留已有的原生 click 差异记录，不把整个目录宣称为全面完成。
- **回归范围**：交互脚本继续覆盖首轮 5 个组件，并新增 CheckTag/Group 的单多选、键盘、关闭回调及表单禁用，Button/Card 的延迟与内容保留，Loading 的多个/外部滚动锁，StickyTool 的配置优先级，Submenu 的主题类、定位、选中关闭与内联模式。5 个本批文档页面均通过页面探针，无 console 异常与失败资源。
- **验证结果**：`pnpm verify:session`、`pnpm verify`、`pnpm build`、交互回归及 `pnpm check:progress` 全部通过，missing 0 / extra 0。完整构建保留既有 footer slot、Browserslist、qrcode CommonJS 与首包预算告警（当前首包 791.20 kB），无构建错误。

本批按用户要求验证后自动提交，并保持 progress 生成物同步。**接续任务**：第 2 轮 Avatar/AvatarGroup → InputNumber/RangeInput/TagInput → Slider；第 2 轮整体与 M1 尚未全部完成。

### 2026-11-27：第 2 轮 Avatar / AvatarGroup

- **Avatar.imageProps**：图片分支复用 TImage，提供 AvatarImageProps 类型，覆盖 fit、position、shape、referrerpolicy、gallery、lazy、srcset、加载/错误/占位/浮层内容、备用图片及 onLoad/onError。image/alt 由头像显式输入管理；内容与 collapseAvatar 统一支持 Content 模板。
- **失败行为**：按锁定上游行为修正 hideOnLoadFailed：false 保留 Image 错误态，true 隐藏失败图片并显示内容；更换 image 重置失败状态。原有“总是回退内容”的说明已同步修正。
- **AvatarGroup.popupProps**：复用 PopupOptions，提供折叠头像列表与可聚焦触发器，支持点击/悬浮、键盘、禁用、关闭销毁及类名等配置。锁定的上游 1.20.11 声明了此属性，但 group.mjs 未消费；本库按完善计划提供实际折叠弹层，不能称为对该版本运行行为的完全复刻。
- **组件保留**：通过 CDK DomPortal 移动原头像宿主到弹层，关闭时恢复原位置；不复制头像，不丢失宿主 click、投影图标、内部按钮和原组件状态。动态删除头像时解绑 Portal 并清理节点，组内成员与 max/size 变化实时更新。max 未设置、0 或负数时全部展示。
- **样式适配**：更新 bridge 中因头像宿主隔开的层叠规则，使用 vendor 的 -8px 对应尺寸变量和初始 z-index 50；折叠触发器补必要的宿主桥接。可见项与折叠列表中已验证无重复头像。
- **关联 Image 修复**：空字符串 loading 明确表示不显示加载占位；缓存探测不再把解码失败误报为 load；同资源缓存探测/原生 load 去重，新 srcset 资源仍可通知；备用图片再次失败时进入错误态，不无限重试。
- **交互回归**：通过 HTTP 200 的无效图片 fixture 验证真实解码失败、事件各一次、备用图片成功/失败、地址更新恢复；验证折叠模板、原宿主 click、投影按钮及图标、动态增删、反复开关、max/size、键盘、动态禁用关闭、aria-expanded 重置及组销毁清理。扩展脚本保留前两批所有回归。
- **生成进度**：新增 2 个 demo，总计 321 个；`docs/progress/avatar.md` 与总表由脚本同步，Avatar 目录真实债务 2 → 0；全库已对齐 1044 → 1046（66.4%）、深度债 242 → 240、零债务目录 38 → 39。
- **页面检查**：Avatar 页面无 console 异常或失败资源；Image 页面原有失败演示请求 `/not-exists.png` 返回 404，属于现有示例行为，未算成本批新增错误。系统剪贴板等其他既有回归仍使用隔离 fixture。
- **验证结果**：`pnpm verify:session`、`pnpm verify`、完整 `pnpm build`、全部组件交互回归及 `pnpm check:progress` 通过；missing 0 / extra 0。保留已有 footer slot、Browserslist、qrcode CommonJS 和首包预算告警，本批首包约 795.23 kB。浏览器验证已完成，完整 SSR/水合验证仍属后续质量任务。

**接续任务**：第 2 轮 InputNumber / RangeInput / TagInput 的类型化属性透传 → Slider；第 2 轮与 M1 尚未全部完成。

### 2026-11-27：第 2 轮复合录入属性透传

- **共享配置**：新增公开类型 InputOptions 和内部 InputOptionsDirective，只接受实际支持的原生编辑区属性：name、autocomplete、spellCheck、autofocus、disabled、readonly、maxlength、maxcharacter、allowInputOverMax，以及输入/焦点/键盘/组合输入回调。回调参数为 `(value, { e })`。不接受 value、defaultValue、type、format、clearable、size、status、任意 DOM 属性或外框模板；这不是完整 Vue InputProps 的复制。
- **InputNumber.inputProps**：原生配置、键盘/焦点回调与数值处理共存。输入长度限制作用于用户键入，程序写值和步进仍按原数值逻辑处理。显式禁用、表单禁用及 inputProps.disabled 取并集；readonly 同样合并，步进按钮和键盘修改路径同时受保护。
- **RangeInput.inputProps**：支持公共单对象或左右配置数组；左右 readonly/disabled 独立合并。任一侧不可编辑时隐藏整体清空并保护清空入口，避免修改受保护侧。动态替换配置后，原生属性、长度限制及只读立即更新。IME 期间不截断，compositionend 后归一化并避免浏览器紧接着派发的同值 input 导致重复事件。
- **TagInput.inputProps / tagProps**：输入区使用 InputOptions；TagInputTagProps 支持主题、变体、形状、颜色、title、maxWidth、disabled、closable 和 onClose。标签内容/尺寸、输入值、标签数组和删除流程由 TagInput 管理；关闭回调与 remove 各触发一次，折叠计数标签保留默认样式。不接收未接入的任意 TagProps。
- **关联交互修复**：TagInput 只读/禁用时回车、删除与清空均不可改值；IME 回车不清空草稿也不创建标签，组合输入结束后再按长度限制提交。InputNumber 非法字符继续回退到上次合法文本；RangeInput 回车事件继续带位置信息。
- **文档与进度**：新增 3 个可操作 demo，示例共 324 个；生成 API、demo-sources、`docs/progress/input-number.md`、`range-input.md`、`tag-input.md` 和总表。已对齐 1046 → 1050（66.6%），真实深度债 240 → 236，零债务目录 39 → 40；这些是顶层属性登记口径，不代表完整 Vue 透传对象的所有字段已经实现。
- **交互回归**：覆盖原生属性、单对象/左右数组、中文限制、IME 单次提交、非法数字恢复、键盘步进、关闭回调、动态配置、单侧保护、显式禁用优先、Reactive Forms 禁用/启用及 reset。保留之前所有批次的回归；3 个文档页面探针均无 console 异常与失败资源。
- **验证结果**：`pnpm verify:session`、`pnpm verify`、完整 `pnpm build`、交互回归及 `pnpm check:progress` 通过；missing 0 / extra 0。构建保留既有 footer slot、Browserslist、qrcode CommonJS 及首包预算告警（约 795.23 kB），无构建错误。

**接续任务**：第 2 轮 Slider 的 inputNumberProps / tooltipProps；其他轮次仍按原顺序，M1 尚未全部完成。

### 2026-11-27：第 2 轮 Slider，M1 验收

- **数字输入联动**：inputNumberProps 支持 true / false / SliderInputNumberProps；单值、区间与竖向复用现有 InputNumber。Slider 管理 value、min、max、step；配置支持当前实际接入的尺寸、主题、对齐、宽度、格式、小数位、富内容、inputProps、只读、禁用及 onChange。禁用取并集；数字框只读不影响滑块轨道。数字输入触发 change 和配置回调，不触发 changeEnd；清空不写入非法 Slider 值。
- **提示配置**：SliderTooltipProps 支持纯文本 content、placement、theme、showArrow、delay、duration、disabled、destroyOnClose、zIndex；显示状态由 hover / focus / drag 管理，显式 label 优先，false 强制隐藏。延迟任务在交互结束、禁用与销毁时取消，拖动即时显示。Tooltip 的受控模式不再被宿主 hover / focus 或面板离开事件擅自覆盖。
- **关联修复**：区间任一端交叉均排序，拖动交叉后切换活动端，避免后续指针继续移动错误端；步长相对 min 对齐；点击滑块按钮不再冒泡成轨道点击。拖动中禁用会移除 document 监听且不继续发出 change / changeEnd；受控拖动结束携带最后提交值。每个滑块分别提供 role、当前值、方向、禁用状态与可聚焦性。
- **InputNumber 受控展示**：父级拒绝或归一化编辑且绑定值不变时，也重新同步显示文本，修复区间输入交叉后两侧文本与实际区间不同步；保留合法输入中间态和已有 CVA 回归。
- **范围说明**：上述对象是实际支持字段的白名单，不是完整 Vue Props；不支持 Vue 渲染函数、Tooltip.visible 或任意透传。label 的字符串 / boolean 边界保留，零债务目录不代表框架差异、SSR 或所有质量任务已经完成。本批没有增加样式覆盖，使用现有 vendor 类。
- **交互与页面**：新增 1 个可操作 demo，覆盖受控单值、非受控区间、竖向小数、动态显示/只读/禁用。回归覆盖数字输入、事件次数、清空、键盘、双向交叉及连续拖动、非零 min 步长、拖动中禁用、提示延迟/时长/焦点/配置优先级/取消及区间编辑文本同步；所有前批回归保留并通过。Slider 页面探针 issues / badResources 均为空，截图已检查。
- **生成进度**：API、demo-sources 和 progress 由脚本同步。示例 324 → 325；已对齐 1050 → 1052（66.8%），真实深度债 236 → 234，零债务目录 40 → 41。Slider 目录真实债务 2 → 0。
- **验证结果**：`pnpm verify:session`、`pnpm verify`、完整 `pnpm build`、所有批次交互回归、`pnpm check:progress` 与 `git diff --check` 通过，missing 0 / extra 0。库构建发现 replaceAll 不属于当前 ES 目标，已改为 split/join；保留既有 footer slot、Browserslist、qrcode CommonJS 及首包预算告警（约 795.40 kB）。

本批结束第 2 轮，第 1～2 轮达到计划 M1 的局部能力验收口径。**接续任务**：第 3 轮 Input → Textarea / Checkbox / Radio / Switch → Form，按原计划核实已有实现、补齐真实缺口；M2～M5 仍未完成。

### 2026-11-27：第 3 轮 Input / InputGroup

- **状态契约**：Input 新增 defaultValue，首次初始化读取，后续修改不覆盖用户编辑；value 未绑定时维护内部值，绑定时保留父级控制权，父级拒绝修改会恢复原生展示。CVA 写值优先于默认值，验证 disable / enable / reset / touched；不建议同时绑定 value 与表单。
- **输入与校验**：组合输入期间保留草稿，结束后统一格式化和截断，去重浏览器紧接着的同值 input；IME 回车不发 enter。maxcharacter 对齐 ASCII 计 1、非 ASCII 每个 UTF-16 单元计 2，截断保留完整码点；maxlength 按码点计数，二者同时设置时 maxlength 优先。组件主动处理长度以保留 emoji、IME 和 allowInputOverMax，不再由原生 maxlength 提前拦截。validate 在初始超限及超限状态切换时输出 { error }，覆盖程序写值；默认状态自动呈现长度错误，并提供 aria-invalid / aria-describedby。
- **事件**：新增 compositionstart / compositionend（{ value, e }）、keypress（原生 KeyboardEvent）、paste（{ e, pasteValue }）和 wheel（{ e }）。保持既有 change / focus / blur / enter 等参数，内部阻止同名冒泡事件导致重复回调；paste 不主动改值，允许回调取消默认行为。真实鼠标验证发现同名 mouseenter / mouseleave 输出会与宿主原生事件重复，最终保留宿主原生 MouseEvent，明确其范围包含标签和提示区域。
- **自动宽度与类名**：autoWidth 复用 vendor 的隐藏文本镜像与自动宽度类，随值、草稿、占位文字、尺寸变化测量；ResizeObserver 处理字体/布局变化并在销毁或关闭时断开。inputClass 支持字符串、数组、条件对象，写入内层 .t-input，保留宿主 class；动态替换会清理旧类名。
- **InputGroup**：核实 separate 属于 TdInputGroupProps，新增独立 TInputGroup 及模块导出；TInput / TInputGroup 分别对齐明确接口，总上游属性仍为 46，不通过减少分母改善进度。组内输入保持各自值及表单状态。bridge 仅补 Angular 宿主隔开的上游相邻、首尾和分离间距选择器，沿用 vendor 的 -1px、圆角与 comp-margin-xxxl 变量。
- **AutoComplete 消费修复**：改为消费 Input 组合事件的 e，记录组合状态，阻止组合期间 Enter / 方向键选项操作；组合结束与键盘选项选择各只发一次预期事件。本批不替代后续 AutoComplete 独立完善任务。
- **生成进度与边界**：新增 2 个 demo，总数 325 → 327；已对齐 1052 → 1056（67.0%）、真实深度债 234 → 223、零债务目录 41 → 42。11 项债务减少中，8 项对应新增行为（autoWidth、6 类事件、InputGroup.separate），另 3 项是经验证的原生鼠标事件和已存在 suffixIcon 投影映射修正；defaultValue / inputClass 此前被误列为映射，本批实际补齐。标签 / tips 仍为字符串，图标和 suffix 使用投影，零债务不代表所有 Vue 渲染函数或完整 SSR 已实现。
- **交互与页面验证**：所有前批回归保留并通过；新增受控拒绝、默认值不重写、CVA 禁用/恢复/reset/touched、格式化、加权截断、初始及程序超限/恢复、IME 单次提交、只读/禁用、动态类名、自动宽度（含组合草稿、占位与尺寸）、组合边框/分离间距与独立编辑。真实 CDP 鼠标移动验证宿主 enter / leave 各一次；AutoComplete 验证 IME Enter 不选项、组合结束单次提交、方向键与 Enter 选项提交。Input / AutoComplete / Form 页面探针 issues / badResources 均为空，Input 页面截图已检查。
- **检查结果**：`pnpm verify:session`、`pnpm verify`、完整 `pnpm build`、交互回归、`pnpm check:progress` 和 `git diff --check` 通过，missing 0 / extra 0。保留既有 footer slot、Browserslist、qrcode CommonJS 及首包预算告警（约 799.52 kB）。生成 API / demo 时开发服务可能触发整页重载，最终回归在文件稳定后运行通过。

**接续任务**：第 3 轮 Textarea / Checkbox / Radio / Switch → Form → SelectInput，先核实已有实现。第 3 轮整体与 M2 尚未完成。

### 2026-11-27：第 3 轮 Textarea / Checkbox / Radio / Switch 状态

- **默认值与受控/CVA**：新增 Textarea.defaultValue、Checkbox.defaultChecked、CheckboxGroup.defaultValue、Radio.defaultChecked、RadioGroup.defaultValue、Switch.defaultValue。六个入口复用内部 createControllableState：默认值只初始化一次；绑定值时修改只发提案，父级拒绝后恢复显示；CVA 写值优先于默认值，支持 disable / enable / reset。未设置受控值的输入默认改为 undefined，非受控仍保持原空值/未选中默认行为。使用表单时不同时绑定 value / checked。
- **Textarea**：组合输入保留草稿，结束后统一归一化并去重尾随 input；受控拒绝不遗留原生草稿。maxlength 按 Unicode 码点限制并优先于 maxcharacter，移除原生 maxlength 对 emoji 和 IME 的提前拦截；零上限、计数、超限校验同步。autosize 现在响应程序写值、默认值、草稿与配置变化，关闭时清理行内高度；补 getComputedStyle 环境守卫。keydown / keyup 不再与原生冒泡事件重复触发，禁用下不发键盘输出。
- **Checkbox / Group**：全选只修改可编辑项，保留禁用/只读及当前未渲染项，并遵守 max；达到上限后禁用未选中项。动态 value、checkAll、禁用与只读变化参与组内同步；组 name 下发到原生 input；订阅在成员移除/销毁时释放。原生 change 在内部停止冒泡，组 change 一次编辑只发一次；受控拒绝和 max 拒绝恢复原生 checked / indeterminate。
- **Radio / Group**：组 allowUncheck 实际下发子项；取消选中事件值明确为 undefined。原生 input 承担可聚焦的 radio 语义；组提供 radiogroup 语义和单一 Tab 入口，方向键循环跳过禁用项，Home / End 定位首尾可编辑项。只读阻止原生方向键改值；补 aria-readonly。bridge 将 vendor 的 label:focus-visible 轮廓等价映射到 input 聚焦状态，保留键盘焦点提示；组内焦点移动不误报 touched；背景动画帧去重并在销毁时取消。
- **表单失焦语义**：Checkbox、Radio、Switch 改为失焦通知 touched；组通过焦点离开整组通知。验证 updateOn: 'blur' 编辑时模型不提前提交，离焦后提交；整组内部换焦点保持未 touched。Textarea 保留失焦语义并验证相同流程。
- **Switch 异步拦截**：等待时显示内置 loading 与 aria-busy，重复点击不重复调用 beforeChange；同步 false/抛错、Promise false/拒绝均不切换。值、禁用/加载、customValue、beforeChange、CVA 写值或销毁使旧请求失效；版本检查保证旧请求不会覆盖新请求或清除新请求的等待状态。键盘重复按下不重复切换；CVA 空值归一到自定义未选中值。加载图标补齐 vendor 的 t-icon 类，使用开关的图标尺寸规则，避免继承 Loading 的 36px 默认尺寸。
- **进度与边界**：新增 4 个可操作 demo，共 327 → 331 个；已对齐 1056 → 1062（67.4%）。六项默认值此前误记为 Angular 映射，本批补齐真实功能；真实债务仍为 223，零债务目录仍为 42/73，不将映射修正冒充债务清零。Checkbox / Group 的 lazyLoad 两项继续保留，富内容与完整 SSR/水合等差异不在本批声称完成。
- **交互与页面**：新增默认值不覆盖编辑、受控拒绝、CVA disable / enable / reset / updateOn blur / touched、Unicode / IME、动态 autosize、组全选上限与保护项、动态成员和值、单次 change、allowUncheck、Tab 入口与方向键 / Home / End、焦点轮廓、Switch 同步/异步拒绝及多种失效取消、销毁、防重和旧新请求隔离回归，保留前批全部交互检查并通过。四个页面探针均 issues / badResources 为空；Radio / Switch 截图已检查。
- **验证结果**：`pnpm verify:session`、`pnpm verify`、完整 `pnpm build`、交互回归、`pnpm check:progress` 和 `git diff --check` 通过，missing 0 / extra 0。保留既有 footer slot、Browserslist、qrcode CommonJS 和首包预算告警（约 799.66 kB）。

**接续任务**：第 3 轮 Form → SelectInput → AutoComplete → Tabs.list → Breadcrumb / Steps / Statistic，继续核实已有实现。第 3 轮整体与 M2 尚未完成。

### 2026-11-27：第 3 轮 Form 重置与校验生命周期

- **原生 form id**：id 输入指向实际原生 form，宿主不保留同名 id，动态修改生效；外部 button 的 form 属性可以引用并提交。原生 submit / reset 在内部拦截冒泡，避免同名输出重复通知；reset 阻止浏览器再执行一次默认重置。
- **重置语义**：此前 resetType 虽已登记但始终恢复初值，现接入 empty / initial。empty 将字符串、布尔、数组分别置为 ''、false、[]，数字及对象置为 null；initial 恢复控件首次就绪时的值。初始值在控件就绪微任务捕获，覆盖 ngModel 延迟初始化与动态字段；数组、普通对象和 Date 保存/恢复副本，避免编辑污染初值。重置清除 touched / dirty 和提示，保持禁用状态，输出重置后的字段值；不额外触发 valueChanges 自动校验。
- **禁用所有权**：表单只释放自己持有的禁用锁，预先禁用的控件不会被顺带启用。相同 Angular Control 被多个表单项引用时按 WeakMap 计数，最后一个锁释放后才恢复；成员移除/销毁释放自己的锁。外部 FormGroup.disable/enable 与 t-form.disabled 同时管理同一周期的优先级仍有限制，文档明确建议采用单一来源。
- **规则与提示**：提交检查全部规则，包括配置 blur / change 的规则；交互时仍按 trigger 过滤。显式空 rules 数组可覆盖表单规则。全局正则每次校验重置 lastIndex，非法正则按失败结果返回；whitespace=false 不再被空值短路，自定义 validator 可以检查空值。同步抛错和 Promise 拒绝返回规则失败文案，不产生未处理异常。errorMessage 同时作用于界面和 validateAll / validateField 返回结果。
- **异步失效**：每个 FormItem 的校验有版本控制，后发校验、字段改值/改名、规则变化、clearValidate、重置或销毁使旧结果失效，不覆盖当前界面。过期结果返回 { result: false, stale: true }，明确不能用于提交。重复 submitForm 在等待期间返回 null；字段值、规则、成员或操作版本改变时取消本次提交。validate 回调同步修改字段也不会提交未经校验的新值。失效只忽略返回结果，不主动中止用户自定义请求。
- **动态字段与焦点**：移除成员不再参与取值/校验，新增成员不会随旧提交一并放行；初始重置值按新控件捕获。FormItem 内部输入框到辅助按钮的焦点切换不触发 blur 校验，焦点离开整项才触发。
- **进度与限制**：新增 Form 生命周期 demo，示例 331 → 332；对齐 1062 → 1063（67.4%），真实债务 223 → 222，零债务目录仍为 42/73。id 债务实际实现，resetType 等属于已有登记行为修复。表单级 readonly 仍保留为 1 项真实债务，需要跨控件统一上下文，本批不将它改列映射。每项当前管理首个 Angular 表单控件；errorMessage 仍为统一字符串，scrollToFirstError 仍为布尔，statusIcon 与富内容等既有边界未在本批扩展，不宣称完整上游运行语义或 SSR/水合验收完成。
- **验证结果**：`pnpm verify:session`、`pnpm verify`、完整 `pnpm build`、全部前批及本批交互回归、`pnpm check:progress` 和 `git diff --check` 通过，missing 0 / extra 0。交互覆盖两种 reset、原生 reset/submit 单次输出、外部按钮按 id 提交、ngModel 初值、数组副本、动态字段、禁用所有权及共享锁、trigger/空规则覆盖/全局及非法正则/空值/warning、统一提示、内部换焦点、异步结果乱序/拒绝/清除、重复提交及各类失效。Form 页面 issues / badResources 为空，截图已检查。保留既有 footer slot、Browserslist、qrcode CommonJS 及首包预算告警（约 799.66 kB）。

**接续任务**：Form.readonly 跨控件上下文 → SelectInput → AutoComplete → Tabs.list → Breadcrumb / Steps / Statistic。Form 整体、第 3 轮与 M2 尚未完成。

### 2026-11-28：第 3 轮 Form.readonly

- **上下文与优先级**：新增内部 FORM_READONLY 注入契约及 useFormReadonly，通过最近的 TForm 提供动态只读信号，避免组件反向引用 Form。表单只读与控件本地只读取并集，显式 false 不会解除表单只读；表单 false 不会解除显式 true。程序写值、表单取值、提交、reset 和 Angular Control 的 enabled / disabled 状态不受只读改变。
- **消费范围**：接入 Input、Textarea、InputNumber、RangeInput、TagInput、Checkbox / CheckboxGroup、Radio / RadioGroup、SelectInput、Select、AutoComplete、DateRangePicker 共 13 个现有 readonly 入口，包含直接投影、动态字段和复合控件内部原组件。锁定上游 Switch 使用 useDisabled、不消费 readonly，本库 Switch 保持独立行为；同样不为没有 readonly 语义的控件伪造禁用，也不自动改写原生或第三方 CVA。文档列明支持范围，后续新增只读组件可复用上下文。
- **编辑与显示**：继承后的只读参与原生 readOnly、只读样式、勾选/键盘/全选、输入限制、步进、标签关闭/拖拽和清空判断；隐藏 Select 的不可用关闭图标。Input / Textarea 切到只读时取消组合草稿，RangeInput 恢复受保护侧的展示并清理组合状态，避免只读切换遗留未提交文本。
- **弹层保护**：Select、AutoComplete、SelectInput、DateRangePicker 动态只读或禁用时关闭现有弹层；阻止重新打开、搜索、清空、标签移除与日期提交。SelectInput 的受控可见值也由只读状态约束，不能靠 popupVisible=true 打开只读面板。DateRangePicker 的日期、时间、确认、清空与输入提交均有只读守卫；自定义面板中的业务回调仍由调用方管理。
- **进度与边界**：新增表单只读 demo，示例 332 → 333；对齐 1063 → 1064（67.5%）、真实债务 222 → 221、零债务目录 42 → 43。Form 已登记的 readonly 债务实际实现，保留前批记录的 errorMessage / statusIcon / scrollToFirstError / 富内容等实现边界；零债务不代表完整 Vue 运行语义或 SSR/水合验收完成。
- **验证结果**：`pnpm verify:session`、`pnpm verify`、完整 `pnpm build`、所有前批及新增交互回归、`pnpm check:progress` 与 `git diff --check` 通过，missing 0 / extra 0。新增覆盖 13 个入口的只读编辑保护、本地 true/false 优先级、动态字段、解除恢复、IME 草稿取消、CVA 保持 enabled、程序写值及提交/reset、表单外隔离、Switch 独立行为，以及四类弹层从打开到只读后的实际关闭；受控 popupVisible=true 也不能绕过只读。Form / SelectInput / Select / AutoComplete / DateRangePicker 页面探针 issues / badResources 均为空，Form 截图已检查。保留已有 footer slot、Browserslist、qrcode CommonJS 和首包预算告警（约 799.66 kB）。

**接续任务**：第 3 轮 SelectInput → AutoComplete → Tabs.list → Breadcrumb / Steps / Statistic，第 3 轮整体与 M2 尚未完成。

### 2026-11-28：第 3 轮 SelectInput 配置与状态

- **inputProps**：复用 InputOptions / InputOptionsDirective，将 name、autocomplete、spellCheck、autofocus、长度限制及焦点/键盘/组合输入/onChange 回调接入两种原生编辑区。长度限制由组件处理，不使用原生 maxlength 提前拦截 emoji/IME；maxlength 按码点、maxcharacter 按加权长度，多个限制共同约束，allowInputOverMax 可放行。新增 directive 内部开关默认保留其他消费方原行为。
- **tagInputProps / tagProps**：新增 SelectInputTagInputProps 白名单，支持 inputProps、tagProps、disabled、readonly、onInputChange、onChange，仅 multiple 生效；多选嵌套 inputProps 覆盖共享配置同名键，禁用和只读取所有来源并集。顶层 tagProps 覆盖嵌套默认值，扩展实际接入的 shape、color、title、closable、disabled、onClose；关闭回调、tagChange 与配置回调各按一次编辑通知。选择值、输入文本、显隐、模板和创建流程仍由 SelectInput 管理，不宣称完整 Vue InputProps / TagInputProps 透传。
- **受控与表单**：选择值复用 createControllableState，修复受控 value 被内部修改及 CVA 初次写值被 value 同步覆盖的问题；父级拒绝删除后保留原标签。inputValue 受控值优先，编辑被拒绝时恢复原生文本。CVA reset 清理内部关键字/组合草稿并恢复表单标签，disable/enable 沿用表单禁用并集。单选 clear 仍只清输入文本，多选 clear 同时提案清空标签。
- **IME 与事件**：组合输入期间保留草稿、忽略 IME Enter，结束时统一限制，去重紧接着的同值 input；输入/标签配置回调保留原上下文。paste 阻止同名原生事件冒泡，外部只收到一次 { e, pasteValue }；禁用不发 paste/enter/输入修改。mouseenter / mouseleave 保留宿主原生 MouseEvent（范围包含提示区域），经真实 CDP 鼠标验证各一次，两项旧 D3 记录修正为映射，不计新功能产出。
- **面板与焦点**：Popup 新增 containsTarget / isVisible 查询辅助方法，SelectInput 用本浮层边界判断失焦，不再把任意其它 Popup 当作自身面板。焦点从输入进入自己的面板不触发 touched，离开面板后通知，验证 updateOn: 'blur'。受控 popupVisible 被父级拒绝时恢复实际浮层显示；多选仅在面板确实关闭后按 reserveKeyword 清理关键字，拒绝关闭不误清。disabled / readonly / Form.readonly 继续阻止打开、清空和删除。
- **进度与限制**：新增 1 个 demo，总数 333 → 334；对齐 1064 → 1066（67.6%），真实债务 221 → 217，零债务目录 43 → 44。债务减少包括两项属性实际实现及两项原生鼠标映射校准。保留现有 popupProps 四字段白名单、模板/框架差异和 autoWidth 等既有能力边界；没有引入完整 TagInput 自动创建、排序或上游所有透传键，不把零债务等同于完整 Vue 行为或 SSR/水合验收。
- **验证结果**：`pnpm verify:session`、`pnpm verify`、完整 `pnpm build`、所有前批及新增交互回归、`pnpm check:progress` 和 `git diff --check` 通过，missing 0 / extra 0。新增验证原生属性/动态配置、Unicode 与加权限制、IME 单次提交、paste/enter 单次回调、嵌套配置/禁用只读优先级、标签外观和关闭回调、受控删除/输入/显隐拒绝、关键字保留/清理、默认输入值仅初始化、CVA 禁用/恢复/reset/updateOn blur、本面板与其它浮层的焦点边界、真实鼠标 enter/leave 各一次。SelectInput / Form / Popup 页面探针 issues / badResources 为空，SelectInput 截图已检查。保留已有 footer slot、Browserslist、qrcode CommonJS 及首包预算告警（约 799.96 kB）。

**接续任务**：第 3 轮 AutoComplete → Tabs.list → Breadcrumb / Steps / Statistic，第 3 轮整体与 M2 尚未完成。

### 2026-11-28：第 3 轮 AutoComplete 配置与状态

- **输入与弹层配置**：新增 AutoCompleteInputProps（InputOptions 白名单）及 AutoCompletePopupProps（PopupOptions 排除 trigger / delay），接入原生属性、长度限制、焦点/键盘/组合输入/onChange 回调，以及位置、语义类合并、内层类名、箭头、层级、禁用、关闭销毁和空内容隐藏。显隐与即时焦点反馈由组件管理；popupProps.disabled 仅关闭联想，仍允许编辑。禁用/只读与显式输入、Form.readonly 和 CVA 状态取并集，不接受任意 Vue InputProps / PopupProps 键。
- **受控与表单**：复用 createControllableState，value 修改只发提案，拒绝输入或选择后恢复显示；defaultValue 仅初始化一次。CVA write/reset 清理活动候选、弹层和组合状态，disable / enable 可恢复；选择不提前触发 touched，焦点进入自己的辅助面板不提交 updateOn: 'blur'，离开整个组件才提交。
- **键盘与生命周期**：活动项改用 null 哨兵，空字符串候选不再被默认选中；动态移除活动项后 Enter 不选择旧数据，选择后与关闭后的 Enter 不重复提交。Esc 清空活动项并关闭，自定义触发器支持方向键与 Enter。原生输入补 combobox / listbox / option 语义和展开、控制、活动后代关联；宽度观察器随触发器生命周期清理。受控组合输入事件使用 Input 携带的最终文本，避免父级信号尚未回传时输出旧值。
- **边界与进度**：锁定上游声明但未消费 textareaProps，继续保留该项真实债务；filter 返回 Promise 仍按上游真值处理，不冒充异步过滤。远程请求通过 valueChange 更新 options，由调用方处理取消/乱序。新增 1 个 demo，总数 334 → 335；对齐 1066 → 1068（67.8%），真实债务 217 → 215，零债务目录仍为 44/73。
- **验证结果**：`pnpm verify:session`、`pnpm verify`、完整 `pnpm build`、所有前批及新增交互回归通过，missing 0 / extra 0。新增覆盖原生属性/Unicode 限制、IME 单次回调、受控输入及选择拒绝、默认值不重写、动态候选/空字符串、方向键/Enter/Esc/ARIA、自定义触发器、配置类名/箭头/层级/销毁、禁用只读、CVA 失焦提交/reset/禁用恢复。AutoComplete / Form / Input / Popup 页面探针 issues / badResources 均为空，AutoComplete 截图已检查。保留既有 footer slot、Browserslist、qrcode CommonJS 及首包预算告警（约 799.96 kB）。API / demo / progress 已生成同步。

**接续任务**：第 3 轮 Tabs.list → Breadcrumb / Steps / Statistic，第 3 轮整体与 M2 尚未完成。

### 2026-11-28：第 3 轮 Tabs.list

- **数据驱动**：新增公开 TabsListItem 和 list，沿用锁定上游规则：非空数据优先于投影，空数组回退到 t-tab-panel。列表生成真实 TTabPanel，复用选择、关闭、拖拽、导航滚动及面板生命周期；不复制内容 DOM。支持 value、label、panel、default、disabled、removable、draggable、lazy、destroyOnHide 和单项 onRemove；default 优先于 panel，标题和内容使用 Content 字符串/模板，字符串按文本插值，不执行 Vue 渲染函数。TabPanel 同时开放模板 label 和显式 panel 内容。
- **状态与生命周期**：使用 createControllableState，defaultValue 只初始化一次，受控拒绝保持原面板。稳定且唯一的 value 用于跟踪数据，重排保留原面板实例与模板内部状态；省略 value 使用下标，文档明确不适合可重排数据。数据模板实际验证首次激活创建、隐藏保留和隐藏销毁/重建；投影子组件仍由 Angular 创建，不把投影的条件展示宣称为延迟构造。失效激活值不自动跳转；删除当前项后的替代值由调用方决定。
- **交互与无障碍**：导航增加 tablist / tab / tabpanel、选中/禁用/方向及双向 id 关联、单一 Tab 入口；方向键按横纵方向切换并跳过禁用项，Home / End、Enter / 空格和 Delete 可操作。键盘关闭后将焦点移到保留项或邻近可用项；remove.e 因键盘关闭扩展为 MouseEvent | KeyboardEvent。add / remove / dragSortChange 仍只通知调用方维护数据，单项关闭回调各一次。拖拽保留源面板身份，动态删除源项、全局禁用、源不可拖拽或目标禁用时不发排序事件。
- **导航关联修复**：动态导航和上下位置切换后重新绑定尺寸观察器，观察页签尺寸以响应模板标题变化，销毁时断开。截图检查发现原有内联 SVG 未使用 vendor 图标类，导致关闭图标压缩不可见及操作图标偏大；补 t-icon 使用原尺寸规则，无新增样式覆盖。
- **生成进度**：新增 1 个含状态计数的 demo，示例 335 → 336；对齐 1068 → 1069（67.8%）、真实债务 215 → 214、零债务目录 44 → 45。Tabs 已登记债务为 0，仍保留 Angular 事件/模型映射与上述模板/投影边界，不代表完整 Vue 行为、SSR 或水合验收完成。
- **验证结果**：`pnpm verify:session`、`pnpm verify`、完整 `pnpm build`、全部前批及新增交互回归、`pnpm check:progress`、`git diff --check` 通过，missing 0 / extra 0。覆盖投影回退、模板标题/内容及文本转义、三种生命周期、重排保留实例、受控拒绝/默认值仅初始化、数值/字符串/空字符串/下标取值、失效值、横纵方向键与 ARIA、增删和单项回调、排序载荷与动态失效保护；真实 CDP 鼠标点击验证可见关闭图标仅通知一次。Tabs 页面 issues / badResources 为空，最终截图已检查。保留既有 footer slot、Browserslist、qrcode CommonJS 和首包预算告警（约 799.96 kB）。

**接续任务**：第 3 轮 Breadcrumb → Steps → Statistic，第 3 轮整体与 M2 尚未完成。

### 2026-11-28：第 3 轮 Breadcrumb 折叠与提示

- **折叠契约**：新增 maxItems、itemsBeforeCollapse、itemsAfterCollapse、ellipsis；阈值和前后保留数均为正数、总项数超过阈值且前后总数小于总项数时才折叠。对小数向下取整，未设置、0、负数和非有限值不折叠；maxItems 是触发阈值，不保证最终含省略号的数量不超过阈值。options 排在投影项之前，共同参与计算，校准此前两者顺序不一致的问题。
- **原组件与访问入口**：默认省略号使用 Popup 打开隐藏路径，DomPortal 移动原面包屑宿主，保留链接、投影、宿主事件与内部按钮状态，关闭后不复制/销毁原组件；取消折叠恢复原位，动态删除与父级销毁时清理 Portal。仅通过 bridge 补原宿主在导航内隐藏和弹层内纵向布局规则。锁定上游默认只显示省略图标，本库弹层属于补充的可访问入口，不宣称完全复刻该版本运行行为。
- **模板与点击**：ellipsis 支持字符串或模板，模板上下文为 items / separator；数据项描述保留配置回调，投影文字使用实时测量文本描述，原交互内容仍通过默认弹层访问。options 新增 onClick(MouseEvent)，可 preventDefault 取消导航；禁用项阻止原生链接与宿主回调，投影内业务控件的禁用仍由调用方管理。链接 target 保留，_blank 添加 rel；显式空 content 不再错误回退到投影。
- **提示与无障碍**：对实际溢出文本启用 Tooltip，ResizeObserver / MutationObserver 跟踪宽度和文字变化，销毁时断开；提示使用纯文本，不复制交互模板，折叠弹层关闭时同步关闭子项提示。面包屑增加 navigation 语义，最后一项 aria-current；省略触发器支持 Enter / 空格、方向下键进入，弹层方向键及 Home / End 移动焦点，Esc 关闭并返回触发器，焦点离开本弹层时关闭。实例使用独立 id 和自己的 Popup 边界。
- **进度与边界**：新增 1 个 demo，示例 336 → 337；对齐 1069 → 1073（68.1%）、真实债务 214 → 210，零债务目录仍为 45/73。保留 to / replace / router 三项路由整合债务，不以 href 或原生点击映射冒充 Router 实现；SSR / 水合仍待后续验收。
- **验证结果**：`pnpm verify:session`、`pnpm verify`、完整 `pnpm build`、全部前批及新增交互回归、`pnpm check:progress`、`git diff --check` 通过，missing 0 / extra 0。新增覆盖折叠阈值/前后数量/非法及小数参数、自定义上下文、混合来源顺序、原宿主/按钮/事件保留、动态文字和宽度、取消折叠恢复、投影删除与整组销毁、禁用链接与回调、target/rel、键盘进入/移动/Esc/焦点恢复；真实 CDP 鼠标验证省略触发、隐藏链接单次回调、取消导航及外部点击关闭。Breadcrumb 页面 issues / badResources 为空，截图已检查。保留既有 footer slot、Browserslist、qrcode CommonJS 及首包预算告警（约 800.20 kB）。

**接续任务**：第 3 轮 Steps → Statistic，第 3 轮整体与 M2 尚未完成。

### 2026-11-28：第 3 轮 Steps 逆序与状态

- **逆序与原实例**：新增 sequence（positive / reverse）及公开 StepSequence，区分原流程顺序和显示顺序；步骤取值、默认下标及序号保持原流程含义，完成状态不随显示反转。渲染后通过 Renderer2 移动原宿主，使真实 DOM、键盘焦点顺序和 vendor 的 :last-child / 连接线规则一致，不通过 CSS order 伪造逆序，不复制投影或重建模板。移动期间保留并恢复原焦点，无新增样式覆盖。动态增删或重排后重新读取最新逻辑查询，避免重排已移除的旧节点。
- **数据来源与状态**：沿用上游非空 options 优先、空数组回退投影的规则；数据项按稳定 value 或原对象身份跟踪，不修改调用方数组。复用 createControllableState，defaultCurrent 只初始化一次，受控点击只发提案，父级拒绝时保留原状态。每次重新建立严格类型 Map，区分数值 0 / 字符串 0 并清理已删除项；显式 status 优先于 FINISH，FINISH 优先于自动下标/取值判断，失效 current 不自动跳首项。
- **事件与只读**：保留 currentChange 值事件用于双向绑定，新增 change({ current, previous, e }) 完整上下文，覆盖鼠标及键盘；previous 在发送提案前捕获，受控拒绝仍报告实际前值。父容器和子项共同保护 readonly / process，重复选择不输出。程序设置 current 不被只读阻止，Steps 不作为 CVA 表单输入。
- **图标与无障碍**：修复容器强制 default 主题后子项仍读取原 dot 主题的问题，统一读取 effectiveTheme；icon=true 显示默认图标、false 隐藏、文本或模板自定义，任一显式 icon 都按上游触发统一 default 主题。显式空 content 不回退到投影。增加 list / listitem、显示位置/总数、aria-current=step 和操作禁用语义；可操作项支持 Tab、Enter / 空格，按横纵显示方向的箭头及 Home / End 移动焦点，跳过 process 项，模板内部控件的键盘事件不冒充步骤操作。
- **生成进度与边界**：新增 1 个含独立计数器的 demo，示例 337 → 338；对齐 1073 → 1074（68.1%）、真实债务 210 → 209、零债务目录 45 → 46。Steps 已登记债务为 0，仍保留模型/事件/投影映射，不代表完整 Vue 渲染函数或 SSR / 水合验收；渲染后的宿主移动尚未作为完整 SSR 支持发布。
- **验证结果**：`pnpm verify:session`、`pnpm verify`、完整 `pnpm build`、所有前批及新增交互回归、`pnpm check:progress`、`git diff --check` 通过，missing 0 / extra 0。新增覆盖两种来源的实际 DOM 逆序/原序号、实例与计数/焦点保留、尾项 flex 和连接线、横向箭头旋转/纵向点状虚线、受控拒绝/默认值仅初始化、显式状态/FINISH/失效值、数值与字符串键/隐式下标、完整事件前值/触发上下文、键盘/只读/当前项保护、主题及图标优先级、动态插入/删除与 options 清空回退/恢复。Steps 页面 issues / badResources 为空，截图已检查。保留既有 footer slot、Browserslist、qrcode CommonJS 及首包预算告警（约 800.20 kB）。

**接续任务**：第 3 轮 Statistic；第 3 轮整体与 M2 尚未完成。

### 2026-11-28：第 3 轮 Statistic 数值动画

- **动画能力**：新增公开 StatisticAnimation（duration 毫秒 / valueFrom）、animation、animationStart 和实例 start()。使用 requestAnimationFrame 时间戳及四次缓出曲线，不引入通用 tween 依赖；动画只改变展示值，不改写 value。初次配置动画但不自动播放时显示 valueFrom，start() 从配置起点重播，结束精确落到目标。加载骨架仅控制显示，后台动画继续。
- **生命周期与边界**：目标/配置/自动开关变化时取消旧帧，自动开启时播放新目标，关闭时显示目标；重复 start() 只保留最新一轮，generation 保护已排队旧回调，销毁取消帧且之后调用无效。未配置、起止相同、非正/非有限时长、非有限起点或目标、无浏览器 rAF 或系统减少动态效果时直接显示目标。关闭/动态配置取消语义属于本库明确的生命周期约定，不复制锁定上游的旧 tween 残留。未设置 value 回退 0，非有限目标只展示、不做插值。
- **精度与格式**：中间值按显式小数位或目标精度舍入，科学计数法计算指数后的实际精度，最终值不因动画舍入改变。decimalPlaces 有限值统一限制在 0～20 并截为整数，避免负数或超大位数抛出 RangeError；非有限小数配置按缺省处理。format 接收每帧展示值，覆盖分组/小数格式，其他情况保持现有运行环境的区域格式。富内容模板检测复用共享工具。
- **生成进度与轮次交接**：新增 1 个自动/手动/动态销毁 demo，示例 338 → 339；对齐 1074 → 1076（68.3%）、真实债务 209 → 207、零债务目录 46 → 47。Statistic 已登记债务为 0；第 3 轮顺序任务至此走完，但 Breadcrumb 路由整合、AutoComplete.textareaProps、Checkbox.lazyLoad 及 SSR / 水合、国际化等后续任务继续保留，M2 仍需第 4 轮弹层与反馈验收，不将生成零债务等同于完整发布验收。
- **验证结果**：`pnpm verify:session`、`pnpm verify`、完整 `pnpm build`、全部前批及新增交互回归通过，missing 0 / extra 0。新增覆盖真实自动播放落点、手动起点/中间缓出值/精确结束、重复启动和已取消旧回调、负数下降、新目标/配置切换/自动关闭取消、加载切换、无配置/起止相同/非法时长与非有限值、销毁后回调和调用、科学计数精度、非法小数位保护、自定义分组及逐帧 format 优先、减少动态效果和无 rAF 环境。可控帧调度仅作用于独立测试页面中的动画回调，并保留 Angular 原有调度；真实播放另行验证。Statistic 页面 issues / badResources 为空，截图已检查；生成文件稳定后重跑最终回归通过。保留既有 footer slot、Browserslist、qrcode CommonJS 及首包预算告警（约 800.20 kB）。

**接续任务**：第 4 轮 Popup → Loading → Message / Notification；先核实 Popup 受控/默认显隐、挂载、样式和生命周期的真实缺口，再推进上层反馈组件。

### 2026-11-28：第 4 轮 Popup 显隐与生命周期首批

- **真实默认值与受控**：新增 defaultVisible，复用 createControllableState 仅初始化一次，纠正此前把受控 visible 当作默认值等价映射的记录。用户触发和 show / hide / toggle 在受控下只发修改提案，拒绝后保持实际显隐；程序输入同步不输出 visibleChange，重复同值操作不重复通知。保留布尔 visibleChange 双向绑定，新增 Angular 专有 visibleChangeContext({ visible, trigger, e })，保留本库现有 hover / click / focus / api / outside / escape 等来源字符串，不伪造完全相同的 Vue 回调参数。
- **生命周期修复**：渲染就绪后再挂载 CDK 浮层；动态禁用关闭实际显示、取消延迟且阻止打开，但不修改请求的受控/非受控状态，解除禁用后按当前请求恢复。触发模式/延迟变化取消旧计时，关闭取消底部回调并清理指针状态，销毁移除文档监听器、延迟任务和 Overlay；销毁后实例方法不再创建浮层。文档事件使用宿主 ownerDocument。focus 触发的输入→本面板不误关，面板→外部补焦点离开处理。
- **样式与查询**：新增 overlayStyle / overlayInnerStyle（对象或函数），分别绑定 .t-popup / .t-popup__content，NgStyle 替换会删除旧属性；函数接收解析后的真实触发节点与内容节点，每次打开、配置变化或 update() 时重新计算。支持 NgStyle 的带单位键，不宣称数字值自动等同上游任意 Styles。新增 getOverlay()、getOverlayState() 和 update()，仍使用原 CDK 定位，不提供伪造的 getPopper() 实例；复合组件 PopupOptions 保持既有白名单，不自动承诺新样式已透传。
- **滚动与空态**：内容节点真实 scroll 输出 { e: Event }，依据锁定上游运行时修正类型声明中 WheelEvent 的误导；滚到底仅在有可滚动溢出时 100ms 去抖，重复到底事件合并、离开底部/关闭/销毁取消。hideEmptyPopup 在请求显示但文本为空时隐藏实际浮层并移除外部监听，内容到达后按请求显示；文本清空重新隐藏，不把默认箭头当内容。
- **生成进度与余项**：新增 1 个 demo，总数 339 → 340；对齐 1076 → 1079（68.5%）、真实债务 207 → 203，零债务目录仍为 47/73。债务减少是两项样式与两项滚动事件实际实现；defaultVisible 原先被列为映射，本批补齐真实行为。保留 attach / triggerElement / popperOptions 三项债务，嵌套焦点栈、完整 SSR / 水合仍待后续，第 4 轮及 M2 尚未完成。
- **验证结果**：`pnpm verify:session`、`pnpm verify`、完整 `pnpm build`、全部前批及新增交互回归、`pnpm check:progress`、`git diff --check` 通过，missing 0 / extra 0。覆盖默认值仅初始化/受控优先、拒绝开关/程序同步/重复通知、上下文、样式函数节点与动态属性清理、原生滚动输出次数与原事件一致/到底去抖/关闭取消、关闭保留与销毁、禁用恢复/延迟取消/触发方式变化、面板内外焦点、动态空文本显隐、销毁后计时器/文档监听清理及实例方法无效。Popup / SelectInput / AutoComplete / Breadcrumb 页面 issues / badResources 均为空，Popup 截图已检查。页面探针会复用已有 CDP 页面，最终按交互回归→页面探针串行运行通过。保留既有 footer slot、Browserslist、qrcode CommonJS 及首包预算告警（约 805.67 kB）。

**接续任务**：Popup 挂载点 / 独立触发元素 / 定位配置评估 → Loading → Message / Notification，按共享能力逐批验收。

### 2026-11-28：第 4 轮 Popup 挂载点与独立触发器

- **挂载契约**：新增 PopupAttachNode / attach，支持 CSS 选择器、HTMLElement、返回节点或选择器的函数；未设置或 body / documentElement 使用默认 CDK 容器，无效选择器、未连接/跨文档节点回退默认。每实例创建独立容器并只移动自己的 OverlayRef.hostElement，不移动共享 OverlayContainer，不修改调用方挂载节点样式；动态切换保留原浮层、投影事件、输入草稿、计数与焦点，移除销毁实例时清理容器，不删除调用方节点。
- **定位与限制**：独立容器保持 CDK 使用的视口坐标，测量并抵消挂载祖先的平移和正向轴对齐缩放；document capture scroll 与窗口 resize 更新位置，关闭/销毁解绑。实测普通、translate + scale(0.8) 容器及容器滚动后对齐误差小于 2px。原挂载目标的 overflow 裁剪/层叠上下文仍生效；旋转、倾斜、负缩放、透视暂不支持，不宣传任意 CSS transform 均已兼容。函数每次打开或 update() 重新解析。
- **触发器契约**：新增 PopupTriggerElement / triggerElement，字符串按锁定上游作为外部选择器，模板替换默认投影；缺省仍使用原投影。Renderer2 监听外部触发器的 hover / click / focus / mousedown / context-menu，切换和销毁解除旧监听；外部节点保持原位与所有权，模板动态绑定继续工作。定位、样式回调、外部点击和焦点边界统一使用真实触发器，不把整个 Popup 宿主误作外部触发区域。
- **动态恢复**：外部触发器缺失或选择器非法时保持请求但关闭实际浮层，不在无效锚点上定位；节点之后出现或同选择器替换后可用 update() / show() 重新解析，旧节点点击不再影响实例。update() 可恢复缺失节点后的实际显示。挂载切换期间保护面板焦点，避免移动原节点造成 focus 触发器误关。
- **进度与余项**：新增 1 个 demo，示例 340 → 341；已对齐 1079 → 1081（68.6%）、真实债务 203 → 201，零债务目录仍为 47/73。Popup 债务 3 → 1，保留 popperOptions，不伪造 getPopper()；复合组件 PopupOptions 未接入新字段，保持类型白名单，不静默接收后忽略。第 4 轮、M2 和完整 SSR / 水合验收仍未完成。
- **验证结果**：`pnpm verify:session`、`pnpm verify`、完整 `pnpm build`、全部前批及本批交互回归、`pnpm check:progress`、`git diff --check` 通过，missing 0 / extra 0。新增覆盖选择器/元素/函数挂载、缺失/非法/未连接回退、平移缩放与滚动实测坐标、实例隔离、动态挂载保留原节点/草稿/计数/焦点、关闭保留及销毁重建、外部触发器切换与旧节点解绑、focus 面板边界/context-menu、模板更新/投影回退、缺失节点恢复/同选择器替换、原目标样式和节点所有权、销毁后独立容器/外部监听清理及实例方法无效。Popup / SelectInput / AutoComplete / Breadcrumb 页面 issues / badResources 均为空，Popup 截图已检查；页面探针在交互回归后串行执行。保留既有 footer slot、Browserslist、qrcode CommonJS 及首包预算告警（约 805.67 kB）。

**接续任务**：Popup 定位配置评估 → Loading → Message / Notification；先决定 CDK 下可兑现的定位配置契约，再推进上层组件。

### 2026-11-28：第 4 轮 Popup 定位配置白名单

- **实际配置**：新增公开 PopupPopperOptions / PopupPopperModifier / PopupPopperPlacement 和 popperOptions。沿用锁定上游位置覆盖优先级，placement 支持 Popper 的 start / end 拼写；offset 支持数字 [skidding, distance]，四侧按方向计算正负距离；flip 支持 enabled 和 fallbackPlacements，默认镜像候选，空数组/false 只保留首选；preventOverflow 映射 CDK 视口推移与统一 padding，启用缺省边距 4px。同名 modifier 最后一项生效，不修改传入数组，数值非有限时使用缺省，padding 不能为负。
- **共享定位与实例**：connectPopup 增加可选配置，未传时 Tooltip 和既有 Popup 消费方保持原默认定位；传配置后关闭弹层尺寸自动收缩，保持偏移/溢出行为可预期。位置和配置动态变化会重建定位策略，实际生效方向通过 data-popper-placement 反馈，内容宿主及计数保留；移除配置恢复默认位置和偏移。未伪造 Popper 实例，不提供 getPopper()。
- **明确限制**：这是 CDK 下可兑现的类型白名单，不是完整 Popper 配置。仍不支持 auto、strategy、任意 modifier/phase/fn、偏移函数、自定义 boundary、分侧 padding、tether、mainAxis/altAxis、arrow 插件及生命周期回调；preventOverflow 遵循 CDK 推移算法，不承诺与 Popper 像素相同。未给复合组件 PopupOptions 扩散新配置。沿用前批挂载变换、模板与完整 SSR / 水合边界。
- **生成进度**：新增 1 个可操作 demo，总数 341 → 342；对齐 1081 → 1082（68.7%）、真实债务 201 → 200、零债务目录 48/73。Popup 已登记属性债务为 0，仅表示顶层属性及上述有限子集已接入，不能解读为支持所有 Popper 嵌套字段。第 4 轮及 M2 仍待反馈组件和跨组件验收。
- **验证结果**：`pnpm verify:session`、`pnpm verify`、完整 `pnpm build`、全部既有及新增交互回归、`pnpm check:progress`、`git diff --check` 通过，missing 0 / extra 0。实测四侧偏移和位置覆盖误差小于 2px，验证同名覆盖/disabled/非法数值恢复、视口边缘翻转/禁止翻转/空候选、16px 视口推移与关闭保护允许溢出、移除配置恢复默认并保留原内容和计数。打包检出 Array.at 超出库目标后改兼容写法，最终完整构建和回归重新通过。Popup / Tooltip / SelectInput / AutoComplete 页面 issues / badResources 为空，Popup 截图已检查。保留既有 footer slot、Browserslist、qrcode CommonJS 及首包预算告警（约 805.67 kB）。

**接续任务**：第 4 轮 Loading → Message / Notification → Dialog → Drawer → ImageViewer，先核实已有实现，再分批完善。

### 2026-11-28：第 4 轮 Loading 内容、挂载与服务清理

- **内容与图标**：新增 content、indicator、attach 和公开 LoadingContent / LoadingAttachNode / LoadingServiceOptions。content 支持字符串或模板，显式空串同样覆盖默认投影；默认 ng-content 常驻，加载切换、延迟及显式内容切换保留原业务节点、输入草稿与事件。indicator 支持默认图标、隐藏、字符串和模板，text 扩展为字符串或模板，size 支持 CSS 尺寸；修复全屏模式未应用预设尺寸与继承色的问题。包裹区域使用 aria-busy，加载标识使用 status，不自动禁用业务控件或接管业务焦点。
- **挂载与所有权**：沿用全屏 → 内容包裹 → 指定挂载 → 行内的优先级。attach 支持选择器、节点及函数，非法/缺失/未连接/跨文档或自身后代目标回退本地，update() 重新解析目标。每实例创建独立 Portal 容器，切换与销毁移除自有容器；静态局部目标按引用计数添加 vendor relative 类，保留原定位及外部同名类，不移除调用方节点。包裹/挂载模式使用 vendor full 与 overlay 类，无新增样式覆盖。
- **服务与生命周期**：hideAll 改为销毁本服务持有的 Angular 实例，修复此前只移除 DOM 导致视图、延迟和滚动锁残留，并避免删除组件式 Loading。hide 幂等，服务销毁清理所有自有实例，false 返回空实例；延迟关闭/销毁取消计时，多实例 body 滚动锁及外部锁所有权保留。服务扩展配置与 Button / Card 原 LoadingOptions 白名单分开，未接入的复合组件字段不静默承诺透传。
- **生成进度与边界**：示例 342 → 343；对齐 1082 → 1085（68.8%）、真实深度债 200 → 197、零债务目录 48 → 49。Loading 已登记债务为 0（default 映射 ng-content）；切换挂载点可重建加载标识，业务投影常驻。全屏仍遵循 CSS fixed，transform 祖先可能改变包含块；全局配置合并、完整 SSR / 水合及跨组件反馈验收仍未完成，第 4 轮与 M2 尚未完成。
- **验证结果**：`pnpm verify:session`、`pnpm verify`、完整 `pnpm build`、全部前批及新增交互回归、`pnpm check:progress`、`git diff --check` 通过，missing 0 / extra 0。覆盖业务节点/草稿/计数保留、显式模板/空串/转义优先、动态图标/文字/CSS 尺寸/遮罩、延迟取消与非法值、选择器/节点/函数/无效及自身目标回退、update 重解析、内容优先、共享挂载定位类及原类所有权、服务视图数量恢复/重复 hide/hideAll 隔离、多个全屏/外部滚动锁与销毁后无延迟残留。Button/Card 既有加载回归通过；Loading / Button / Card 页面 issues / badResources 为空，Loading 截图已检查。构建生成 API 触发 HMR 后，待稳定重新跑最终交互回归通过；最终重新生成 progress 并校验。保留既有 footer slot、Browserslist、qrcode CommonJS 及首包预算告警（约 805.51 kB）。

**接续任务**：第 4 轮 Message / Notification → Dialog → Drawer → ImageViewer，先核实服务实例、计时器、挂载和关闭回调的生命周期。

### 2026-11-28：示例控件统一与 Message / Notification 内容和生命周期

- **用户反馈与演示约定**：后续文档演示优先使用库内组件。本批把 Loading / Popup / Steps / Breadcrumb / Slider / SelectInput / AutoComplete 的示例原生按钮统一换为 TButton，Loading 草稿框换为带 label 的 TInput；保留业务计数、事件与禁用输入。焦点和定位回归改为操作内部真实按钮，外部触发器选择器同步指向实际按钮，不通过给未样式化 HTML 控件补颜色冒充组件。
- **模板能力**：Message.content / icon / closeBtn、Notification.title / content / footer / icon / closeBtn 支持字符串或 TemplateRef，公开 MessageContent / NotificationContent；图标/关闭的布尔值继续控制内置内容。补 Notification.ng-content 默认内容，显式空串抑制投影，切换时隐藏保留投影；内容按 Angular 文本转义，不注入 HTML。新增两个包含 TButton 的可操作 demo，覆盖实时绑定、独立计数与局部服务销毁。
- **计时和组件关闭**：共享反馈生命周期处理，正且有限的 duration 才计时；hover 暂停，离开后按完整时长重新计时，改时长重启，关闭与销毁清理计时任务。组件关闭只生效一次并隐藏自身，重新显示需重建；到时输出独立 durationEnd 后输出 close，点击/键盘关闭输出 closeBtnClick 后输出 close，回调内销毁则停止后续组件输出。关闭入口有 role / tabindex 并支持 Enter / 空格，消息区域提供 status 语义。
- **服务清理和配置**：手动、按钮、到时、closeAll、服务销毁共用幂等结束路径；先解除订阅和销毁 Angular 视图，再释放空容器并调用 onClose，旧句柄不重复销毁。closeAll 仅处理调用时快照，关闭回调创建的新消息保留，销毁后的服务不再创建实例；各服务只清理自有容器。单次配置与注入默认配置全字段合并，显式 false / 空串保留；Message.loading 不再用默认参数 0 覆盖调用方 duration 配置；补 Notification.offset 实际样式。Message 服务 onClose 保留可选上下文，Notification 服务 onClose 按上游不带参数；两个组件继续保留本库 close 上下文。
- **生成进度和边界**：示例 343 → 345；对齐仍为 1085/1576（68.8%），深度债 197 → 195，零债务目录 49 → 51。两个 onDurationEnd 原登记为到时 close 替代，本批改为独立事件的 Angular 映射，所以债务减少而对齐属性数不变。生成零债务只覆盖所登记组件接口，不代表完整服务 API；attach / style、容器不同 zIndex 隔离、运行时 config()、上游 Promise 返回值、退出动画、完整 SSR / 水合与嵌套焦点管理仍待后续。第 4 轮及 M2 未完成。
- **验证结果**：`pnpm verify:session`、`pnpm verify`、完整 `pnpm build`、全部前批及新增交互回归、`pnpm check:progress`、`git diff --check` 通过，missing 0 / extra 0。回归包括换用 TButton 后的真实焦点/定位/业务计数、模板内容实时更新及按钮身份保留、自定义图标/关闭/标题/底部、字符串转义与通知投影优先级、键盘和鼠标关闭、不同来源回调顺序/次数、hover 暂停/完整重计时、改时长/0/非有限值/关闭和销毁取消计时、旧句柄和重复 closeAll、关闭回调创建新消息及回调内 closeAll、全局配置合并/显式 false、两种 offset 单位、loading 显式时长、服务作用域销毁/销毁后空句柄与 ApplicationRef 视图数量恢复。Loading / Popup / Steps / Breadcrumb / Slider / SelectInput / AutoComplete / Message / Notification 页面 issues / badResources 均为空，Loading / Message / Notification 截图已检查。保留既有 footer slot、Browserslist、qrcode CommonJS 及首包预算告警（约 805.55 kB）。

**接续任务**：Message / Notification 自定义挂载与容器隔离 → Dialog → Drawer → ImageViewer；先完善反馈服务的挂载和多容器所有权，再进入对话框。

### 2026-11-28：第 4 轮 Message / Notification 挂载与容器隔离，复核 Card 后续位置

- **挂载与容器**：MessageOptions / NotificationOptions 新增 attach 与 style，公开各自 AttachNode / Style 类型。attach 支持选择器、HTMLElement 或函数，每次创建解析为真实节点；非法/缺失/未连接/跨文档目标、反馈容器内部目标、html 及抛错函数回退 body。列表保持锁定上游的 vendor fixed 定位，挂载本身不设置目标 position 或修改样式，transform / overflow / 层叠上下文仍遵循浏览器规则。不同服务分别管理容器，同一服务按实际目标、位置、zIndex 分组；Notification 的边缘距离也参与分组。保留显式 zIndex=0，非有限层级回退 6000。
- **精确释放**：提炼仅供两个真实服务消费的 FeedbackContainers，每次获取保存容器记录并计数，关闭只释放原记录，最后一条关闭后移除自有容器。容器被外部移除或同选择器对应元素被替换时，后续创建使用新记录，旧句柄不删除新记录；相同目标上的另一服务不受 closeAll / 销毁影响。已有实例不自动迁移，调用方移除目标也不自动销毁实例，仍需手动关闭或销毁服务作用域。动态组件宿主通过目标 ownerDocument 创建，未宣称完整 SSR 支持。
- **样式与偏移校准**：style 作用在每条消息/通知上，Message 接受对象，Notification 还接受 CSS 文本；对象支持 camelCase、CSS 属性名及变量，长度需带单位字符串，数字用于无单位属性，空值/非有限数字忽略，不修改调用方对象。Message.offset 继续是每条消息的 left/top 位移，显式 style 优先。依据锁定上游 NotificationList 修正前批 offset：现在是容器到 placement 对应边缘的距离，top-right 使用 right/top，bottom-left 使用 left/bottom，数字转像素；不再按每条通知 left/top 位移处理，文档和回归已同步。
- **Card 位置答复与补验计划**：第 2 轮既定 loadingProps 批次已完成；现有 Card 23/25 属性加两项 ng-content 映射，登记债务为 0。本次只核实源码与锁定上游并记录缺口，不计作 Card 功能完成；loading 模板联合类型、动态主体空态、共享 Loading 包裹/遮罩及明确白名单需在当前挂载批次后、Dialog 前补验，详见第 3 节 Card 清单。Card 文档增加当前限制，后续按此清单实施。
- **生成进度与余项**：新增两个使用 TCard / TInput / TButton 的可操作演示，示例 345 → 347。组件接口统计仍为 1085/1576（68.8%）、深度债 195、零登记债务目录 51/73；本批完善服务选项，不将组件属性统计冒充服务能力覆盖率。运行时 config()、上游 Promise 返回值、退出动画、完整 SSR / 水合和嵌套焦点验收继续保留，第 4 轮及 M2 尚未完成。
- **验证结果**：`pnpm verify:session`、`pnpm verify`、完整 `pnpm build`、最终文档站生产构建、全部既有与新增交互回归、`pnpm check:progress`、`git diff --check` 通过，missing 0 / extra 0。新增覆盖选择器/元素/函数解析后同目标复用、默认配置挂载/样式、不同目标/placement/zIndex（含 0 与非有限值）分组、Notification 四角边距隔离、Message 位移及 style 优先级、CSS 文本/对象/变量、模板中 TButton/TInput 的事件/原节点/草稿保留、非法/跨文档/内部目标/抛错函数回退、函数每次创建解析、其他服务所有权、作用域销毁释放挂载容器、外部移除容器及替换目标后旧记录精确释放、全部视图恢复。真实计时重启测试扩大时长余量，避免并行构建负载让短计时器先于断言到期，稳定后的最终回归通过。Message / Notification / Card / Loading 页面 issues / badResources 为空，新增演示截图已检查。保留既有 footer slot、Browserslist、qrcode CommonJS 及首包预算告警（约 805.55 kB）。

**接续任务**：Card 共享 Loading 复核 → Dialog → Drawer → ImageViewer；先按第 3 节清单补 Card，再进入对话框生命周期与焦点。

### 2026-11-28：第 4 轮 Card 加载模板、动态主体与遮罩组合

- **加载模板**：公开 CardLoading（boolean / TemplateRef）并保留静态布尔属性转换。布尔加载使用共享 TLoading 包裹主体；自定义模板立即替换整卡可见结构，隐藏但不销毁原头部/封面/主体/底部，移除组件自身的卡片样式类，保留调用方宿主样式。关闭/替换模板销毁模板视图，恢复正常卡片沿用原业务实例。模板模式不消费默认加载的 delay / fullscreen，焦点与高度由调用方管理，不承诺模板切换时自动恢复焦点。
- **默认遮罩与业务状态**：TLoading 与主体槽常驻，取消原先加载时隐藏主体、只显示图标的结构；遮罩覆盖主体及 padding，普通加载切换不重建或移动业务节点，不改变卡片高度，保留输入草稿和原焦点。头部和底部仍可操作，宿主 aria-busy 反映加载请求；默认遮罩不替代业务禁用或键盘焦点策略。delay、showOverlay、fullscreen、滚动锁及销毁清理交给共享 Loading。
- **动态主体与白名单**：用 afterRenderEffect 初始化探针并用所属文档的 MutationObserver 观察子节点及文本，元素或非空文本才显示未加载主体，动态清空恢复隐藏，空主体加载仍显示加载区域，销毁断开观察。CardLoadingOptions 在原 LoadingOptions 上增加 indicator，text 支持模板，size 支持 CSS 尺寸；明确排除 attach / content / loading，避免业务投影被配置替换，显式 loading 保持决定权。Button 的 LoadingOptions 不扩展。富内容模板判断复用共享工具。
- **示例和生成进度**：新增使用 TButton / TInput 的操作示例，包含默认/模板加载、动态图标与文本、元素/纯文字主体和主题切换；Card 示例 4 → 5，总数 347 → 348。Card 仍为 23/25 输入属性加两项 ng-content 映射，整体 1085/1576（68.8%）、深度债 195、零登记债务目录 51/73 不变；本批补已有属性类型与行为，不虚增属性对齐数量。计划第 3 节 Card 复核清单已更新，完整 SSR / 水合和跨弹层验收仍待后续。
- **验证结果**：`pnpm verify:session`、`pnpm verify`、完整 `pnpm build`、最终文档站生产构建、全部前批及新增交互回归、`pnpm check:progress`、`git diff --check` 通过，missing 0 / extra 0。新增实测遮罩与主体含 padding 的矩形误差小于 2px、加载切换不改变卡片高度、业务节点/草稿/焦点保留、头尾可操作、自定义模板动态事件及销毁/恢复原实例、模板模式释放默认全屏锁、图标/文字模板及 CSS 尺寸、showOverlay=false、配置白名单与显式状态优先级、延迟关闭/销毁取消、动态插入/删除元素及文本/空白、空主体加载、自定义 header 与 poster1/poster2 操作区、动态 class/style 替换和旧样式删除。Card / Loading / Button / Message / Notification 页面 issues / badResources 为空，Card 截图已检查；旧加载演示文案同步改为内容保持可见。生成文件触发开发服务重载后，待稳定运行最终回归通过。保留既有 footer slot、Browserslist、qrcode CommonJS 及首包预算告警（约 805.55 kB）。

**接续任务**：Dialog → Drawer → ImageViewer，先核实 Dialog 显隐、关闭钩子、挂载、焦点与滚动锁的真实缺口，再分批实施。

### 2026-11-28：第 4 轮 Dialog 受控显隐与生命周期首批

- **显隐和通知语义**：visible 未设置时使用实例管理的非受控状态，显式绑定后 show / hide / toggle 与用户关闭只发提案，父组件拒绝后保持实际显示；程序输入同步与重复同值操作不输出 visibleChange。confirm 只通知、不自动关闭。按锁定上游 void 类型及 Transition 回调实现 beforeOpen / beforeClose 通知，不伪造可取消或异步关闭前钩子；opened / closed 表示实际状态渲染完成，快速反转取消过期完成通知，不承诺上游动画时长。关闭来源保留本库 trigger / event，新增独立 closeBtnClick / escKeydown，禁用 Esc 关闭仍通知；取消回调先修改状态时仍输出对应 close 来源，组件销毁后方法不再产生作用。
- **模板与创建/销毁**：body 支持 DialogContent 字符串或 TemplateRef，显式值优先，空串覆盖默认投影。lazy 控制 Dialog 自有 DOM / 正文模板的首次创建；destroyOnClose 真正销毁这些自有视图，缺省关闭保留节点和草稿。ng-content 子组件仍由调用方拥有，不声称这些输入能延迟构造或销毁外部投影组件。移除无用的 FooterSlot 模板导入，保留 contentChild 识别和原自定义底部投影，默认按钮不重复渲染。dialogStyle 使用 NgStyle，动态替换会移除旧属性，width 仍由显式 width 决定。
- **视觉复核**：打开后的截图检出既有默认 Dialog 未使用 vendor 的 t-dialog--default 类、内容没有内边距，补该真实布局类并验证 computed padding；不新增覆盖样式。full-screen 的头部/主体/底部布局与富内容一起留到下一批继续核实，本批验证的是模态状态和锁的生命周期。
- **键盘、层级与滚动锁**：新增 confirmOnEnter，仅 Dialog 内非输入/多行/选择/按钮/链接/contenteditable 区域生效，IME、按键重复、confirmLoading 与隐藏确认按钮均保护。Dialog 之间按 zIndex、同层按打开顺序确定键盘和模态焦点陷阱归属，一个 Escape 不连续关闭多层。实际打开后聚焦带 dialog 语义和标题关联的上下文，关闭/销毁尽量返回原触发器或剩余顶层；后台关闭不抢外部已接管的焦点。modal / full-screen 共享按 Document 计数的单个 CDK BlockScrollStrategy，保留外部原有锁；动态 preventScrollThrough / mode 更新释放锁，modeless / normal 不设模态陷阱或滚动锁，normal 不再误用 fixed 类。
- **生成进度和剩余边界**：新增 TButton / TInput / TTextarea 演示，示例 348 → 349；对齐 1085 → 1086（68.9%），深度债 195 → 188，零登记债务目录仍为 51/73。Dialog 债务 10 → 3，保留 attach、showInAttachedElement、draggable；这些统计仍未表达 header/footer/closeBtn/confirmBtn/cancelBtn 完整联合类型的内容/按钮配置缺口，下一批继续补。当前仍原位渲染，跨 Drawer / Popup / 原生弹层统一栈、完整 SSR / 水合、退出动画与服务式 API 未完成，第 4 轮及 M2 仍未达成。
- **验证结果**：`pnpm verify:session`、`pnpm verify`、完整 `pnpm build`、全量既有及新增交互回归、`pnpm check:progress`、`git diff --check` 通过，missing 0 / extra 0。全量回归覆盖受控拒绝/实例提案/程序同步、生命周期与来源事件顺序、取消回调内先更新显隐、Enter/IME/重复/原生控件保护、lazy/保留/销毁及旧实例方法无效、模板与样式替换、原有自定义 footer 和投影保留、多层和不同 zIndex 的 Esc 单次归属、原焦点恢复/后台不抢焦点、原生 CDP Tab/Shift+Tab 环绕、共享/外部/动态模式滚动锁和销毁清理。补默认布局类后重新通过完整构建及 Dialog 专项回归，并检查真实 padding 与打开截图。Dialog / Drawer / Popup / Card 页面 issues / badResources 为空，最终 Dialog 页面再次检查通过。保留既有 Drawer footer slot、Browserslist、qrcode CommonJS 和首包预算告警（约 805.55 kB）；移除了 Dialog 自身的 unused footer slot 告警。

**接续任务**：Dialog 富内容与按钮配置白名单 → 挂载/局部显示 → 拖动 → Drawer → ImageViewer，保持分批验收。

### 2026-11-28：第 4 轮 Dialog 富内容、按钮配置与全屏布局

- **富内容与优先级**：header 支持布尔值/文本/TemplateRef，false 隐藏标题但不连带隐藏关闭入口；closeBtn 支持默认/隐藏、文本或模板，默认/文本入口保留键盘语义，模板用自己的可访问控件，不额外嵌套 role=button。footer=true 使用既有 tDialogFooter 投影或默认操作，false/空串隐藏，显式文本/模板覆盖投影；切换覆盖内容时隐藏保留原投影。正文及其余文本继续转义。富内容模板提供 confirm / cancel / close 上下文函数，完整按钮模板替换整个控件，没有隐式按钮外壳；内容标签模板只填入默认 TButton 的内容区。自有模板由 lazy / destroyOnClose 管理，投影归调用方。
- **按钮白名单与动作归属**：公开 DialogActionButton / DialogButtonOptions，接入 TButton 当前支持的 content、theme、variant、shape、size、block、ghost、disabled、loading、loadingProps 和 onClick；不暴露未接入的 icon / tag / href / type / form 等字段，也不宣称完整 Vue ButtonProps。默认确认主题对应 danger / warning / success，其余 primary，显式 theme 优先；confirmLoading 与配置 loading 取并集。禁用、加载、null 保护鼠标和 confirmOnEnter，取消加载也保护默认取消动作。onClick 以原始鼠标或键盘事件上下文接管默认 Dialog 动作，避免回调和内置事件重复；无回调时确认仅通知、取消通知后请求关闭，调用方对象不被改写。模板视觉禁用由调用方绑定，上下文函数仍校验状态。
- **全屏布局与切换**：full-screen 不再受普通 width=480px 限制，补 vendor 的全屏头/体/尾及关闭区类，根容器保持 fixed 层级。组件局部使用列式弹性布局使头尾不收缩、正文填充剩余高度并滚动，避免不同标题/底部高度与隐藏头尾时依赖固定 calc 高度；显式 dialogStyle 仍可覆盖根布局默认值。返回普通模式移除全屏默认高度/弹性样式并恢复 width，不重建正文实例。视觉检查补一条 bridge 宿主等价选择器，恢复上游相邻按钮的 comp-margin-s 间距，不修改 vendor。
- **生成进度与边界**：新增 TButton / TInput 演示，Dialog 示例 5 → 6，总数 349 → 350。对齐 1086/1576（68.9%）、深度债 188、零登记债务目录 51/73 均不变，本批补已有输入的联合类型和嵌套配置。仍保留 attach / showInAttachedElement / draggable 三项登记债务；跨弹层统一栈、完整 SSR / 水合、退出动画、全局配置合并和服务式 API 等不视为本批完成，第 4 轮及 M2 继续保留。
- **验证结果**：`pnpm verify:session`、`pnpm verify`、完整 `pnpm build`、全量既有及新增交互回归通过，missing 0 / extra 0；补宿主间距后重新通过完整构建和 Dialog 专项回归。新增覆盖模板/布尔/文本优先级、标题隐藏后的独立关闭入口、字符串转义、投影底部覆盖/恢复和原节点保留、标签模板实时更新、冻结配置对象不改写、全部视觉配置与真实按钮间距、主题缺省/重置、鼠标与 Enter 回调接管且不重复、禁用/两种加载来源/null 保护、默认动作、整按钮模板及上下文、原生 Enter 激活自定义关闭按钮一次、保留/销毁/重建模板、全屏宽高与长正文滚动、隐藏头尾仍填满可用高度、返回普通模式样式清理与正文实例保留。原生 Enter 经 CDP 连同文本输入事件验证。Dialog / Drawer / Button / ImageViewer 页面 issues / badResources 为空，普通与全屏截图已检查；最终 Dialog 页面再次检查通过。`pnpm check:progress`、`git diff --check` 通过，保留既有 Drawer footer slot、Browserslist、qrcode CommonJS 和约 805.55 kB 首包预算告警。

**接续任务**：Dialog 挂载/局部显示 → 拖动 → Drawer → ImageViewer，先明确普通与局部容器的坐标和所有权。

### 2026-11-28：优先修复 Input / InputNumber 路由重入样式延迟

- **复现与原因**：文档站首次进入正常，RouterLink 往返后，编辑区出现约 200ms 的边框/背景过渡，边框由默认 3px 变为 1px。两者均仅在动态 class 绑定阶段添加 `.t-input`，创建阶段缺少基础类，重建时中间样式触发了 vendor 的正常过渡；并非组件 CSS 异步下载。
- **修复范围**：两个编辑容器在模板中静态声明 `.t-input`，让创建阶段即具备基础样式；保留原动态 class、inputClass、尺寸/状态逻辑及正常聚焦动画，不修改 vendor、不全局关闭动画。
- **回归**：新增 `scripts/qa-input-route-styles.mjs`，使用真实侧栏 RouterLink，覆盖首次 Input、首次 InputNumber、两者往返及经 Button 返回；记录 DOM 插入后的样式和后续 24 帧，检查 1px 边框、32px 高度、无入场样式过渡，并逐次验证聚焦仍产生边框动画。撤回修复时回归在第二次 Input 进入失败，恢复后通过；全量组件交互回归也通过，包含动态 inputClass、autoWidth、InputGroup 和 InputNumber 输入配置。
- **验证与进度**：`pnpm verify:session`、完整 `pnpm build`、专项及全量交互回归、`pnpm gen:progress` / `pnpm check:progress` 和 `git diff --check` 通过。生成进度无变化：1086/1576（68.9%）、深度债 188、零登记债目录 51/73、示例 350。保留既有 Drawer footer slot、Browserslist、qrcode CommonJS 和首包预算告警。

**接续任务**：恢复第 4 轮 Dialog 挂载/局部显示 → 拖动 → Drawer → ImageViewer。

### 2026-11-28：共享初始渲染时序，统一修复输入与相关展示组件

- **扩大复现范围**：用户反馈 Radio、Select、TagInput、RangeInput 同样存在重入延迟。逐帧巡检确认，静态基础类只能解决默认输入边框；首次绑定的状态、尺寸与选中态仍会启动 vendor transition。既有 Input / InputNumber 的状态示例也纳入本批，避免仅检查基础示例。
- **共享修复**：新增 `InitialRender` host directive，创建阶段静态添加初始化标记；bridge 将 transition 暂缓范围限定在该宿主、后代及其伪元素。首次渲染后 earlyRead 刷新初始布局、write 同步释放标记，不添加额外等待帧、不改写调用方 style、不影响 animation 关键帧。27 个组件类接入：Input、InputNumber、Textarea、Radio/RadioGroup、Checkbox、Switch、Select/SelectInput、TagInput、RangeInput、Cascader、TreeSelect、DatePicker、DateRangePicker、TimePicker，以及巡检中发现同类现象的 Link、BackTop、Slider、Tag/CheckTag、Menu/MenuItem/Submenu、Layout/Aside、BreadcrumbItem。AutoComplete 与 Form 内嵌输入复用上述组件。内部指令以 `ɵInitialRender` 从包入口可达，满足 Angular 部分编译要求，无新增组件输入或债务。
- **Radio 首次定位**：填充背景块依赖下一帧测量，首次写入 width / transform 时直接定位，之后的选择切换保留滑动；重建背景块按新节点重新初始化，普通、描边及填充形态不混用基础类。
- **回归范围**：新增 `scripts/qa-initial-render.mjs`，真实侧栏导航 26 个路由各两轮，覆盖冷懒加载与缓存重建，检查全部 docs-demo 中的 transition（包括禁用、校验、选中、大小与复合输入），每次采样至少 24 帧并确认初始化标记清空；验证真实 Radio 填充滑块、Switch 切换、TagInput 聚焦及 Loading 旋转动画。在独立测试页临时移除初始化样式规则时，第二轮 Radio 的边框宽度/颜色过渡断言失败，恢复后通过。保留原 `qa-input-route-styles.mjs` 的首帧边框/高度与聚焦断言。全量既有交互回归覆盖状态更新、输入/组合事件、控件销毁重建及弹层交互。
- **验证与进度**：`pnpm verify:session`、完整 `pnpm build`、共享专项、原 Input 专项、全量组件交互回归、`pnpm gen:progress` / `pnpm check:progress` 和 `git diff --check` 通过；仍为 1086/1576（68.9%）、深度债 188、零登记债目录 51/73、示例 350。本批只处理首次样式时序，布局测量指示器后续新增时需核对首次定位；Drawer footer slot、Browserslist、qrcode CommonJS 和首包预算告警保留。

**接续任务**：恢复第 4 轮 Dialog 挂载/局部显示 → 拖动 → Drawer → ImageViewer。

### 2026-11-29：第 4 轮 Dialog 挂载与局部显示

- **挂载与视图所有权**：新增 `DialogAttachNode` 与 attach，支持同文档 HTMLElement / 选择器 / 函数；缺省、null、无效选择器、函数异常、脱离文档/异文档目标及自身节点/后代回退到模板原位。只移动本实例的上下文 DOM，保留 Angular 视图、模板/投影、输入草稿和事件绑定，不清空目标、不重建业务节点。创建独立带标记容器与原位锚点，关闭保留模式隐藏容器；destroyOnClose / 组件销毁清理自有节点、监听和定位租约。update() 重新解析未变引用目标，外部替换/移除可通过 update() 或重开恢复，不自动销毁业务实例。
- **局部布局与定位所有权**：showInAttachedElement 仅对 modal 的有效非 body 挂载点生效。上下文、遮罩与滚动层使用局部绝对布局，容器按目标 clientWidth / clientHeight 与 scrollLeft / scrollTop 更新，ResizeObserver 和滚动/窗口尺寸监听保持对齐；边框外侧及其他区域仍可操作。静态定位目标临时 relative，按目标共享、按实例释放，关闭/迁移/销毁后最后一个租约恢复原值与优先级，已有定位和外部改写不被覆盖。局部 modal 不先误锁页面滚动，也不声明整页 aria-modal；仍提供自身 Tab 环绕。
- **形态、层级与焦点**：不同局部目标独立，同区域按 zIndex/打开顺序处理；页面级 Dialog 优先接管键盘与模态焦点，局部 Escape 仅响应自身上下文，外部按键不关闭局部弹窗。迁移后用 CDK 公开 FocusTrapFactory 重新建立兄弟焦点锚点，保留当前焦点；opened 等待挂载、作用域记录与最终布局类就绪。normal 修正为普通流，modeless / full-screen 保持视口，full-screen 按既有规则锁页面。视口挂载容器同步 zIndex，祖先平移与正向轴缩放补偿坐标；无法突破 overflow 裁剪，整页遮罩建议挂 body，不支持旋转/倾斜/透视。布局层补真实遮罩点击，按下/抬起目标一致才触发，面板拖到遮罩不误关闭。
- **示例与进度**：新增 `dialog-attachment` 示例，操作控件使用 TButton / TInput，包含两个业务区域、切换挂载与局部模式、正文草稿/计数及第二个局部 Dialog。Dialog 示例 6 → 7，总数 350 → 351；Dialog 对齐 23 → 25/37，登记债 3 → 1，仅剩 draggable；整体 1086 → 1088/1576（69.0%），深度债 188 → 186，零登记债目录仍为 51/73。跨 Drawer / Popup / 原生弹层统一栈、退出动画、服务 API、完整 SSR/水合未在本批验收，第 4 轮与 M2 仍保留。
- **验证**：`pnpm verify`、最终 `pnpm verify:session`、完整 `pnpm build`、既有全量交互回归及新增 `scripts/qa-dialog-attachment.mjs` 通过，missing 0 / extra 0。专项覆盖节点/选择器/函数/所有无效目标、迁移节点/草稿/焦点/事件与生命周期不重放、opened 时挂载布局已就绪、局部边框内区矩形/滚动/尺寸/缩放、视口坐标与 body 遮挡顶栏、各 mode 及滚动锁、动态 zIndex、同/不同区域作用域、定位租约与 important/外部样式、目标替换/移除/恢复、关闭保留/销毁/重建与组件销毁；原生 CDP 鼠标验证区域外控件可操作、遮罩关闭及拖动保护，Tab/Shift+Tab 验证迁移后的焦点环绕，Escape 验证区域隔离。局部显示截图已检查，`pnpm gen:progress` / `pnpm check:progress` 与 `git diff --check` 通过；保留既有 Drawer footer slot、Browserslist、qrcode CommonJS 和首包预算告警。

**接续任务**：Dialog 拖动 → Drawer → ImageViewer，拖动需覆盖挂载容器坐标、输入/按钮不误触、关闭/重开与模式变化的复位。

### 2026-11-29：第 4 轮 Dialog 拖动

- **拖动区域与形态**：新增 draggable，缺省 false，仅 modal / modeless 有效。非交互标题及弹窗外边留白可启动，正文/底部、整个输入组件外壳与前后缀、原生输入/按钮/链接/关闭入口、可编辑及带键盘语义的控件均排除。normal / full-screen 不产生拖动类或位移。鼠标左键、主触控笔、标题单指使用 Pointer Events 与捕获；非主指针、右键及面板大于可用区域时不启动，正文滚动/文字选择与按钮操作保持原语义。
- **坐标、样式与复位**：按滚动层与视口的交集限制边界，局部挂载含边框/滚动及正向轴缩放时按父坐标比例换算。通过独立 translate 组合调用方 transform，开始时结束自有入场缩放以固定测量，原 translate（含单位/表达式）通过实测解析；不改写调用方配置对象，复位恢复原值/优先级，外部直接改写不被旧值覆盖并停止活动手势。实际关闭、draggable 关闭、模式/挂载/局部标记/placement/top/width/dialogStyle 改变、update()、坐标区域滚动或尺寸变化复位；正文自身滚动保留偏移。受控拒绝关闭不改变实际显隐，因此保留位置。迁移和重建继续保留前批的视图所有权规则。
- **手势所有权与清理**：同一区域及页面级较高层接管时结束后台拖动，指针取消、丢失捕获或窗口失焦释放手势并保留已有偏移；抬起/结束后解除指针和选择监听。拖动后的释放点击被局部保护，不触发遮罩或标题动作。关闭/复位/销毁同时解除尺寸/坐标观察、捕获与短时点击保护，仅恢复自有样式；拖动不重建正文、不输出额外显隐或生命周期通知。挂载的旋转/倾斜/透视与 overflow 裁剪限制仍适用。
- **示例与生成进度**：新增 TButton / TInput 拖动示例，标题包含真实按钮与输入，正文可编辑和滚动，支持页面/局部、四种 mode、拖动开关及居中切换。Dialog 示例 7 → 8，总数 351 → 352；Dialog 对齐 25 → 26/37，加 11 项 Angular 映射，最后一项登记债 draggable 清除。整体 1088 → 1089/1576（69.1%），深度债 186 → 185，零登记债目录 51 → 52/73。登记债为 0 不视为完整服务 API、跨 Drawer / Popup / 原生弹层统一栈、退出动画、全局配置或 SSR/水合验收完成，第 4 轮与 M2 仍保留。
- **验证**：`pnpm verify`、`pnpm verify:session`、完整 `pnpm build`、`scripts/qa-dialog-draggable.mjs`、前批挂载专项和既有全量组件交互回归通过，missing 0 / extra 0。原生 CDP 鼠标验证标题/留白/累加位移、四边边界、全部编辑/操作区域与右键保护、标题按钮和关闭按钮原动作、受控拒绝、关闭重开、模式和布局输入复位、标题隐藏、已有 transform / translate 与冻结配置/外部样式所有权、局部与缩放坐标、超区域高度保护、滚动/尺寸复位、较高层打断、失焦、销毁/重建与选择监听释放；原生触控验证主指针移动、次指针不抢位移及取消，原生 pen 验证拖动。指针捕获在按下时验证，CDP 注入下一次 mouse move 会丢失 pending capture（纯 DOM 元素上同样复现），后续移动验证文档监听回退，lostpointercapture 处理用事件注入单独覆盖。拖动截图已检查；`pnpm gen:progress` / `pnpm check:progress`、`git diff --check` 通过，保留既有 Drawer footer slot、Browserslist、qrcode CommonJS 和首包预算告警。

**接续任务**：Drawer → ImageViewer，先核对 Drawer 受控显隐/生命周期、挂载与局部显示、模板和键盘/焦点/滚动锁的真实缺口，保持分批验收。

### 2026-11-29：第 4 轮 Drawer 受控显隐与生命周期首批

- **显隐与通知契约**：visible 可选，未设置时由 show / hide / toggle 管理非受控状态；显式绑定后实例与用户动作只发提案，拒绝关闭保持实际视图与滚动锁。程序输入同步不输出 visibleChange，重复同值不通知。新增 beforeOpen / beforeClose，通知实际状态变化、不是返回 false/Promise 可拦截的钩子；独立 closeBtnClick 和 escKeydown 保留本库原事件，close 保留 trigger/event。按锁定上游 Drawer 仅启用 Escape 关闭时通知 escKeydown，Dialog 的既有语义不变。cancel 输出后仍提供 close 来源（包括回调内先修改显隐），confirm 只通知、不关闭，null 按钮保护实例内部动作；销毁后实例方法无效。
- **视图与可访问性**：body 扩为 Content，文本转义、TemplateRef 动态绑定，显式空串覆盖投影。lazy 管首次自有 DOM/模板，destroyOnClose 关闭时实际销毁；默认关闭隐藏根并保留草稿，不留下可聚焦的隐藏区域。投影构造与状态仍由调用方持有，不承诺 lazy 延迟投影构造或关闭销毁投影。标题隐藏不连带移除关闭入口，全部隐藏才移除头部；关闭入口有 role/tabindex/aria-label 和 Enter/空格激活。根提供 dialog/aria-modal、标题关联、活动顶层 Tab 环绕；移除 unused footer slot 导入告警。
- **共享层级、焦点与滚动锁**：Drawer 接入 Dialog 已有按 Document 的栈与共享 CDK BlockScrollStrategy；默认 Drawer zIndex=1500、Dialog=2500，显式层级优先、同层按打开顺序。一个 Escape 不连续关闭多层，防 IME/重复/已处理事件；仅实际顶层接收动作和启用陷阱。打开渲染后同步聚焦，关闭尽量返回原触发器或剩余顶层，后台关闭不抢已有外部焦点。动态 preventScrollThrough、关闭和销毁分别释放自有租约，保留另一实例与外部已有滚动锁。这里只统一 Dialog/Drawer，尚未声称完整 Popup/原生弹层统一栈。
- **示例与生成进度**：新增使用 TButton / TInput / TTextarea 的状态示例，覆盖接受/拒绝关闭、非受控方法、模板计数/草稿、第二层 Drawer 与 Dialog。Drawer 示例 3 → 4，总示例 352 → 353；属性对齐仍为 Drawer 18/31、整体 1089/1576（69.1%），本批是状态语义、已有 body 类型与事件映射完善。独立关闭/键盘事件及两项生命周期通知解除四项登记债，Drawer 债 8 → 4、整体 185 → 181，零登记债目录仍为 52/73。剩余登记债 attach / showInAttachedElement / sizeDraggable / onSizeDragEnd；此外完整富内容/按钮联合类型、push 实际推移目标、服务 API、退出动画与完整 SSR/水合仍待复核，不以登记属性数量宣称完整能力完成。
- **验证**：`pnpm verify:session`、`pnpm verify`、完整 `pnpm build`、新增 `scripts/qa-drawer-lifecycle.mjs`、Dialog 挂载专项和既有全量交互回归通过，missing 0 / extra 0。新增覆盖受控拒绝/实例提案/程序同步/重复同值、事件顺序与来源、确认不关闭、取消回调先修改状态、关闭与禁用 Escape 的独立事件语义/IME/重复/已处理键保护、钩子非拦截、lazy/eager/保留/销毁/重建、正文转义/空值/投影状态、null 动作保护、动态标签/标题关闭入口、四方向尺寸样式、多个 Drawer 和跨 Dialog 的 Esc/zIndex/焦点/滚动锁、动态锁配置、外部锁、快速状态反转、后台不抢焦点和销毁后方法。原生 CDP Tab/Shift+Tab 环绕、Enter 激活关闭一次通过，Drawer 打开截图已检查，Drawer / Dialog 页面 issues 与 badResources 为空。progress 已重新生成并校验，`git diff --check` 通过；保留 Browserslist、qrcode CommonJS 和首包预算告警。

**接续任务**：Drawer 富内容与按钮配置 → 挂载/局部显示 → 尺寸拖拽与 push 复核 → ImageViewer。第 4 轮与 M2 继续保留。

### 2026-11-29：第 4 轮 Drawer 富内容与按钮配置

- **文本、布尔与模板优先级**：header、closeBtn、footer 支持 DrawerContent（文本/TemplateRef）与布尔开关。header=false 独立保留关闭入口，二者都隐藏时才去掉头部；关闭模板内部使用可访问控件，包装层不重复 role/button/tabindex，默认/文本入口仍支持键盘激活。footer=true 使用 tDrawerFooter 投影或默认操作，false/空串隐藏，显式文本/模板覆盖并隐藏保留原投影；恢复 true 使用原节点与状态。所有文本转义，模板正常响应动态标签/事件，正文与各模板提供 confirm/cancel/close 上下文，沿用自有模板 lazy/destroyOnClose 与外部投影所有权规则。
- **按钮配置与动作归属**：新增 DrawerActionButton / DrawerButtonOptions，支持文本、TButton 白名单与整按钮替换模板。白名单为 content、theme、variant、shape、size、block、ghost、disabled、loading、loadingProps、onClick；content 支持文本或标签模板，未扩展成完整 Vue ButtonProps，不支持任意原生导航/提交/属性与 icon 等未接字段。确认默认 primary、取消默认 default，undefined 恢复默认文案、null 隐藏、空串保留空标签。onClick 接收原始 MouseEvent 上下文并接管默认确认/取消/关闭，原生 Enter 也只回调一次；无回调时确认仅通知，取消通知后请求关闭。禁用/加载/null 同时保护模板上下文动作，冻结调用方配置不被改写，完整替换模板自行绑定视觉禁用/加载，无额外按钮外壳。自定义关闭入口的上下文函数停止冒泡，避免包装层与模板重复关闭。
- **样式与示例**：恢复 Drawer 底部相邻 Angular 按钮的 comp-margin-s 间距，覆盖 vendor first-child 在每个宿主内部都命中的规则，不修改 vendor。新增使用 TButton / TInput 的富内容示例，包括标题计数、正文上下文、独立关闭、投影底部、标签模板、白名单回调及整按钮替换。Drawer 示例 4 → 5，总示例 353 → 354；整体仍 1089/1576（69.1%）、登记债 181、零登记债目录 52/73，本批扩已有输入联合类型/组合行为，不虚增属性对齐数。Drawer 保留 attach / showInAttachedElement / sizeDraggable / onSizeDragEnd 四项登记债，push 实际推移、服务 API、退出动画与完整 SSR/水合仍待复核。
- **验证**：`pnpm verify:session`、`pnpm verify`、完整 `pnpm build`、新增 `scripts/qa-drawer-content.mjs`、原 Drawer 生命周期专项及既有全量交互回归通过，missing 0 / extra 0。专项覆盖布尔/文本/模板优先级、标题隐藏独立关闭、文本转义、投影覆盖/恢复/节点状态、模板动态事件/文字、冻结白名单配置与 TButton 视觉值、disabled/loading/null/undefined/空标签、确认/取消回调接管及默认动作、整按钮模板/上下文/视觉绑定、正文草稿保留/销毁重建、四方向模板及组件销毁；原生 CDP Enter 验证配置回调与自定义关闭各执行一次，底部真实间距及打开截图已检查。原生命周期探针改用明确操作类名，避免依赖 first-child 结构。progress 重新生成并校验，`git diff --check` 通过；保留 Browserslist、qrcode CommonJS 与首包预算告警。

**接续任务**：Drawer 挂载/局部显示 → 尺寸拖拽与 push 复核 → ImageViewer。第 4 轮与 M2 继续保留。

### 2026-11-29：第 4 轮 Drawer 挂载与局部显示

- **共享迁移与目标所有权**：新增 DrawerAttachNode、attach、showInAttachedElement，update() 重新解析引用未变的目标。复用 Dialog 已验收的逻辑并抽到 `_utils/overlay-attachment.ts`，Dialog 入口保留兼容导出，默认标记/层级不变；Drawer 使用独立标记与默认 zIndex=1500。支持同文档 HTMLElement / 选择器 / 函数，未设置/空值、无效选择器、函数异常、脱离/异文档、自身/后代回退原位，html 目标归一到 body。仅移动本实例上下文，模板/投影/输入草稿/事件绑定保留，保留目标原业务内容；外部替换/移除通过 update() 或重开恢复。关闭保留模式隐藏容器，destroyOnClose/组件销毁清理自有节点、锚点、监听和租约。
- **四方向局部布局与租约**：有效非 body 目标启用局部绝对布局，百分比 size 基于目标 clientWidth/clientHeight；遮罩与容器对齐可视内区，处理边框、滚动、尺寸变化与正向轴缩放。静态定位共享 relative 租约，Dialog/Drawer 最后一个持有者释放时恢复原值和优先级，已有定位与外部改写不被覆盖。局部不误加整页滚动锁、不声明整页 aria-modal，区域外可操作；未启用局部时仍按视口与页面锁规则布局。视口容器保留层级并补偿平移/正向轴缩放，不能突破祖先 overflow 裁剪，整页遮罩建议 body；旋转/倾斜/透视不支持。
- **区域层级、键盘与焦点**：Drawer 记录自身局部作用域，与 Dialog 共用同区域层级；不同区域独立，页面级弹层优先键盘/焦点。局部 Escape 以最近的 Drawer/Dialog 根判定归属，避免外层局部 Dialog 消费内嵌局部 Drawer 的按键。两类组件共享 Escape 捕获监听，延迟一个任务后处理，覆盖 Input 停止冒泡且尊重子控件 preventDefault；原生事件的微任务会在捕获/目标监听之间运行，因此这里不能用 queueMicrotask。其他按键保持原冒泡规则，关闭/销毁清理待处理任务。迁移重建 CDK 兄弟焦点锚点，保留已有焦点；挂载、作用域记录和布局类就绪后再执行打开焦点逻辑，避免短暂错误页面锁/焦点。后台关闭、外部焦点和共享滚动锁仍沿用前批所有权规则。
- **示例、统计与边界**：新增 TButton / TInput 挂载示例，双业务区域、四方向、切换目标/局部显示、正文草稿/计数、第二个 Drawer 与局部 Dialog。Drawer 示例 5 → 6，总数 354 → 355；Drawer 对齐 18 → 20/31，登记债 4 → 2，仅剩 sizeDraggable / onSizeDragEnd；整体 1089 → 1091/1576（69.2%），深度债 181 → 179，零登记债目录仍 52/73。mode=push 本批仍仅保留既有样式类，不声称业务目标实际推移；服务 API、退出动画、完整 SSR/水合与 Popup/原生弹层统一栈仍未验收，第 4 轮/M2 保留。
- **验证**：`pnpm verify:session`、`pnpm verify`、完整 `pnpm build`、新增 `scripts/qa-drawer-attachment.mjs`、原 Drawer 生命周期/富内容专项、Dialog 挂载/拖动专项与既有全量交互回归通过，missing 0 / extra 0。新增覆盖所有目标/回退、迁移节点/草稿/绑定/焦点且不重放显隐通知、四方向百分比/边框内区/滚动/尺寸/缩放、局部无瞬时页面锁、视口坐标/顶栏遮挡、动态 zIndex、同/异区域交互、跨两类组件定位租约/两种释放顺序/important/外部样式、目标替换/移除、保留/销毁/重建和组件销毁。原生鼠标验证区域外业务操作与局部遮罩关闭，Tab/Shift+Tab 验证迁移后环绕，Escape 验证外部不关闭、不同区域、子输入阻止默认动作及 Dialog 内嵌 Drawer 隔离；原 Dialog Escape 探针同步等待事件处理与渲染完成。局部截图已检查，Drawer / Dialog 页面 issues 与 badResources 为空。progress 重新生成并校验，`git diff --check` 通过；保留 Browserslist、qrcode CommonJS 和首包预算告警。

**接续任务**：Drawer 尺寸拖拽与 push 实际推移复核 → ImageViewer，按功能分批验收。

### 2026-11-29：第 4 轮 Drawer 尺寸拖拽

- **尺寸契约**：新增 sizeDraggable（布尔或 DrawerSizeDragLimit）、sizeDragEnd 与 DrawerSizeDragContext。按锁定上游，事件在移动过程中持续通知，不在释放时重复输出；键盘调整额外携带 KeyboardEvent。默认 8px 至当前显示区域，对象 min/max 使用 CSS 像素，非有限值回退默认，负值/反向范围收敛到合法区间，最大值不超区域。四方向使用实际面板尺寸加指针增量，百分比在手势开始转像素，关闭重开保留，size/placement 变化复位；补 small/medium/large 及数值字符串尺寸。
- **坐标与清理**：独立边缘支持鼠标、笔与单指，主指针/左键启动，捕获配合 document 监听；局部/页面布局及正向轴缩放换算为本地像素。正文输入/按钮不启动调整。关闭、禁用、层级变化、挂载/方向/配置变化、update()、失焦、丢失捕获、指针取消、区域滚动/尺寸变化和销毁结束当前手势，保留最终尺寸，不补发结束事件。仅当前活动层可调整；旋转/倾斜/透视仍未支持。
- **可访问性与示例**：可聚焦 separator 标记方向和当前像素尺寸/边界，方向键沿边缘方向移动，Shift 每次 10px，Home/End 到边界。样式仅加 bridge，不改 vendor；新增内部 TButton/TInput 尺寸示例和 `scripts/qa-drawer-resize.mjs`。Drawer 示例 6 → 7，总数 355 → 356；Drawer 对齐 20 → 21/31，加 10 项 Angular 映射，登记债 2 → 0；整体 1091 → 1092/1576（69.3%）、登记债 179 → 177、零登记债目录 52 → 53/73。
- **剩余行为**：已复核 mode=push 目前仅有样式类，实际业务目标推移独立进入下一批，需要保留目标样式、处理共享目标及关闭/迁移/销毁的所有权。不能据 Drawer 零登记债宣称该行为完成；服务 API、退出动画、完整 SSR/水合及 Popup/原生弹层统一栈仍未完成，第 4 轮/M2 保留。
- **验证**：`pnpm verify`、最终 `pnpm verify:session`、完整 `pnpm build`、尺寸专项、Drawer 挂载/生命周期/富内容专项、Dialog 挂载/拖动专项及既有全量组件回归通过，missing 0 / extra 0。新增专项覆盖四方向、缩放/局部像素、上下限与非法范围、次指针/右键与输入保护、取消/失焦/丢捕获/滚动/禁用/层级/update()/迁移/关闭/销毁清理、重开保留/外部尺寸复位、键盘边界；原生 CDP 验证鼠标、笔、单指、触摸取消、键盘和 aria 当前尺寸。打开截图已检查，`pnpm gen:progress` / `pnpm check:progress` 与 `git diff --check` 通过。保留既有 Browserslist、qrcode CommonJS 与首包预算告警（约 808.85 kB）。

**接续任务**：Drawer push 实际推移 → ImageViewer。

### 2026-11-29：第 4 轮 Drawer push 实际推移

- **目标与方向**：mode=push 现在实际推移有效 attach 目标；原位渲染或无效目标回退时推移组件宿主的父节点，不误推库内独立挂载容器。left/right 为水平正/负，top/bottom 为竖直正/负；按实际面板矩形和目标父级正向轴缩放换算像素，支持百分比、命名尺寸、实时 size 和尺寸拖动。有效局部挂载时整个目标区域随 margin 移动，面板仍相对该区域定位；页面级布局保持视口坐标。目标应是希望整体推移的业务容器，body 表示整页内容。
- **共享与所有权**：新增内部 DrawerPush，按目标 WeakMap 合并实例贡献，左右/上下反向贡献可抵消，不同轴独立。margin-left/top 在原值上加偏移，margin-right/bottom 作等量反向补偿，避免流式宽度因 margin 变化而缩小，也防止局部百分比尺寸反馈收缩。保留原内联值/优先级、正文节点/草稿/绑定及其余样式；关闭、切回 overlay、迁移、目标替换后 update()、destroyOnClose 与组件销毁仅释放自身贡献，最后实例释放恢复仍由库拥有的 margin。外部直接改写任一 margin 时释放该轴，恢复仍自有的对边 margin，避免百分比尺寸反馈；其他轴继续维护，最后释放后新开可重新获取。
- **同步与边界**：afterRenderEffect 与 ResizeObserver 跟随面板/父级尺寸、浏览器尺寸及布局变化，尺寸拖动后同步推移。受控拒绝关闭保留推移，不重建正文或重放生命周期。推移立即更新，不主动修改 transition，保留业务已有规则；未补退出动画、服务 API、完整 SSR/水合或 Popup/原生弹层统一栈，旋转/倾斜/透视不支持，第 4 轮/M2 仍保留。
- **示例与统计**：新增内部 TButton/TInput 的 push 示例，双业务目标、四方向、切换局部/视口、同目标第二层及尺寸拖动；清理文档站旧的 push 未实现说明。新增 `PORT=4307 CDP_PORT=9477 node scripts/qa-drawer-push.mjs`。Drawer 示例 7 → 8，总数 356 → 357；整体仍为 1092/1576（69.3%）、登记债 177、零登记债目录 53/73，本批补齐已登记 mode 行为，不虚增属性对齐数。
- **验证**：`pnpm verify`、最终 `pnpm verify:session`、完整 `pnpm build`、新增 push 专项、既有 Drawer 尺寸/挂载/生命周期/富内容、Dialog 挂载/拖动及全量组件回归通过，missing 0 / extra 0。push 专项覆盖四方向实际 margin/位置、流式宽度稳定、页面视口坐标、局部百分比、正向轴缩放、尺寸拖动联动、受控拒绝、同目标叠加/抵消/双轴与两种释放顺序、独立目标、迁移保留节点/草稿、important/原样式/外部改写/重新获取、body/默认父节点/无效回退、目标替换/移除后 update()、保留/销毁/重开与组件销毁；真实 CDP 验证浏览器尺寸变化和鼠标拖动后的推移距离。外部改写保护增强后重新通过 push 与全部 Drawer 专项，新增 100% 百分比不反馈膨胀且另一实例的竖直贡献继续保留。打开截图已检查，Drawer/Dialog 页面 issues / badResources 为空，progress 已生成并校验，`git diff --check` 通过。保留既有 Browserslist、qrcode CommonJS 和约 808.85 kB 首包预算告警。

**接续任务**：ImageViewer，先复核显隐、图片切换/缩放/旋转、挂载及键盘/焦点的实际缺口，再分批完善。

### 2026-11-29：第 4 轮 ImageViewer 受控状态与交互生命周期首批

- **显隐与序号归属**：visible/index 复用 createControllableState，显式绑定时用户操作和 open(index)/hide() 只发提案；调用方拒绝时保留实际显示、图片和变换。defaultVisible/defaultIndex 只初始化一次，程序输入同步不输出用户提案，相同序号/首尾边界不重复通知。序号按有限整数和图片列表范围归一化，空列表序号为 0、切换无效；列表范围变化时归一化实际序号，源地址或实际序号变化重置加载态与变换，不回写调用方非法输入。关闭通知保留 trigger/e，重复拒绝后仍可再次请求关闭，移除旧的 closeHandled 锁死与程序同步误发事件问题。
- **共享层级与焦点**：全屏 ImageViewer 接入 Dialog/Drawer 共享栈，按 zIndex/同层打开顺序保护工具、键盘和手势。全屏且显示遮罩时共享 CDK 滚动锁，默认聚焦预览根，Tab/Shift+Tab 环绕，关闭恢复触发器或其他活动页面级弹层，后台关闭保留外部焦点，外部已有锁不被释放。modeless 由内部 Dialog 记录唯一层级，转接默认 zIndex=3000、标题模板/默认序号、closeBtn、Escape、遮罩关闭与显示；默认不锁页面、不环绕焦点，显式 showOverlay=true 切换内部模态 Dialog 以显示遮罩并管理锁/焦点。移除重复 visibleChange 转发，关闭提案只输出一次。
- **键盘、触摸与资源清理**：Escape 复用共享捕获后任务机制，尊重子控件 preventDefault，每次只作用于一层。IME、重复、已处理和 Ctrl/Alt/Meta 组合不接管；编辑区方向键保留，modeless 区域外的方向键不被接管。默认触发器、缩略图、工具、关闭与切图图标补 role/标签/键盘入口；自定义模板保持内部控件的原生激活，收起缩略图后退出 Tab 顺序。触摸捏合仅消费当前预览区域，触摸取消复位，双指启动清理单指拖动。实际关闭/换图/模式或顶层变化/失焦/销毁清理拖动、捏合、过渡计时器与 transitionend 监听；鼠标丢按钮结束手势。保留已有 200ms 退场显示，但退出根立即 inert/aria-hidden 且无交互、陷阱或自有锁；快速重开取消旧计时器，销毁后旧实例方法无效。
- **示例、统计与后续边界**：新增 TButton/TInput 状态与层级示例及 `PORT=4307 CDP_PORT=9477 node scripts/qa-image-viewer-lifecycle.mjs`。ImageViewer 示例 3 → 4，总数 357 → 358；整体仍为 1092/1576（69.3%）、登记债 177、零登记债目录 53/73。本批完善已有属性行为，不虚增对齐数；ImageViewer 仍为 17/23 加 4 项 Angular 映射、2 项登记债 attach/viewerScale。attach 登记原因改为真实未实现的挂载迁移与 Dialog 转接，不再声称 Angular 不能迁移 DOM。图片缩放配置边界、完整图片变换/拖动、加载竞争与下载资源清理下一批继续复核；完整 SSR/水合、Popup/原生弹层统一栈、服务 API 及退出动画统一化仍未验收。

**接续任务**：ImageViewer attach 挂载迁移 → 图片变换/缩放配置、加载与下载复核，确认 viewerScale 上游实际消费后处理剩余登记项。

**本批验证**：`pnpm verify`、最终 `pnpm verify:session`、完整 `pnpm build`、ImageViewer 新专项、Drawer 生命周期/push/挂载、Dialog 挂载/拖动及既有全量组件交互回归通过，missing 0 / extra 0。新专项覆盖受控拒绝与再次请求、实际输入同步、默认值一次初始化、uncontrolled 方法、边界/非法/空列表序号、换源复位、编辑区与组合键/IME/重复/默认阻止保护、收起缩略图 Tab 排除、同层多预览器及跨 Dialog/Drawer 归属、动态 zIndex、共享/外部锁、后台焦点、区域内外触摸与取消、失焦/丢按钮/关闭拖动清理、过渡监听清理、200ms inert 退场/重开及销毁后方法。原生 CDP 验证 Tab/Shift+Tab 两端环绕、图标 Enter 一次、输入区方向键、Escape 单层关闭及触发器焦点恢复。动态 modeless 启用遮罩的焦点收拢补充后，重新通过完整构建、会话检查和 ImageViewer 全部专项。截图已检查，ImageViewer/Dialog/Drawer 页面 issues / badResources 为空，progress 已生成并校验，`git diff --check` 通过；保留既有 Browserslist、qrcode CommonJS 和首包预算告警（约 809.08 kB）。

### 2026-11-29：第 4 轮 ImageViewer attach 挂载迁移

- **挂载规则**：新增 ImageViewerAttachNode / attach / update()。全屏复用 OverlayAttachment，增加独立 image-viewer 容器标记；modeless 转接内部 Dialog 的 attach/update，并通过内部 overlayElement 读取迁移后的根，避免错误依赖宿主后代查询导致层级/键盘失效。接受同文档节点、选择器或 resolver，空/无效选择器/异常函数/脱离或异文档/自身后代回退原位，html 归一 body；默认触发器始终保留在原位，不清空目标业务内容。
- **状态、焦点与清理**：同模式迁移保留根/图片/标题模板、输入草稿、变换、序号和事件，不重放显隐提案。全屏移动根后重建 CDK 兄弟焦点锚点；modeless 沿用 Dialog 迁移规则，内部焦点保留，键盘/层级仍指向实际根。attach 变化或 update() 清理当前图片拖动、捏合和过渡；目标替换/移除后可 update() 或关闭重开恢复。全屏 200ms 退场保留自有容器至动画结束，再清理容器与监听；快速重开取消旧退场，销毁不遗留节点，目标业务节点/样式不被改写。modal/modeless 切换按原模板重建显示视图但保留预览状态，不承诺跨模式输入节点保留。
- **布局边界**：attach 只改变位置，两模式仍按视口布局，不新增局部预览属性。复用平移/正向轴缩放补偿，不能越过祖先 overflow 裁剪和层叠上下文，整页预览建议挂 body；旋转/倾斜/透视、完整 SSR/水合仍不在支持范围。服务 API、图片变换/缩放边界、加载竞争、下载资源清理及 viewerScale 的上游实际消费仍需后续复核。
- **示例与统计**：扩展现有内部 TButton/TInput 生命周期示例，加入双挂载目标、业务输入、预览内迁移按钮，保持示例总数 358。新增 `PORT=4307 CDP_PORT=9477 node scripts/qa-image-viewer-attachment.mjs`。ImageViewer 对齐 17 → 18/23，加 4 项 Angular 映射，登记债 2 → 1，仅剩 viewerScale；整体 1092 → 1093/1576（69.4%）、登记债 177 → 176、零登记债目录仍为 53/73。progress 仍只通过生成命令维护。

**接续任务**：ImageViewer 图片变换/缩放配置、加载与下载复核，核实 viewerScale 实际消费并处理剩余登记项。

**本批验证**：`pnpm verify`、最终 `pnpm verify:session`、完整 `pnpm build`、最终文档构建、挂载新专项、原 ImageViewer 生命周期专项、Dialog/Drawer 挂载专项与既有全量交互回归通过，missing 0 / extra 0。专项覆盖两模式节点/草稿/图片/变换/焦点保留、节点/选择器/函数/无效回退、视口/滚动/正向轴缩放、业务节点/样式保留、图片手势/过渡清理、全屏退场/快速重开/容器回收、两模式外部目标替换后 update()、移除回原位、模式切换、另一实例锁与销毁清理。原生 CDP 验证两模式迁移后 Tab/Shift+Tab 环绕、方向键切图和 Escape 单次关闭。截图已检查，progress 已生成并校验，`git diff --check` 通过；保留既有 Browserslist、qrcode CommonJS 和首包预算告警（约 809.08 kB）。

### 2026-11-29：ImageViewer 余项集中完成

- **viewerScale 与配置边界**：核实锁定 1.20.11 仅声明 viewerScale，主组件、ImageItem、ImageViewerModal 均未消费；本库新增 ImageViewerScale / viewerScale 并明确作用于 modeless 面板的 minWidth/minHeight CSS 像素最小值，分别限制到 90vw/80vh，面板上限 90vh，必要时内部滚动；modal 忽略。imageScale 缺省/非有限/非正数按字段回退 0.5/2/0.2/1，有限极端值收敛至 EPSILON/MAX_SAFE_INTEGER，反向范围 max 收敛到 min，defaultScale 限于区间，动态配置重置比例；缩放累积消除常见十进制误差，工具给出边界 aria-disabled。
- **变换与交互**：镜像/旋转前结束当前手势，旋转按 360 度归一；reset 回配置默认比例并复位镜像、旋转、位移。工具/方向键按步长缩放，图片区域滚轮按鼠标点锚定，每 50ms 至多处理一次，零增量无动作；捏合用中点锚定且距离不变不缩放。两模式均可滚轮和切图，modeless 用内部按钮/自定义模板显示导航，空串关闭/导航入口可隐藏，单张图片也显示显式标题。主指针捕获配合 document 回退支持鼠标/笔/单指，镜像/旋转后位移方向正确，祖先正向轴缩放换算本地坐标；次指针/非左键/draggable=false 保护，取消/丢捕获/滚动/窗口尺寸变化/失焦/配置与模式变化清理，不写入非法坐标。modeless 自定义导航模板不嵌套原生按钮。
- **加载、File 与 SVG**：图片请求使用独立 id/视图，主图、缩略图、策略和重试变化换请求，旧 load/error 不覆盖当前图；缩略图加载不再将主图置成功，缩略图失败继续等主图，主图失败仅显示错误区与内部 TButton 重试。空源不输出 img 请求，重开重新检测图片，File 主图/缩略图/缩略栏统一复用实例缓存 URL，移除/销毁精确释放。isSvg 明确使用浏览器 img 渲染地址/File SVG，支持 referrerpolicy、缩放与拖动，并加中性背景；不注入远端 SVG 文本，不提供上游 shadow DOM 内联节点访问，避免将这种实现细节误称为完整原样复制。
- **下载生命周期**：新增内部 ImageViewerDownload；download 改为 EventEmitter 以读取订阅状态，遵循锁定上游的订阅接管规则：订阅时仅通知原始地址/File，不执行第二次默认下载；未订阅时才执行默认动作。download=false 与空列表不下载，同源/data/blob 直接临时链接，File 及 CORS 跨域生成临时 URL，30 秒超时、credentials=omit、沿用 referrerpolicy；拒绝不支持协议，HTTP/CORS/网络失败和取消不产生未处理异常或回退导航。换源/关闭/再次下载/销毁取消请求，成功生成的临时 URL 点击后 1 秒释放或提前随清理释放；文件名去查询/哈希、解码和非法字符清理。默认策略受浏览器下载许可和服务 CORS 约束。API 生成器补装饰器 EventEmitter 泛型载荷提取，生成 download 仍为 string | File。
- **示例与统计**：扩既有 TButton/TInput 示例，添加缩放配置/面板尺寸控制；工具示例原生 checkbox 改 TCheckbox。新增 `PORT=4307 CDP_PORT=9477 node scripts/qa-image-viewer-completion.mjs`，保留旧专项。本批不增加示例个数，仍 358；ImageViewer 对齐 18 → 19/23 加 4 项 Angular 映射，最后 viewerScale 债务清除；整体 1093 → 1094/1576（69.4%）、登记债 176 → 175、零登记债目录 53 → 54/73。ImageViewer 本轮已计划余项完成，完整 SSR/水合、国际化、服务 API、Popup/原生弹层统一栈仍属于贯穿任务，不以本批代替全库发布验收。

**接续任务**：第 5 轮 SelectInput 回归 → Select，按已定计划从实际缺口继续。

补充：ImageViewer/Dialog/Drawer 页面正常渲染，issues / badResources 为空；截图发现的 modeless 放大图片遮住导航问题已通过局部导航层级修复，未修改 vendor。

### 2026-11-29：第 5 轮 SelectInput 余项集中完成

- **范围与隔离**：用户明确 SelectInput 余项一次完成，不再按功能拆批。组件原登记债已为 0，本批核对实际组合行为，补齐当前计划余项，不虚增属性覆盖。原工作区同时存在另一批全局配置/国际化编辑，首轮类型失败来自该批配置代码；已将本次可分离改动移到独立 `codex/select-input-completion` 工作区，原工作区其他编辑保留，不并入提交。
- **弹层配置与上下文**：SelectInputPopupProps 扩为已实现 Popup 白名单：trigger/placement/delay/disabled/showArrow/destroyOnClose/类名/zIndex，加 attach、根/内容样式或函数、定位 offset/flip/preventOverflow、ignoreOutsideSelector 与可见/点击/滚动/到底回调。保留 SelectInput 对内容、触发节点、显隐和空内容隐藏的控制，不接受 triggerElement/content/visible/defaultVisible/hideEmptyPopup；不宣称任意 Popper modifier、完整 InputProps 或 TagInputProps。update() 刷新同引用 resolver、外部替换的目标及样式。保持布尔 popupVisibleChange 双向绑定，新增 popupVisibleChangeContext（visible/trigger/e）；popupProps.onVisibleChange 同步通知。普通面板默认最小宽度匹配外框、上限 1000px，自适应宽度模式不限 1000px；调用方样式覆盖默认值，观察外框尺寸变化更新位置和宽度。
- **状态与键盘**：value/inputValue/popupVisible 分离；受控只发提案、默认值一次初始化、拒绝关闭不清关键字，实际多选关闭且 reserveKeyword=false 才请求清空。allowInput 重点输入不切换关闭，Escape 收起后保持输入焦点，上下键展开，已处理/重复/IME/组合键不接管；无面板时允许聚焦编辑关键字，失焦恢复选择值。程序 inputValue/模式/允许输入变化取消旧 IME 草稿。clear 支持鼠标及 Enter/空格，不误开面板；单选保留原有清关键字契约，选择值由 clear 消费方决定，多选同时请求清空标签。Backspace 在空关键字可编辑多选下请求删除末项；Enter 只通知，不自动创建业务选择。输出回调内销毁后停止后续通知。
- **标签、回显与宽度**：显示标签保留原数组索引，缺少 label 的对象跳过回显但不导致误删，重复标签按位置删除；自定义/折叠模板关闭回调同样映射，非法下标不操作。minCollapsedNum 有限正值下取整，其余按不折叠，防止 NaN/Infinity/负数/越界；字符串 tag 实际替换文字，标签随 size，默认标签可键盘移除。valueDisplay 空串显式覆盖回显，编辑时隐藏展示区让关键字显示，label 独立保留。autoWidth 通过离屏同字号文本测量编辑区当前文本/占位，动态改变/关闭/切换模式可恢复，无 vendor 修改。
- **焦点、挂载与生命周期**：原生输入和自身浮层组成一次 focus/blur 边界，面板控件内部/回输入不 touched，离开整个区域才标记；relatedTarget=null 延迟确认 activeElement，迁移复位焦点不会误报失焦。输入 combobox 与面板 dialog 通过 id 关联，不假定自定义面板一定是 listbox。destroyOnClose 由 SelectInput 显式销毁自有面板模板，默认关闭保留；禁用/只读/空面板/popupProps.disabled 不展开，销毁取消焦点定时器/宽度观察并交 Popup 清理容器。共享 Popup 增强 Escape 默认阻止/IME/重复保护，挂载 resolver 异常与非法 outside 排除选择器安全回退，其余消费者保持既有行为。
- **示例与统计**：新增内部 TButton/TInput 综合示例和 `PORT=4317 CDP_PORT=9487 node scripts/qa-select-input-completion.mjs`（独立开发服务加 `--prebundle=false`，避免本机 Vite 依赖缓存临时文件拒绝写入），覆盖双目标、样式/定位、受控提案、编辑和标签/焦点组合。SelectInput 示例 4 → 5，总数 358 → 359；生成统计仍为 1094/1576（69.4%）、登记债 175、零登记债目录 54/73。SelectInput 31/43 加 12 项 Angular 映射、登记债仍为 0，新增上下文输出为 Angular 补充。完整 SSR/水合、国际化、跨 Popup/原生弹层全库统一栈仍为横切任务。

**接续任务**：第 5 轮 Select，核实已有实现后集中完善实际缺口。

补充验收：SelectInput / Popup / Select / AutoComplete 页面 issues / badResources 为空。面板内 TInput 停止 keydown 冒泡的 Escape 路径改用共享捕获后任务机制，仍尊重子输入 preventDefault，专项和原生 CDP 已覆盖；非 Escape 不拦截业务面板输入。完整 Popup/原生弹层优先级栈仍按横切任务追踪。

最后补充：popupProps.disabled 同时下发到内部 Popup，禁用会取消尚未执行的延迟展开，快速恢复启用不会重放旧手势；该定向用例、最终构建和会话检查通过。原工作区未合并其他开发中的改动，本次完整提交保存在独立分支供后续集成。


**本批验证**：独立工作区 `pnpm verify`、最终 `pnpm verify:session`、完整 `pnpm build`、新增 `qa-select-input-completion.mjs`、输入/数字输入路由样式回归和既有全量组件交互回归通过，missing 0 / extra 0。专项覆盖全部已接入弹层字段、节点/选择器/函数/异常及异文档回退、根/内容类样式/函数/定位偏移/缩放、显隐/点击/滚动及到底回调、hover延时/focus/mousedown/context-menu、外部排除与非法选择器、上下文原事件和受控拒绝、关键字保留/清空、无面板编辑、自动宽度开关、valueDisplay编辑隐藏、缺label/重复标签索引、字符串tag/非法折叠及关闭下标、Backspace/清空/标签删除键、外部写值取消IME、禁用/只读/配置禁用、保留/销毁重建、外部替换目标update()、销毁后方法和回调中销毁。原生CDP验证点击展开/可编辑重复点击保留、Escape、方向键、面板Tab和离开区域一次失焦，实测编辑区位于输入外框内；全量既有CVA updateOn blur/reset/touched和Form readonly/Popup组合回归通过。截图已检查，progress已生成并校验，diff检查通过；保留既有Browserslist、qrcode CommonJS和约810.17kB首包预算告警。本机默认Vite预打包曾因临时文件拒绝写入退出，使用独立服务 --prebundle=false 后正常验收；全量回归先前被开发HMR导航打断，最终在生成/构建稳定后重跑全部通过。

**本批验证**：`pnpm verify`、最终 `pnpm verify:session`、完整 `pnpm build`、新增 completion、原生命周期/挂载专项、Dialog/Drawer 挂载与既有全量组件回归通过，missing 0 / extra 0。新增专项覆盖缩放非法/极端/反向配置与十进制精度、上下限、滚轮锚定/零增量、镜像旋转后及祖先缩放拖动、次指针/身份/取消/丢捕获/禁用/缩放清理、两模式导航/滚轮、viewerScale 视口约束、缩略图/主图隔离/旧请求/失败/重试、SVG/单图标题/空列表、File URL 复用与精确释放、默认下载/订阅接管/禁用、CORS 配置/成功blob/HTTP失败/网络拒绝和关闭/换源/销毁取消。脚本临时 HTTP 服务验证真实慢主图+缩略图、切图后的迟到响应和解码失败后重试；下载仅替换浏览器 sink 与请求以验证动作和资源所有权，不声称绕过浏览器下载策略或 CORS。原生 CDP 验证鼠标、笔、单指拖动和双指捏合/取消，原生命周期与挂载继续验证键盘/层级/焦点。截图已检查，progress 已生成并校验，`git diff --check` 通过；保留既有 Browserslist、qrcode CommonJS 与首包预算告警（约 809.63 kB）。
### 2026-11-29：第 5 轮 Select 余项集中完成

- **交付范围**：按用户要求一次补齐 Select 全部登记余项，包含原计划第8轮的 scroll，不拆分下一批。输入区/标签/Popup/焦点生命周期复用 SelectInput，Select 只管理选项归一化、选择、导航与列表窗口。SelectInput 新增内部 overlayElement 查询；Calendar 消费扩展后的 SelectValue 时明确收窄 string/number，避免 bigint/object 传进日期解析。
- **状态与事件**：value/inputValue/popupVisible 共享受控/非受控规则，显式绑定只发提案；defaultValue/defaultInputValue/defaultPopupVisible 只初始化一次，CVA 写值优先、程序同步不回发。保留 change/search/focus/blur，新增 enter、inputChange、popupVisibleChangeContext；change 提供原始 option/selectedOptions/trigger/e，remove 提供 data/e 与旧别名。保留 keyword 以实际关闭/选择为准，拒绝关闭不清词；IME/229/重复/组合键/默认阻止保护、清空/Backspace/标签删除、max/checkAll/半选、禁用/只读/表单只读组合一并处理。
- **选项与异步**：keys 支持字段与 value/label 取值函数，valueType=object 返回原对象并按映射 key 匹配；key 区分 0/false/空串/bigint/字符串，重复使用首项、非法值忽略。分组后的平铺项独立呈现，options 替换保留身份并更新标签。filter 支持同步/Promise，单独提供 filter 即可输入；每轮请求版本及销毁守卫阻止旧结果覆盖，单选项抛错/拒绝按不匹配处理。创建项保存在本地并通知 create，字段映射写入对应属性、函数映射保留本地元数据，父级回填后去重。
- **模板与配置**：补齐 valueDisplay/collapsedItems/panelTopContent/panelBottomContent/suffixIcon、富内容 empty/loadingText/label/tips/option.content；折叠上下文提供全部原选项/折叠项/数量和相对删除回调。inputProps/selectInputProps/tagInputProps/tagProps/popupProps 使用实际接收组件白名单，文档明确优先级与受组件控制的字段，不宣称任意 Vue 属性或 Popper modifier 透传。Popup 支持自定义挂载/样式/定位、迁移原节点与草稿、显隐/点击/滚动回调，选项视口滚动转接 onScroll/onScrollToBottom，关闭/销毁取消到底去抖。
- **滚动与可访问性**：lazy 逐批挂载本地选项；virtual 以累计偏移/二分定位窗口，固定行高或 ResizeObserver 实测，配置/过滤变化复位。实测模式未访问行仍用 rowHeight 估值；不宣称未知远程高度精确定位。导航跳过不可选项，Home/End/箭头自动挂载并滚入活动项，重开定位已选项；combobox 指向真实 listbox 和已挂载活动行。截图核对发现 vendor checkbox width:100% 挤掉文字，已改为文字位于同一 checkbox 容器，并增加真实可见宽度检查。
- **示例与统计**：新增内部 TButton/TInput 综合示例、CVA updateOn blur 和5000项固定/实测/懒渲染示例，Select 7→9、全站359→361。42/55 实现输入加13项 Angular 映射，原22项登记债归零；总计1116/1576（70.8%）、债153、零债55/73。API/demo/progress 均通过生成器更新。新专项 `PORT=4317 CDP_PORT=9487 node scripts/qa-select-completion.mjs`，原 Form readonly 全量脚本改查共享 Popup 的实际显隐。

**接续任务**：第5轮 Cascader → Tree 基础过滤/勾选 → TreeSelect。完整SSR/水合、国际化和全库统一弹层栈保持独立横切验收。

**本批验证**：`pnpm verify`、完整 `pnpm build`、最终 `pnpm verify:session`、新 Select 专项、SelectInput 专项、既有全量组件交互回归、输入路由样式与共享初始渲染往返检查通过，missing0/extra0。专项验证受控拒绝/默认值一次、原对象身份/多类型key/重复与异常、字段及函数创建、同步/异步过滤旧结果/异常/销毁、IME/按键保护/配置阻止默认、标签模板/折叠/删除/max/checkAll、CVA updateOn blur/reset/disable/write、Popup挂载迁移/草稿/焦点/销毁/滚动与关闭去抖取消。5000项验证固定/实测窗口节点有界、滚动定位、Home/End跳过禁用项、重开已选项、懒追加/末项与过滤恢复。原生CDP验证键盘选择、点击编辑区/选项后选择与焦点保留、面板TInput Escape回编辑区；截图核对通过。Select/SelectInput/Calendar/Pagination/Form页面issues/badResources为空，progress生成/校验及diff检查通过。保留既有Browserslist、qrcode CommonJS、首包810.87kB预算告警；未修改其他工作区编辑。

### 2026-11-29：第 5 轮 Cascader 余项集中完成

- **范围与复用**：用户要求 Cascader 余项一次完成，原25项登记债全部实现。复用 SelectInput 的编辑/标签/Popup/自身焦点边界，面板保留 Cascader 独立树索引，不提前重构 Tree。SelectInput/Checkbox 本批无源码修改，真实 TCheckbox 负责复选框样式、语义和配置，未把浏览器默认控件用作示例替代。
- **状态与取值**：value/defaultValue 共享受控/非受控状态，初始默认只读取一次，修复清空后回填；新增 valueChange、受控 popupVisible 与布尔/上下文显隐事件、focus/blur/remove、CVA/updateOn blur/reset/disabled 和 Form readonly。valueType=full 按锁定上游输出路径，单选为路径数组、多选为路径列表，single 仍为末级值。valueMode/checkStrictly/max 组合按当前规则输出，禁用祖先影响后代、父项只联动可选叶子并保护已选禁用项；直接标签移除仍可移除已选禁用项。key 支持0、空串、bigint，字段映射包含disabled，非法/重复key与循环分支防护；完整原选项引用不被懒加载克隆替换。
- **配置与模板**：补齐autofocus/borderless/status/readonly/label/tips/prefixIcon/suffix/suffixIcon、inputProps/selectInputProps/tagInputProps/tagProps/checkProps以及popupProps已实现能力白名单。文档列明优先级、组件持有的状态字段及不接受任意Vue配置/Popper modifier。新增columnHeader/Footer原始/过滤选项和onFilter(string|predicate)、option上下文与onChange/onExpand、minCollapsedNum/collapsedItems、文字或模板valueDisplay及面板上下内容，保留旧投影指令并支持显式空串覆盖。模板内按钮回调不重复冒泡选择，旧节点回调失效；列过滤隐藏祖先时不渲染不可达后代列，换分支和重开清理相应过滤。
- **异步与生命周期**：filter支持Promise及原始data/option节点上下文，单独配置即可编辑，异常按不匹配，过期/销毁结果丢弃；节点提供本库value/label/level/disabled/path/pathNodes/parent/children/getPath/getChildren子集，不假装具备TreeStore任意修改方法，回调保留旧选项字段。load按数据/keys/loader/lazy版本及原始选项身份缓存与去重，失败显示重试标记且可重试；旧分支结果不抢回展开，替换数据/加载器失效旧结果。空结果确认叶子，点击可以选择，hover/方向键展开不自动选中；父项勾选加载完成后遵守最新max/禁用，关闭/只读/禁用/销毁后不补选。列内滚动转接Popup回调并去抖到底，关闭/销毁取消。
- **交互与统计**：输入combobox关联真实tree及活动treeitem，加载期不指向不存在节点；上下/Home/End定位、左右切层、Enter/Space选择、Escape关闭并回编辑区，IME/229/重复/组合键/默认阻止保护。新增综合示例含库内TButton/TInput/TCheckbox、受控拒绝、模板/挂载/表单；Cascader示例7→8，全站362。生成统计1141/1576（72.4%）、债128、零债56/73，Cascader47/53加6项Angular映射、债0。新专项 `PORT=4317 CDP_PORT=9487 node scripts/qa-cascader-completion.mjs`，开发服务继续使用 --prebundle=false，生成构建稳定后串行进行UI验证。

**接续任务**：第5轮 Tree 基础过滤/勾选 → TreeSelect；完整SSR/水合、国际化、全库弹层统一栈保持横切验收，不因登记债清零而宣称完成。

**本批验证**：`pnpm verify`、完整 `pnpm build`、最终 `pnpm verify:session`、新增 Cascader 专项、Select/SelectInput 专项、既有全量组件交互回归通过，missing0/extra0。专项覆盖默认值一次/清空不回填、受控拒绝、完整路径单多选/父优先、三种取值模式/半选/禁用祖先及受保护叶子/max、字段/对象输入/多类型key/循环防护、hover与click、列过滤字符串/谓词/异常/真实输入/换分支清草稿、自定义选项回调及旧节点回调失效、同步/异步搜索竞争/拒绝/IME/输入限制/按键保护、折叠/回显/投影模板/移除、原生Checkbox渲染和配置回调、外观配置、挂载迁移/草稿/焦点边界/Escape/销毁、列滚动/到底回调取消、CVA updateOn blur/reset/disable/write及Form readonly。懒加载验证同节点去重、分支竞争、失败重试、空叶子、显式叶子、缓存、替换数据/加载器旧结果隔离、关闭/禁用不补选、关闭重开不重放旧选择、父项勾选加载完成/max、hover空叶子不误选、销毁清理。原生CDP验证方向键切层/Enter选择、真实鼠标Checkbox单次选择及正确渲染、面板TInput Escape关闭并回编辑区，截图已检查。保留既有Browserslist、qrcode CommonJS和首包811.67kB预算告警。中途一次全量回归因构建HMR导航中断，已在构建稳定后重跑通过。
最终页面与样式验收：共享初始渲染及路由往返全部通过（含Cascader两轮），Cascader/Select/SelectInput/Form/TreeSelect页面issues/badResources为空，progress生成校验与diff检查通过。
