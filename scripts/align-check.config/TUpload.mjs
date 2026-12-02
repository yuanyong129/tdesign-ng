export default {
  upstream: 'upload',
  upstreamInterface: 'TdUploadProps',
  // 上游的四个受控/非受控别名在 Angular 侧合并为一个 files model（[(files)]）
  renames: { value: 'files', modelValue: 'files', defaultValue: 'files', defaultFiles: 'files' },
  angularOnly: [],
  ignoreUpstream: {
    // 内容投影：Angular 用 <ng-content>（theme=custom）
    default: 'Angular 用 <ng-content> 投影自定义内容，仅在 theme=custom 时生效',
    // 事件：Angular 用输出承载与上游等价的上下文
    onCancelUpload: 'Angular 用 (cancelUpload) 输出',
    onChange: 'Angular 用 (change) 输出，参数含 trigger/value/file/files/index/e',
    onDragenter: 'Angular 用 (dragenter) 输出，参数 { e }',
    onDragleave: 'Angular 用 (dragleave) 输出，参数 { e }',
    onDrop: 'Angular 用 (drop) 输出，参数 { e }',
    onFail: 'Angular 用 (fail) 输出，参数 { e, failedFiles, currentFiles, file, response }',
    onOneFileFail: 'Angular 用 (oneFileFail) 输出（逐文件失败）',
    onOneFileSuccess: 'Angular 用 (oneFileSuccess) 输出（逐文件成功）',
    onPreview: 'Angular 用 (preview) 输出，参数 { file, index, e }',
    onProgress: 'Angular 用 (progress) 输出，参数 { file, percent, type, XMLHttpRequest }',
    onRemove: 'Angular 用 (remove) 输出，参数 { e, index, file }',
    onSelectChange: 'Angular 用 (selectChange) 输出，参数 { files, currentSelectedFiles }',
    onSuccess: 'Angular 用 (success) 输出，参数 { file, files, response }',
    onValidate: 'Angular 用 (validate) 输出，参数 { type, files }',
    onWaitingUploadFilesChange: 'Angular 用 (waitingUploadFilesChange) 输出',
  },
};
