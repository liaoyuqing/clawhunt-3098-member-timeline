// 会员 360 时间线的领域类型。金额字段一律以「分」为单位的整数，不出现浮点金额。

export type EventCategory = 'interaction' | 'activity' | 'match' | 'service' | 'contract';

export type TimeRange = 'd30' | 'd90' | 'all';

export interface EventDetailRow {
  label: string;
  value: string;
  /** 金额行以「分」为单位的整数值；有值时按「1,280,000 分（¥12,800.00）」展示。 */
  cents?: number;
}

export interface MemberEvent {
  id: string;
  memberId: string;
  category: EventCategory;
  /** 子类型：拜访 / 签到 / 撮合成功 / 报修 / 续约 等 */
  subtype: string;
  title: string;
  /** ISO 8601，带 +08:00 偏移 */
  occurredAt: string;
  /** 操作人，格式「姓名 · 工号」 */
  operator: string;
  /** 一句话摘要，列表折叠态可见 */
  summary: string;
  details: EventDetailRow[];
  /** 关联对象：对接类指向商机，活动类指向活动 */
  link?: { kind: 'opportunity' | 'activity'; id: string; label: string };
}

export interface Member {
  id: string;
  name: string;
  code: string;
  level: string;
  owner: string;
  orgId: string;
  siteId: string;
  joinedAt: string;
}

export interface TimelineQuery {
  memberId: string;
  categories: EventCategory[];
  range: TimeRange;
  page: number;
  pageSize: number;
}

export interface TimelinePage {
  items: MemberEvent[];
  /** 满足筛选条件的总条数 */
  total: number;
  /** 已加载条数 */
  loaded: number;
  hasMore: boolean;
}

export interface InteractionDraft {
  /** 互动方式：拜访 / 电话沟通 / 微信沟通 */
  channel: string;
  occurredAt: string;
  participants: string;
  summary: string;
  nextFollowUp: string;
}

export type DemoScenario = 'normal' | 'empty' | 'loadError' | 'submitError';
