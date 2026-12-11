import { describe, expect, it } from 'vitest';
import { REQUIRED_SUBTYPES, buildCoverage } from '../lib/coverage';
import { CATEGORY_ORDER } from '../lib/mockData';

// 与 docs/checks/ac1-coverage.log 同源：正文里的覆盖表就是这份断言的结果。
describe('AC1 子类型覆盖自检', () => {
  const report = buildCoverage('M-2001');

  it('5 大类 · 16 子类型 · 19 条事件，每类每子类型 ≥1 条', () => {
    expect(report.categoryTotal).toBe(5);
    expect(report.requiredSubtypeTotal).toBe(16);
    expect(report.subtypeTotal).toBe(16);
    expect(report.eventTotal).toBe(19);
    expect(report.issues).toEqual([]);
    expect(report.ok).toBe(true);
    for (const cell of report.cells) {
      expect(cell.eventIds.length, `${cell.label}/${cell.subtype}`).toBeGreaterThanOrEqual(1);
    }
  });

  it('每个类别至少 2 条事件，且只出现需求点名的子类型', () => {
    for (const category of CATEGORY_ORDER) {
      const row = report.perCategory.find((item) => item.category === category);
      expect(row?.count, category).toBeGreaterThanOrEqual(2);
      expect(row?.subtypes).toBe(REQUIRED_SUBTYPES[category].length);
      expect(REQUIRED_SUBTYPES[category].length).toBeGreaterThanOrEqual(3);
    }
  });
});
