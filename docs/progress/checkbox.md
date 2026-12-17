# Checkbox 多选框 · 开发进度

> 本文件由 `pnpm gen:progress` 生成，请勿手改；进度真相是 `align-check` 与源码。

- 目录：`packages/ng-components/src/components/checkbox/`
- 文档页：`/checkbox`（`packages/docs/src/app/docs/checkbox/checkbox.component.ts`）
- 状态：✅ 已对齐上游全部属性

## 概览

| 指标 | 数值 |
| --- | --- |
| 上游属性 | 24 |
| 已对齐 | 19 |
| 覆盖率 | 79.2% |
| 深度债 | 0（D1 0 / D2 0 / D3 0） |
| Angular 惯用映射 | 5（插槽 / 双向绑定 / 事件名，不计债） |
| 未登记缺失 | 0 |
| 文档示例 | 8 个 |

## 组件明细

### `TCheckbox`（`<t-checkbox>`）

上游接口 `TdCheckboxProps`；上游属性 14、已对齐 11（78.6%）；深度债 0 项；未登记缺失 0 项。

**已实现输入**

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `checked` | boolean \| undefined | undefined | 是否选中，独立使用时生效 |
| `defaultChecked` | boolean | false | 非受控初始选中态，仅初始化时读取 |
| `value` | CheckboxValue | true | 复选框的值，在复选框组中用于匹配 |
| `disabled` | boolean | false | 是否禁用 |
| `readonly` | boolean | false | 是否只读 |
| `indeterminate` | boolean | false | 是否显示为半选状态 |
| `checkAll` | boolean | false | 作为全选开关使用，只对复选框组有效 |
| `name` | string \| undefined | undefined | 原生 name 属性 |
| `label` | string \| undefined | undefined | 复选框文字 |
| `title` | string \| undefined | undefined | 原生 title 属性 |
| `ariaLabel` | string \| undefined | undefined | 内部原生 input 的 aria-label，用于没有可见文字标签的场景（如表格行选择）。 不传时保持现状，沿用 `<label>` 包裹的可见文字；不会强行兜底覆盖调用方标签。 |
| `ariaLabelledby` | string \| undefined | undefined | 内部原生 input 的 aria-labelledby，指向外部可见标签元素的 id。 |
| `lazyLoad` | boolean | false | 整块懒加载：开启后先只渲染空的 `<label>` 占位，等它进入可视区域再渲染 input、勾选框与文字。 观察不到 `IntersectionObserver`（SSR / 老浏览器）时立即渲染，不会出现永远不出现的复选框； 未渲染时占位壳没有输入框也不可聚焦，`ngOnDestroy`（组件销毁）会断开观察。 |

**已实现事件**

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `checkedChange` | boolean | 选中状态变化事件，用于双向绑定 |
| `change` | CheckboxChangeEvent | 值变化事件 |

**未实现（深度债）**

| 上游属性 | 类别 | 原因 |
| --- | --- | --- |
| `default` | Angular 惯用映射 | 内容通过 ng-content 投影，无需 default 插槽属性 |
| `modelValue` | Angular 惯用映射 | Angular 用 [(checked)] 双向绑定 + ControlValueAccessor |
| `onChange` | Angular 惯用映射 | Angular 用 (change) 输出，参数是 { value, event } |

### `TCheckboxGroup`（`<t-checkbox-group>`）

上游接口 `TdCheckboxGroupProps`；上游属性 10、已对齐 8（80.0%）；深度债 0 项；未登记缺失 0 项。

**已实现输入**

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | CheckboxGroupValue \| undefined | undefined | 选中的值集合 |
| `defaultValue` | CheckboxGroupValue | [] | 非受控初始值，仅初始化时读取 |
| `options` | CheckboxOption[] \| undefined | undefined | 选项列表，配置后用 options 渲染；不配置时使用内容投影 |
| `max` | number \| undefined | undefined | 最多可选中个数 |
| `disabled` | boolean | false | 是否禁用整组 |
| `readonly` | boolean | false | 是否只读整组 |
| `name` | string \| undefined | undefined | 原生 name 属性 |
| `ariaLabel` | string \| undefined | undefined | 复选框组（role="group"）的可访问名。不传时保持现状。 |
| `ariaLabelledby` | string \| undefined | undefined | 复选框组可访问名的引用 id。 |
| `lazyLoad` | boolean | false | 整组懒加载：**只对 `options` 渲染模式生效**，会把 `lazyLoad` 下发给每个内部复选框， 由它们各自在进入可视区域后再渲染内部结构。内容投影模式（`<t-checkbox>` 写在调用方模板里） 的子节点由调用方创建，组件无法延迟渲染，此时本属性不改变任何行为。 |

**已实现事件**

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `valueChange` | CheckboxGroupValue | 值变化事件，用于双向绑定 |
| `change` | CheckboxGroupChangeEvent | 变更事件，附带本次变化的选项信息 |

**未实现（深度债）**

| 上游属性 | 类别 | 原因 |
| --- | --- | --- |
| `modelValue` | Angular 惯用映射 | Angular 用 [(value)] 双向绑定 + ControlValueAccessor |
| `onChange` | Angular 惯用映射 | Angular 用 (change) 输出，参数是 { value, event } |

## 文档示例

- `packages/docs/src/app/docs/checkbox/demos/checkbox-basic.ts`
- `packages/docs/src/app/docs/checkbox/demos/checkbox-check-all.ts`
- `packages/docs/src/app/docs/checkbox/demos/checkbox-group.ts`
- `packages/docs/src/app/docs/checkbox/demos/checkbox-lazy-load.ts`
- `packages/docs/src/app/docs/checkbox/demos/checkbox-max.ts`
- `packages/docs/src/app/docs/checkbox/demos/checkbox-options.ts`
- `packages/docs/src/app/docs/checkbox/demos/checkbox-state.ts`
- `packages/docs/src/app/docs/checkbox/demos/checkbox-stateful.ts`
