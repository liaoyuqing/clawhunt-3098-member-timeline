import type { TimeRange } from './types.ts';

/** 原型固定演示时钟：所有「近 30 天 / 近 90 天」都相对这一时刻计算，保证截图与用例可复现。 */
export const DEMO_NOW = '2026-12-10T10:00:00+08:00';

const DAY_MS = 86_400_000;

/** 从演示时钟往前推 daysAgo 天，拼出带 +08:00 偏移的时间串（不依赖运行机器时区）。 */
export function isoAt(daysAgo: number, time: string): string {
  const base = Date.UTC(2026, 11, 10);
  const day = new Date(base - daysAgo * DAY_MS);
  const y = day.getUTCFullYear();
  const m = String(day.getUTCMonth() + 1).padStart(2, '0');
  const d = String(day.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}T${time}:00+08:00`;
}

/** 2026-12-09 15:20（按事件自带偏移显示，不跟随浏览器时区）。 */
export function formatDateTime(iso: string): string {
  return iso.slice(0, 16).replace('T', ' ');
}

export function formatDate(iso: string): string {
  return iso.slice(0, 10);
}

export function dayDiff(iso: string, nowIso: string = DEMO_NOW): number {
  return Math.floor((Date.parse(nowIso) - Date.parse(iso)) / DAY_MS);
}

export function relativeLabel(iso: string, nowIso: string = DEMO_NOW): string {
  const days = dayDiff(iso, nowIso);
  if (days <= 0) return '今天';
  if (days === 1) return '昨天';
  if (days < 30) return `${days} 天前`;
  const months = Math.floor(days / 30);
  return `${months} 个月前`;
}

/** 金额以「分」存整数，展示时才换算成元，永不出现浮点中间值。 */
export function formatCents(cents: number): string {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(Math.trunc(cents));
  const yuan = String(Math.floor(abs / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const fen = String(abs % 100).padStart(2, '0');
  return `${sign}¥${yuan}.${fen}`;
}

/** 「1,280,000 分（¥12,800.00）」：存储值仍是整数分，元只用于展示。 */
export function formatMoneyCents(cents: number): string {
  const grouped = String(Math.trunc(cents)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${grouped} 分（${formatCents(cents)}）`;
}

export function rangeDays(range: TimeRange): number {
  if (range === 'd30') return 30;
  if (range === 'd90') return 90;
  return Number.POSITIVE_INFINITY;
}

export function inRange(iso: string, range: TimeRange, nowIso: string = DEMO_NOW): boolean {
  return dayDiff(iso, nowIso) < rangeDays(range);
}

export const RANGE_LABEL: Record<TimeRange, string> = {
  d30: '近 30 天',
  d90: '近 90 天',
  all: '全部',
};
