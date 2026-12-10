import type { InteractionDraft } from './types';

/** 摘要最少字数：按去除首尾空白后的字符数计算（一个汉字、一个字母、一个数字都算 1 字）。 */
export const SUMMARY_MIN_CHARS = 10;

export function summaryCharCount(raw: string): number {
  return Array.from(raw.trim()).length;
}

/** 摘要校验：空值与不足 10 字都返回提示文案，通过时返回 null。 */
export function validateSummary(raw: string): string | null {
  const count = summaryCharCount(raw);
  if (count === 0) return '摘要为必填项，请填写本次互动内容';
  if (count < SUMMARY_MIN_CHARS) {
    return `摘要不少于 ${SUMMARY_MIN_CHARS} 字，当前 ${count} 字`;
  }
  return null;
}

export const INTERACTION_CHANNELS = ['拜访', '电话沟通', '微信沟通'];

export type InteractionErrors = Partial<Record<keyof InteractionDraft, string>>;

export function validateDraft(draft: InteractionDraft): InteractionErrors {
  const errors: InteractionErrors = {};
  if (!draft.channel) errors.channel = '请选择互动方式';
  if (!draft.occurredAt) errors.occurredAt = '请选择互动时间';
  const summaryError = validateSummary(draft.summary);
  if (summaryError) errors.summary = summaryError;
  return errors;
}

export function hasErrors(errors: InteractionErrors): boolean {
  return Object.keys(errors).length > 0;
}
