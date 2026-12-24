import { describe, expect, it } from 'vitest';

import { formatConfigText } from '../components/config-provider/config-provider.service';
import enUS from './en_US';
import zhCN from './zh_CN';

describe('locale i18n keys (B9)', () => {
  it('zh_CN 与 en_US 都补齐了 ARIA / 状态文案 key', () => {
    for (const locale of [zhCN, enUS]) {
      const required = [
        locale.pagination.ariaLabel,
        locale.pagination.firstPage,
        locale.pagination.previousPage,
        locale.pagination.nextPage,
        locale.pagination.lastPage,
        locale.pagination.pageNumber,
        locale.pagination.forwardPages,
        locale.pagination.backwardPages,
        locale.pagination.jumpToPage,
        locale.upload.selectFileText,
        locale.upload.previewImageText,
        locale.upload.progress?.xhrFailText,
        locale.upload.progress?.xhrTimeoutText,
        locale.upload.progress?.xhrAbortText,
        locale.transfer.sourceList,
        locale.transfer.targetList,
        locale.transfer.moveToRight,
        locale.transfer.moveToLeft,
        locale.cascader.loadFailedText,
        locale.cascader.optionsAriaLabel,
        locale.cascader.levelAriaLabel,
        locale.treeSelect.optionsAriaLabel,
        locale.treeSelect.collapseText,
        locale.treeSelect.expandText,
        locale.rate.ariaLabel,
        locale.switch.ariaLabel,
        locale.loading.ariaLabel,
        locale.textarea.ariaLabel,
      ];
      for (const value of required) {
        expect(typeof value === 'string' && value.length > 0).toBe(true);
      }
    }
  });

  it('中文默认文案保持原样（含占位符与末尾空格）', () => {
    expect(zhCN.pagination.ariaLabel).toBe('分页');
    expect(zhCN.pagination.firstPage).toBe('首页');
    expect(zhCN.pagination.previousPage).toBe('上一页');
    expect(zhCN.pagination.nextPage).toBe('下一页');
    expect(zhCN.pagination.lastPage).toBe('末页');
    expect(zhCN.pagination.pageNumber).toBe('第 {page} 页');
    expect(zhCN.pagination.forwardPages).toBe('向前 {count} 页');
    expect(zhCN.pagination.backwardPages).toBe('向后 {count} 页');
    expect(zhCN.pagination.jumpToPage).toBe('跳转页码');
    expect(zhCN.upload.selectFileText).toBe('选择要上传的文件');
    expect(zhCN.upload.previewImageText).toBe('预览图片');
    expect(zhCN.upload.progress?.xhrFailText).toBe('上传失败，请稍后重试。');
    expect(zhCN.upload.progress?.xhrTimeoutText).toBe('上传超时。');
    expect(zhCN.upload.progress?.xhrAbortText).toBe('上传已取消。');
    expect(zhCN.transfer.sourceList).toBe('源列表');
    expect(zhCN.transfer.targetList).toBe('目标列表');
    expect(zhCN.transfer.moveToRight).toBe('移至右侧');
    expect(zhCN.transfer.moveToLeft).toBe('移至左侧');
    expect(zhCN.cascader.loadFailedText).toBe('加载失败，点击重试');
    expect(zhCN.cascader.optionsAriaLabel).toBe('级联选项');
    expect(zhCN.cascader.levelAriaLabel).toBe('第 {level} 级');
    expect(zhCN.treeSelect.optionsAriaLabel).toBe('树选择选项');
    expect(zhCN.treeSelect.collapseText).toBe('收起 ');
    expect(zhCN.treeSelect.expandText).toBe('展开 ');
    expect(zhCN.rate.ariaLabel).toBe('评分');
    expect(zhCN.switch.ariaLabel).toBe('开关');
    expect(zhCN.loading.ariaLabel).toBe('加载中');
    expect(zhCN.textarea.ariaLabel).toBe('多行文本');
  });

  it('英文文案为对应翻译', () => {
    expect(enUS.pagination.ariaLabel).toBe('Pagination');
    expect(enUS.pagination.firstPage).toBe('First page');
    expect(enUS.pagination.previousPage).toBe('Previous page');
    expect(enUS.pagination.nextPage).toBe('Next page');
    expect(enUS.pagination.lastPage).toBe('Last page');
    expect(enUS.pagination.jumpToPage).toBe('Jump to page');
    expect(enUS.upload.selectFileText).toBe('Select file');
    expect(enUS.upload.previewImageText).toBe('Preview image');
    expect(enUS.transfer.sourceList).toBe('Source list');
    expect(enUS.transfer.targetList).toBe('Target list');
    expect(enUS.transfer.moveToRight).toBe('Move to right');
    expect(enUS.transfer.moveToLeft).toBe('Move to left');
    expect(enUS.cascader.loadFailedText).toBe('Failed to load, click to retry');
    expect(enUS.cascader.optionsAriaLabel).toBe('Cascader options');
    expect(enUS.treeSelect.optionsAriaLabel).toBe('Tree selector options');
    expect(enUS.treeSelect.collapseText).toBe('Collapse ');
    expect(enUS.treeSelect.expandText).toBe('Expand ');
    expect(enUS.rate.ariaLabel).toBe('Rating');
    expect(enUS.switch.ariaLabel).toBe('Switch');
    expect(enUS.loading.ariaLabel).toBe('Loading');
    expect(enUS.textarea.ariaLabel).toBe('Multiline text');
  });
});

describe('formatConfigText 占位符替换', () => {
  it('{page} 替换正常', () => {
    expect(formatConfigText(zhCN.pagination.pageNumber, { page: 3 })).toBe('第 3 页');
    expect(formatConfigText(enUS.pagination.pageNumber, { page: 3 })).toBe('Page 3');
  });

  it('{count} 替换正常（向前/向后页）', () => {
    expect(formatConfigText(zhCN.pagination.forwardPages, { count: 5 })).toBe('向前 5 页');
    expect(formatConfigText(zhCN.pagination.backwardPages, { count: 5 })).toBe('向后 5 页');
    expect(formatConfigText(enUS.pagination.forwardPages, { count: 5 })).toBe('5 pages forward');
    expect(formatConfigText(enUS.pagination.backwardPages, { count: 5 })).toBe('5 pages backward');
  });

  it('{level} 替换正常（级联菜单级数）', () => {
    expect(formatConfigText(zhCN.cascader.levelAriaLabel, { level: 2 })).toBe('第 2 级');
    expect(formatConfigText(enUS.cascader.levelAriaLabel, { level: 2 })).toBe('Level 2');
  });

  it('未知占位符保持原样，函数式文案可用', () => {
    expect(formatConfigText('第 {page} 页 / {unknown}', { page: 1 })).toBe('第 1 页 / {unknown}');
    expect(formatConfigText((values) => `L${values['level']}`, { level: 4 })).toBe('L4');
  });
});
