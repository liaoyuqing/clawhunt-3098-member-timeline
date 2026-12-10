import { inRange } from './format';
import { eventsOfMember } from './mockData';
import type {
  DemoScenario,
  EventCategory,
  InteractionDraft,
  MemberEvent,
  TimelinePage,
  TimelineQuery,
} from './types';

/** 时间线接口桩：正式版替换为 GET /api/v1/members/{memberId}/timeline 等真实接口，函数签名保持不变。 */

export class TimelineApiError extends Error {
  readonly code: string;

  constructor(message: string, code: string) {
    super(message);
    this.name = 'TimelineApiError';
    this.code = code;
  }
}

interface MockBehavior {
  /** 模拟网络往返耗时（毫秒）；用例里设为 0 */
  latencyMs: number;
  /** 下一次取时间线失败一次，用于演示「加载失败可重试」 */
  failTimelineOnce: boolean;
  /** 非空时记录互动提交必定失败，错误码写在这里 */
  submitFailureCode: string | null;
}

const behavior: MockBehavior = {
  latencyMs: 240,
  failTimelineOnce: false,
  submitFailureCode: null,
};

const extraEvents: MemberEvent[] = [];

let submitSeq = 0;

export function configureMock(patch: Partial<MockBehavior>): void {
  Object.assign(behavior, patch);
}

export function resetMock(): void {
  behavior.latencyMs = 240;
  behavior.failTimelineOnce = false;
  behavior.submitFailureCode = null;
  extraEvents.length = 0;
  submitSeq = 0;
}

export function readMockBehavior(): Readonly<MockBehavior> {
  return behavior;
}

/** 演示情景：正常 / 无任何事件 / 加载失败 / 提交失败。 */
export function scenarioMemberId(scenario: DemoScenario): string {
  return scenario === 'empty' ? 'M-2999' : 'M-2001';
}

export function applyScenario(scenario: DemoScenario): void {
  behavior.failTimelineOnce = scenario === 'loadError';
  behavior.submitFailureCode = scenario === 'submitError' ? 'INTERACTION_SUBMIT_FAILED' : null;
}

function delay(ms: number): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function sortDesc(events: MemberEvent[]): MemberEvent[] {
  return [...events].sort((a, b) => Date.parse(b.occurredAt) - Date.parse(a.occurredAt));
}

function allEvents(memberId: string): MemberEvent[] {
  return [...eventsOfMember(memberId), ...extraEvents.filter((event) => event.memberId === memberId)];
}

export async function fetchTimeline(query: TimelineQuery): Promise<TimelinePage> {
  await delay(behavior.latencyMs);
  if (behavior.failTimelineOnce) {
    behavior.failTimelineOnce = false;
    throw new TimelineApiError('时间线服务暂时不可用（503），可点击重试再取一次。', 'TIMELINE_UNAVAILABLE');
  }
  const categories: EventCategory[] = query.categories;
  const filtered = sortDesc(allEvents(query.memberId)).filter((event) => {
    if (categories.length > 0 && !categories.includes(event.category)) return false;
    return inRange(event.occurredAt, query.range);
  });
  const start = (query.page - 1) * query.pageSize;
  const items = filtered.slice(start, start + query.pageSize);
  const loaded = Math.min(filtered.length, start + items.length);
  return {
    items,
    total: filtered.length,
    loaded,
    hasMore: loaded < filtered.length,
  };
}

export interface SubmitResult {
  id: string;
  event: MemberEvent;
}

export async function submitInteraction(memberId: string, draft: InteractionDraft): Promise<SubmitResult> {
  await delay(behavior.latencyMs);
  if (behavior.submitFailureCode) {
    throw new TimelineApiError('记录互动提交失败（服务暂时不可用）。', behavior.submitFailureCode);
  }
  submitSeq += 1;
  const id = `ev-i-9${String(submitSeq).padStart(3, '0')}`;
  const participantText = draft.participants.trim() || '未填写';
  const event: MemberEvent = {
    id,
    memberId,
    category: 'interaction',
    subtype: draft.channel || '拜访',
    title: `${draft.channel || '拜访'}记录（原型新增）`,
    occurredAt: draft.occurredAt,
    operator: '当前登录人 · TD-1024',
    summary: draft.summary.trim(),
    details: [
      { label: '互动方式', value: draft.channel || '拜访' },
      { label: '参与人', value: participantText },
      { label: '下次跟进', value: draft.nextFollowUp || '未安排' },
      { label: '记录人', value: '当前登录人 · TD-1024' },
    ],
  };
  extraEvents.push(event);
  return { id, event };
}
