// AC1 覆盖自检：把需求点名的「5 大类 · 16 子类型」逐个核对到具体事件 id。
// 同一个模块被两个入口调用，保证正文表格里的数字可被机器复算：
//   scripts/report-ac1-coverage.mjs -> docs/checks/ac1-coverage.log
//   src/__tests__/ac1-coverage.spec.ts -> npm test

// 显式 .ts 扩展名：本文件既要被 Vite/Vitest 打包，也要被 `tsx scripts/report-ac1-coverage.mjs`
// 直接加载（tsx 已在 devDependencies 声明），写全后缀避免不同加载器的解析差异。
import { CATEGORY_META, CATEGORY_ORDER, EVENTS } from './mockData.ts';
import type { EventCategory, MemberEvent } from './types.ts';

/** 需求原文点名的 16 个子类型：互动 3 · 活动 3 · 对接 4 · 服务 3 · 合同 3。 */
export const REQUIRED_SUBTYPES: Record<EventCategory, readonly string[]> = {
  interaction: ['拜访', '电话沟通', '微信沟通'],
  activity: ['报名', '签到', '缺席'],
  match: ['发起', '对方接受', '撮合成功', '关闭'],
  service: ['报修', '访客登记', '会议室预订'],
  contract: ['续约', '扩租', '退租'],
};

export interface CoverageCell {
  category: EventCategory;
  label: string;
  subtype: string;
  eventIds: string[];
}

export interface CoverageCategoryRow {
  category: EventCategory;
  label: string;
  count: number;
  subtypes: number;
}

export interface CoverageReport {
  memberId: string;
  /** 该会员的事件总条数（首屏每页 8 条，见 PAGE_SIZE）。 */
  eventTotal: number;
  categoryTotal: number;
  /** 数据里实际出现的不同子类型数。 */
  subtypeTotal: number;
  /** 需求点名的子类型数（恒为 16）。 */
  requiredSubtypeTotal: number;
  perCategory: CoverageCategoryRow[];
  cells: CoverageCell[];
  issues: string[];
  ok: boolean;
}

export function buildCoverage(memberId = 'M-2001', events: MemberEvent[] = EVENTS): CoverageReport {
  const scoped = events.filter((event) => event.memberId === memberId);
  const issues: string[] = [];
  const cells: CoverageCell[] = [];
  const perCategory: CoverageCategoryRow[] = [];

  for (const category of CATEGORY_ORDER) {
    const label = CATEGORY_META[category].label;
    const declared = REQUIRED_SUBTYPES[category];
    const inCategory = scoped.filter((event) => event.category === category);
    if (inCategory.length < 2) {
      issues.push(`${label}：仅 ${inCategory.length} 条事件，每类至少需要 2 条`);
    }
    for (const subtype of declared) {
      const hits = inCategory.filter((event) => event.subtype === subtype);
      if (hits.length < 2) {
        issues.push(`${label} / ${subtype}：仅 ${hits.length} 条事件，每个子类型至少需要 2 条`);
      }
      cells.push({ category, label, subtype, eventIds: hits.map((event) => event.id) });
    }
    for (const event of inCategory) {
      if (!declared.includes(event.subtype)) {
        issues.push(`${label} / ${event.subtype}：不在需求点名的子类型内（事件 ${event.id}）`);
      }
    }
    perCategory.push({
      category,
      label,
      count: inCategory.length,
      subtypes: new Set(inCategory.map((event) => event.subtype)).size,
    });
  }

  const subtypeTotal = new Set(scoped.map((event) => event.subtype)).size;
  const requiredSubtypeTotal = cells.length;
  if (subtypeTotal !== requiredSubtypeTotal) {
    issues.push(`数据里出现 ${subtypeTotal} 个子类型，需求点名 ${requiredSubtypeTotal} 个，两侧不一致`);
  }

  return {
    memberId,
    eventTotal: scoped.length,
    categoryTotal: CATEGORY_ORDER.length,
    subtypeTotal,
    requiredSubtypeTotal,
    perCategory,
    cells,
    issues,
    ok: issues.length === 0 && requiredSubtypeTotal === 16,
  };
}
