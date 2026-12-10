import { isoAt } from './format';

/** 时间线里「资源对接」「活动参与」两类事件指向的目标页数据（示意页用）。 */

export interface OpportunityRecord {
  id: string;
  code: string;
  name: string;
  memberId: string;
  counterparty: string;
  stage: string;
  amountCents: number | null;
  owner: string;
  updatedAt: string;
  nextAction: string;
}

export interface ActivityRecord {
  id: string;
  code: string;
  name: string;
  startAt: string;
  location: string;
  status: string;
  registeredSeats: number;
  attendedSeats: number;
  host: string;
}

export const OPPORTUNITIES: OpportunityRecord[] = [
  {
    id: 'opp-3101',
    code: 'OPP-3101',
    name: '云栖材料 · 检测服务撮合',
    memberId: 'M-2001',
    counterparty: '云栖材料',
    stage: '已成交',
    amountCents: 2400000,
    owner: '林书言 · TD-1024',
    updatedAt: isoAt(3, '17:40'),
    nextAction: '履约跟踪：首批检测报告 2026-12-20 前交付',
  },
  {
    id: 'opp-3102',
    code: 'OPP-3102',
    name: '拓元物流 · 仓储托管对接',
    memberId: 'M-2001',
    counterparty: '拓元物流',
    stage: '商务沟通',
    amountCents: 860000,
    owner: '邓一舟 · TD-1077',
    updatedAt: isoAt(9, '15:05'),
    nextAction: '两周内出报价单，等待对方商务确认',
  },
  {
    id: 'opp-3103',
    code: 'OPP-3103',
    name: '恒玖检测 · 计量检测对接',
    memberId: 'M-2001',
    counterparty: '恒玖检测',
    stage: '待对方响应',
    amountCents: 320000,
    owner: '林书言 · TD-1024',
    updatedAt: isoAt(16, '09:20'),
    nextAction: '3 个工作日内未响应则更换备选供应商',
  },
  {
    id: 'opp-3097',
    code: 'OPP-3097',
    name: '星野能源 · 结构件外协对接',
    memberId: 'M-2001',
    counterparty: '星野能源',
    stage: '已关闭',
    amountCents: null,
    owner: '邓一舟 · TD-1077',
    updatedAt: isoAt(56, '11:30'),
    nextAction: '2027-06 重新触达',
  },
];

export const ACTIVITIES: ActivityRecord[] = [
  {
    id: 'act-4101',
    code: 'ACT-4101',
    name: '产业对接沙龙（第 12 期）',
    startAt: '2026-12-18 14:00',
    location: 'A 栋 12F 路演厅',
    status: '待举办',
    registeredSeats: 2,
    attendedSeats: 0,
    host: '会员运营组 · 周以宁',
  },
  {
    id: 'act-4098',
    code: 'ACT-4098',
    name: '会员日 · 供应链专场',
    startAt: '2026-11-21 14:00',
    location: 'A 栋 12F 路演厅',
    status: '已结束',
    registeredSeats: 2,
    attendedSeats: 2,
    host: '会员运营组 · 周以宁',
  },
  {
    id: 'act-4091',
    code: 'ACT-4091',
    name: '年度政策解读会',
    startAt: '2026-10-30 14:00',
    location: 'C 栋 1F 报告厅',
    status: '已结束（会员缺席）',
    registeredSeats: 2,
    attendedSeats: 0,
    host: '政策研究组 · 高聿',
  },
];

export function findOpportunity(id: string): OpportunityRecord | undefined {
  return OPPORTUNITIES.find((item) => item.id === id);
}

export function findActivity(id: string): ActivityRecord | undefined {
  return ACTIVITIES.find((item) => item.id === id);
}
