import { describe, expect, it } from 'vitest';

import {
  buildMonthCells,
  buildQuarterCells,
  buildWeekRows,
  defaultFormat,
  endOfDay,
  formatDate,
  formatValue,
  isSameDay,
  isoWeekOf,
  isoWeekStart,
  parseDate,
  parseDateByFormat,
  quarterOf,
  startOfDay,
  weekLabels,
} from './date-picker-utils';

/** 断言年月日与时分为本地时间，避免测试受时区影响。 */
function expectParts(
  date: Date | null,
  parts: { y: number; m: number; d: number; h?: number; mi?: number; s?: number; ms?: number },
): void {
  expect(date).not.toBeNull();
  const value = date as Date;
  expect(value.getFullYear()).toBe(parts.y);
  expect(value.getMonth()).toBe(parts.m);
  expect(value.getDate()).toBe(parts.d);
  expect(value.getHours()).toBe(parts.h ?? 0);
  expect(value.getMinutes()).toBe(parts.mi ?? 0);
  expect(value.getSeconds()).toBe(parts.s ?? 0);
  expect(value.getMilliseconds()).toBe(parts.ms ?? 0);
}

describe('formatDate', () => {
  const date = new Date(2024, 0, 5, 7, 8, 9, 10);

  it('按常用 token 格式化日期与时间', () => {
    expect(formatDate(date, 'YYYY-MM-DD')).toBe('2024-01-05');
    expect(formatDate(date, 'YY')).toBe('24');
    expect(formatDate(date, 'HH:mm:ss')).toBe('07:08:09');
    expect(formatDate(date, 'SSS')).toBe('010');
  });

  it('支持季度与 ISO 周 token', () => {
    expect(formatDate(date, 'YYYY-[Q]Q')).toBe('2024-Q1');
    expect(formatDate(date, 'YYYY-[W]WW')).toBe('2024-W01');
  });

  it('方括号内按字面量输出，未识别的 token 原样保留', () => {
    expect(formatDate(date, '[YYYY] YYYY')).toBe('YYYY 2024');
    expect(formatDate(date, 'YYYY年MM月DD日')).toBe('2024年01月05日');
    expect(formatDate(date, 'ddd')).toBe('ddd');
  });

  it('ISO 周跨年时 WW 只取周号，YYYY 仍是自然年（已知与上游 gggg 的差异）', () => {
    expect(formatDate(new Date(2021, 0, 1), 'YYYY-[W]WW')).toBe('2021-W53');
    expect(isoWeekOf(new Date(2021, 0, 1))).toEqual({ year: 2020, week: 53 });
  });
});

describe('isoWeekOf / isoWeekStart', () => {
  it('周一为一周起点，跨年周归属周四所在年', () => {
    expect(isoWeekOf(new Date(2021, 0, 1))).toEqual({ year: 2020, week: 53 });
    expect(isoWeekOf(new Date(2020, 11, 31))).toEqual({ year: 2020, week: 53 });
    expect(isoWeekOf(new Date(2021, 0, 4))).toEqual({ year: 2021, week: 1 });
    expect(isoWeekOf(new Date(2016, 0, 1))).toEqual({ year: 2015, week: 53 });
    expect(isoWeekOf(new Date(2024, 1, 29))).toEqual({ year: 2024, week: 9 });
  });

  it('isoWeekStart 返回该周的周一', () => {
    expectParts(isoWeekStart(2024, 1), { y: 2024, m: 0, d: 1 });
    expectParts(isoWeekStart(2024, 9), { y: 2024, m: 1, d: 26 });
    expectParts(isoWeekStart(2020, 53), { y: 2020, m: 11, d: 28 });
    expectParts(isoWeekStart(2021, 1), { y: 2021, m: 0, d: 4 });
  });

  it('周号大于该年实际周数时向后溢出到下一年的第 1 周', () => {
    expectParts(isoWeekStart(2021, 53), { y: 2022, m: 0, d: 3 });
  });
});

describe('quarterOf', () => {
  it('按月份落在 1~4 季度', () => {
    expect([0, 1, 2].map((month) => quarterOf(new Date(2024, month, 1)))).toEqual([1, 1, 1]);
    expect(quarterOf(new Date(2024, 3, 1))).toBe(2);
    expect(quarterOf(new Date(2024, 6, 1))).toBe(3);
    expect(quarterOf(new Date(2024, 11, 31))).toBe(4);
  });
});

describe('parseDateByFormat', () => {
  it('解析年月日与时间，缺省部分补 1 / 0', () => {
    expectParts(parseDateByFormat('2024-02-29', 'YYYY-MM-DD'), { y: 2024, m: 1, d: 29 });
    expectParts(parseDateByFormat('2024-1-5', 'YYYY-MM-DD'), { y: 2024, m: 0, d: 5 });
    expectParts(parseDateByFormat('24-02-29', 'YY-MM-DD'), { y: 2024, m: 1, d: 29 });
    expectParts(parseDateByFormat('2024-03', 'YYYY-MM'), { y: 2024, m: 2, d: 1 });
    expectParts(parseDateByFormat('2024-03-04 05:06', 'YYYY-MM-DD HH:mm'), {
      y: 2024,
      m: 2,
      d: 4,
      h: 5,
      mi: 6,
    });
    expectParts(parseDateByFormat('2024-03-04 05:06:07:123', 'YYYY-MM-DD HH:mm:ss:SSS'), {
      y: 2024,
      m: 2,
      d: 4,
      h: 5,
      mi: 6,
      s: 7,
      ms: 123,
    });
    expectParts(parseDateByFormat('07:08:09', 'HH:mm:ss'), { y: 1970, m: 0, d: 1, h: 7, mi: 8, s: 9 });
  });

  it('拒绝被 Date 自动进位的非法日期', () => {
    expect(parseDateByFormat('2023-02-29', 'YYYY-MM-DD')).toBeNull();
    expect(parseDateByFormat('2024-02-31', 'YYYY-MM-DD')).toBeNull();
    expect(parseDateByFormat('2024-13-01', 'YYYY-MM-DD')).toBeNull();
    expect(parseDateByFormat('2024-00-10', 'YYYY-MM-DD')).toBeNull();
  });

  it('解析季度与 ISO 周，越界值夹到合法区间', () => {
    expectParts(parseDateByFormat('2024-Q2', 'YYYY-[Q]Q'), { y: 2024, m: 3, d: 1 });
    expectParts(parseDateByFormat('2024-Q9', 'YYYY-[Q]Q'), { y: 2024, m: 9, d: 1 });
    expectParts(parseDateByFormat('2024-W01', 'YYYY-[W]WW'), { y: 2024, m: 0, d: 1 });
    const clamped = parseDateByFormat('2024-W99', 'YYYY-[W]WW');
    const expected = isoWeekStart(2024, 53);
    expectParts(clamped, {
      y: expected.getFullYear(),
      m: expected.getMonth(),
      d: expected.getDate(),
    });
  });

  it('支持方括号字面量与自定义分隔符', () => {
    expectParts(parseDateByFormat('2024年03月', 'YYYY[年]MM[月]'), { y: 2024, m: 2, d: 1 });
    expectParts(parseDateByFormat('2024/03/04', 'YYYY/MM/DD'), { y: 2024, m: 2, d: 4 });
  });

  it('格式不匹配或为空时返回 null', () => {
    expect(parseDateByFormat('garbage', 'YYYY-MM-DD')).toBeNull();
    expect(parseDateByFormat('', 'YYYY-MM-DD')).toBeNull();
    expect(parseDateByFormat('2024-03-04', 'MM-DD')).toBeNull();
    expect(parseDateByFormat('2024-03-04-extra', 'YYYY-MM-DD')).toBeNull();
  });
});

describe('parseDate', () => {
  it('接受 Date / 时间戳 / 格式串并做非法值兜底', () => {
    const source = new Date(2024, 1, 29, 10, 20, 30);
    const copy = parseDate(source, 'Date');
    expect(copy?.getTime()).toBe(source.getTime());
    expect(copy).not.toBe(source);

    expect(parseDate(0, 'time-stamp')?.getTime()).toBe(0);
    expect(parseDate(1700000000000, 'time-stamp')?.getTime()).toBe(1700000000000);
    expectParts(parseDate('2024-03-04', 'YYYY-MM-DD'), { y: 2024, m: 2, d: 4 });
    expectParts(parseDate('2024-03-04 08:09:10', 'YYYY-MM-DD HH:mm:ss'), {
      y: 2024,
      m: 2,
      d: 4,
      h: 8,
      mi: 9,
      s: 10,
    });
  });

  it('空值、非法 Date 与无法解析的字符串返回 null', () => {
    expect(parseDate(undefined, 'Date')).toBeNull();
    expect(parseDate(null as never, 'Date')).toBeNull();
    expect(parseDate('', 'Date')).toBeNull();
    expect(parseDate('   ', 'Date')).toBeNull();
    expect(parseDate(new Date('invalid'), 'Date')).toBeNull();
    expect(parseDate('not-a-date', 'Date')).toBeNull();
  });

  it('格式解析失败时回退到原生 Date 解析', () => {
    expectParts(parseDate('2024/03/04', 'YYYY-MM-DD'), { y: 2024, m: 2, d: 4 });
  });
});

describe('startOfDay / endOfDay / isSameDay', () => {
  it('把时间归零 / 归到当天最后一毫秒', () => {
    const date = new Date(2024, 5, 15, 13, 14, 15, 16);
    expectParts(startOfDay(date), { y: 2024, m: 5, d: 15 });
    expectParts(endOfDay(date), { y: 2024, m: 5, d: 15, h: 23, mi: 59, s: 59, ms: 999 });
  });

  it('isSameDay 忽略时间部分', () => {
    expect(isSameDay(new Date(2024, 5, 15, 0, 0), new Date(2024, 5, 15, 23, 59))).toBe(true);
    expect(isSameDay(new Date(2024, 5, 15), new Date(2024, 5, 16))).toBe(false);
    expect(isSameDay(new Date(2023, 11, 31), new Date(2024, 0, 1))).toBe(false);
  });
});

describe('weekLabels', () => {
  it('按一周起始日旋转表头', () => {
    expect(weekLabels(1)).toEqual(['一', '二', '三', '四', '五', '六', '日']);
    expect(weekLabels(0)).toEqual(['日', '一', '二', '三', '四', '五', '六']);
    expect(weekLabels(7)).toEqual(['日', '一', '二', '三', '四', '五', '六']);
    expect(weekLabels(-1)).toEqual(['六', '日', '一', '二', '三', '四', '五']);
  });
});

describe('buildMonthCells', () => {
  it('始终生成 6×7，并标记相邻月份的补齐格', () => {
    const rows = buildMonthCells(2024, 1, 1);
    expect(rows).toHaveLength(6);
    expect(rows.every((row) => row.length === 7)).toBe(true);
    const cells = rows.flat();
    expect(cells).toHaveLength(42);
    expectParts(cells[0].date, { y: 2024, m: 0, d: 29 });
    expect(cells[0].additional).toBe(true);
    expectParts(cells[3].date, { y: 2024, m: 1, d: 1 });
    expect(cells[3].additional).toBe(false);
    expectParts(cells[41].date, { y: 2024, m: 2, d: 10 });
    expect(cells[41].additional).toBe(true);
  });

  it('闰年 2 月包含 29 日，平年不包含', () => {
    const leap = buildMonthCells(2024, 1, 1).flat();
    expect(leap.some((cell) => cell.date.getMonth() === 1 && cell.date.getDate() === 29)).toBe(true);
    const normal = buildMonthCells(2023, 1, 1).flat();
    expect(normal.some((cell) => cell.date.getMonth() === 1 && cell.date.getDate() === 29)).toBe(false);
  });

  it('一周起始日影响第一格', () => {
    const sundayFirst = buildMonthCells(2024, 1, 0);
    expectParts(sundayFirst[0][0].date, { y: 2024, m: 0, d: 28 });
    expect(sundayFirst[0][0].additional).toBe(true);
    const january = buildMonthCells(2024, 0, 0);
    expectParts(january[0][0].date, { y: 2023, m: 11, d: 31 });
  });
});

describe('buildWeekRows / buildQuarterCells', () => {
  it('用行内第 4 天计算 ISO 周号', () => {
    const rows = buildWeekRows(buildMonthCells(2024, 1, 1));
    expect(rows).toHaveLength(6);
    expect(rows[0].week).toBe(isoWeekOf(new Date(2024, 1, 1)).week);
    expect(rows[0].weekYear).toBe(2024);
    expect(rows[0].cells).toHaveLength(7);
    expect(rows.every((row) => row.disabled === false)).toBe(true);
  });

  it('季度格固定 4 个，日期为每季首日', () => {
    const quarters = buildQuarterCells(2024);
    expect(quarters.map((cell) => cell.quarter)).toEqual([1, 2, 3, 4]);
    expect(quarters.map((cell) => cell.label)).toEqual(['Q1', 'Q2', 'Q3', 'Q4']);
    expect(quarters.map((cell) => cell.date.getMonth())).toEqual([0, 3, 6, 9]);
    expect(quarters.map((cell) => cell.date.getFullYear())).toEqual([2024, 2024, 2024, 2024]);
  });
});

describe('defaultFormat / formatValue', () => {
  it('Date 与时间戳默认按 YYYY-MM-DD 显示', () => {
    expect(defaultFormat('Date')).toBe('YYYY-MM-DD');
    expect(defaultFormat('time-stamp')).toBe('YYYY-MM-DD');
    expect(defaultFormat('YYYY-MM')).toBe('YYYY-MM');
  });

  it('按 valueType 输出 Date / 时间戳 / 格式串', () => {
    const date = new Date(2024, 2, 4, 5, 6, 7, 8);
    const copy = formatValue(date, 'Date');
    expect(copy).toBeInstanceOf(Date);
    expect((copy as Date).getTime()).toBe(date.getTime());
    expect(copy).not.toBe(date);
    expect(formatValue(date, 'time-stamp')).toBe(date.getTime());
    expect(formatValue(date, 'YYYY-MM-DD HH:mm:ss')).toBe('2024-03-04 05:06:07');
    expect(formatValue(date, 'YYYY')).toBe('2024');
  });
});
