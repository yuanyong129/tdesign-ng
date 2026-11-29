import type { Content } from '../../_utils/content';
import type { InputOptions } from '../input/input-options';
import type { SelectInputPopupProps, SelectInputTagProps, SelectInputTagInputProps } from '../select-input/select-input.types';
export const SELECT_SIZES = ['small', 'medium', 'large'] as const;
export type SelectSize = (typeof SELECT_SIZES)[number];
export const SELECT_STATUSES = ['default', 'success', 'warning', 'error'] as const;
export type SelectStatus = (typeof SELECT_STATUSES)[number];
export type SelectPrimitive = string | number | boolean | bigint;
export type SelectValue = SelectPrimitive | SelectOptionObj | Record<string, unknown>;
export type SelectSingleValue = SelectValue | null;
export type SelectMultipleValue = SelectValue[];
export interface SelectOptionObj {
  label?: string;
  value: SelectPrimitive;
  disabled?: boolean;
  content?: Content;
  title?: string;
  checkAll?: boolean;
}
export interface SelectOptionGroupObj { group: string; label?: string; divider?: boolean; children: SelectOption[]; }
export type SelectOption = SelectPrimitive | SelectOptionObj | Record<string, unknown>;
export type SelectOptionInput = SelectOption | SelectOptionGroupObj;
export interface SelectKeys {
  value?: string | ((option: SelectOption) => SelectPrimitive);
  label?: string | ((option: SelectOption) => string);
  disabled?: string;
}
export type SelectValueChangeTrigger = 'check' | 'uncheck' | 'clear' | 'tag-remove' | 'backspace' | 'default';
export interface SelectChangeEvent {
  value: SelectSingleValue | SelectMultipleValue;
  option?: SelectOption;
  selectedOptions: SelectOption[];
  trigger: SelectValueChangeTrigger;
  event?: Event;
  e?: Event;
}
export interface SelectRemoveEvent { value: SelectPrimitive; option?: SelectOption; data: SelectOption; event: Event; e: Event; }
export interface SelectEnterEvent { inputValue: string; value: SelectSingleValue | SelectMultipleValue; e: KeyboardEvent; }
export interface SelectValueDisplayContext {
  $implicit: SelectSingleValue | SelectMultipleValue;
  value: SelectSingleValue | SelectMultipleValue;
  displayValue: SelectSingleValue | SelectMultipleValue;
  onClose: (index: number) => void;
}
export interface SelectCollapsedItemsContext {
  $implicit: SelectOption[];
  value: SelectOption[];
  collapsedSelectedItems: SelectOption[];
  count: number;
  onClose: (context: { index: number; e?: MouseEvent }) => void;
}
export type SelectPopupProps = SelectInputPopupProps;
/** Component-owned selection/search/panel bindings cannot be overridden through this object. */
export interface SelectInputProps {
  autoWidth?: boolean;
  autofocus?: boolean;
  borderless?: boolean;
  clearable?: boolean;
  disabled?: boolean;
  readonly?: boolean;
  placeholder?: string;
  size?: SelectSize;
  status?: SelectStatus;
  label?: Content;
  tips?: Content;
  suffix?: Content;
  inputProps?: InputOptions;
  tagInputProps?: SelectInputTagInputProps;
  tagProps?: SelectInputTagProps;
  popupProps?: SelectPopupProps;
}
/** Virtual supports measured or fixed row heights; lazy incrementally mounts rows. */
export interface SelectScroll { type: 'lazy' | 'virtual'; rowHeight?: number; bufferSize?: number; threshold?: number; isFixedRowHeight?: boolean; }
export interface SelectOptionGroupView { label: string | null; options: SelectOptionObj[]; }
export function isSelectOptionGroup(option: SelectOptionInput): option is SelectOptionGroupObj {
  return typeof option === 'object' && option !== null && 'group' in option && Array.isArray(option['children']);
}
export function normalizeSelectOption(option: SelectOption): SelectOptionObj {
  if (typeof option !== 'object' || option === null) return { label: String(option), value: option as SelectPrimitive };
  return { ...option, value: option['value'] as SelectPrimitive, label: String(option['label'] ?? option['value'] ?? '') };
}
