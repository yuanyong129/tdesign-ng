import type { TemplateRef } from '@angular/core';
import type { OverlayAttachNode } from '../../_utils/overlay-attachment';
import type { DialogActionButton } from '../dialog/dialog.types';
import type { PopconfirmButton } from '../popconfirm/popconfirm.component';
import type { CalendarController } from '../calendar/calendar.types';
import type { TableLocale } from '../table/table.types';
import type { ButtonTheme } from '../button/button.types';

/** 支持占位符的配置文案，也可以使用格式化函数。 */
export type TConfigText =
  | string
  | ((values: Record<string, number | string>) => string);
export interface TQrCodeConfig {
  expiredText?: string;
  refreshText?: string;
  scannedText?: string;
}
export interface TPaginationConfig {
  itemsPerPage?: TConfigText;
  jumpTo?: string;
  page?: string;
  total?: TConfigText;
  ariaLabel?: string;
  firstPage?: string;
  previousPage?: string;
  nextPage?: string;
  lastPage?: string;
  pageNumber?: TConfigText;
  forwardPages?: TConfigText;
  backwardPages?: TConfigText;
  jumpToPage?: string;
}
export interface TCascaderConfig {
  empty?: string;
  loadingText?: string;
  placeholder?: string;
  loadFailedText?: string;
  optionsAriaLabel?: string;
  levelAriaLabel?: TConfigText;
}
export interface TTreeSelectConfig {
  empty?: string;
  loadingText?: string;
  placeholder?: string;
  optionsAriaLabel?: string;
  collapseText?: string;
  expandText?: string;
}
export interface TTransferConfig {
  title?: TConfigText;
  empty?: string;
  placeholder?: string;
  sourceList?: string;
  targetList?: string;
  moveToRight?: string;
  moveToLeft?: string;
}
export interface TRateConfig {
  rateText?: string[];
  ariaLabel?: string;
}
export interface TUploadConfig {
  sizeLimitMessage?: string;
  cancelUploadText?: string;
  selectFileText?: string;
  previewImageText?: string;
  triggerUploadText?: {
    fileInput?: string;
    image?: string;
    normal?: string;
    reupload?: string;
    continueUpload?: string;
    delete?: string;
    uploading?: string;
  };
  dragger?: {
    clickAndDragText?: string;
    dragDropText?: string;
    draggingText?: string;
  };
  file?: {
    fileNameText?: string;
    fileSizeText?: string;
    fileStatusText?: string;
    fileOperationText?: string;
    fileOperationDateText?: string;
  };
  progress?: {
    uploadingText?: string;
    waitingText?: string;
    failText?: string;
    successText?: string;
    xhrFailText?: string;
    xhrTimeoutText?: string;
    xhrAbortText?: string;
  };
}
export interface TSwitchConfig {
  ariaLabel?: string;
}
export interface TLoadingConfig {
  ariaLabel?: string;
}
export interface TTextareaConfig {
  ariaLabel?: string;
}
export interface TDatePickerConfig {
  placeholder?: Partial<
    Record<'date' | 'month' | 'year' | 'quarter' | 'week', string>
  >;
  weekdays?: string[];
  months?: string[];
  quarters?: string[];
  rangeSeparator?: string;
  format?: string;
  confirm?: string;
  now?: string;
  selectTime?: string;
  selectDate?: string;
  yearAriaLabel?: string;
  monthAriaLabel?: string;
  weekAbbreviation?: string;
  [key: string]: unknown;
}
export interface TCalendarConfig {
  yearSelection?: TConfigText;
  monthSelection?: TConfigText;
  yearRadio?: string;
  monthRadio?: string;
  hideWeekend?: string;
  showWeekend?: string;
  today?: string;
  thisMonth?: string;
  week?: string;
  cellMonth?: string;
  firstDayOfWeek?: number;
  fillWithZero?: boolean;
  controllerConfig?: CalendarController;
}
export interface TActionConfig {
  confirm?: DialogActionButton;
  cancel?: DialogActionButton;
  confirmBtnTheme?: Partial<
    Record<'default' | 'info' | 'warning' | 'danger' | 'success', ButtonTheme>
  >;
}
export interface TGlobalConfig {
  qrcode?: TQrCodeConfig;
  pagination?: TPaginationConfig;
  datePicker?: TDatePickerConfig;
  calendar?: TCalendarConfig;
  dialog?: TActionConfig;
  drawer?: TActionConfig;
  popconfirm?: {
    confirm?: PopconfirmButton;
    cancel?: PopconfirmButton;
    confirmBtnTheme?: TActionConfig['confirmBtnTheme'];
  };
  table?: TableLocale & {
    expandIcon?: TemplateRef<unknown>;
    sortIcon?: TemplateRef<unknown>;
    [key: string]: unknown;
  };
  input?: { placeholder?: string };
  select?: {
    empty?: string;
    loadingText?: string;
    placeholder?: string;
    clearIcon?: TemplateRef<unknown>;
  };
  cascader?: TCascaderConfig;
  treeSelect?: TTreeSelectConfig;
  tree?: { empty?: string; folderIcon?: TemplateRef<unknown> };
  transfer?: TTransferConfig;
  rate?: TRateConfig;
  upload?: TUploadConfig;
  switch?: TSwitchConfig;
  loading?: TLoadingConfig;
  textarea?: TTextareaConfig;
  timePicker?: {
    now?: string;
    confirm?: string;
    placeholder?: string;
    anteMeridiem?: string;
    postMeridiem?: string;
    dayjsLocale?: string;
  };
  image?: {
    errorText?: string;
    loadingText?: string;
    replaceImageSrc?: (src: string) => string;
  };
  tag?: { closeIcon?: TemplateRef<unknown> };
  steps?: { errorIcon?: TemplateRef<unknown> };
  form?: {
    requiredMark?: boolean;
    errorMessage?: Record<string, string>;
    colonText?: string;
  };
  icon?: Record<string, TemplateRef<unknown> | undefined>;
  attach?:
    | OverlayAttachNode
    | Partial<
        Record<'dialog' | 'drawer' | 'popup' | 'imageViewer', OverlayAttachNode>
      >;
  animation?: {
    include?: Array<'ripple' | 'expand' | 'fade'>;
    exclude?: Array<'ripple' | 'expand' | 'fade'>;
  };
  /** 其他组件的全局文案配置。 */
  [key: string]: unknown;
}
