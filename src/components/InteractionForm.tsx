import { Alert, DatePicker, Input, Radio, RadioGroup, Textarea } from 'tdesign-react';
import { INTERACTION_CHANNELS, SUMMARY_MIN_CHARS, summaryCharCount } from '../lib/validation';
import type { InteractionErrors } from '../lib/validation';
import type { InteractionDraft } from '../lib/types';

export interface InteractionFormProps {
  values: InteractionDraft;
  errors: InteractionErrors;
  submitError: string | null;
  disabled?: boolean;
  onChange: (patch: Partial<InteractionDraft>) => void;
}

/** 记录互动表单本体：抽屉与「提交失败」画板共用同一份实现。 */
export function InteractionForm({ values, errors, submitError, disabled, onChange }: InteractionFormProps) {
  const count = summaryCharCount(values.summary);

  return (
    <div className="interaction-form" data-testid="interaction-form">
      {submitError ? (
        <div data-testid="submit-error" className="interaction-form__error">
          <Alert
            theme="error"
            title="提交失败"
            message={`${submitError} 已填写内容已保留，修复后可直接重试。`}
          />
        </div>
      ) : null}

      <div className="field">
        <span className="field__label">
          互动方式
          <span className="field__required">*</span>
        </span>
        <RadioGroup
          value={values.channel}
          disabled={disabled}
          data-testid="channel-group"
          onChange={(value) => onChange({ channel: String(value) })}
        >
          {INTERACTION_CHANNELS.map((channel) => (
            <Radio key={channel} value={channel} data-testid={`channel-${channel}`}>
              {channel}
            </Radio>
          ))}
        </RadioGroup>
        {errors.channel ? <p className="field__error">{errors.channel}</p> : null}
      </div>

      <div className="field">
        <span className="field__label">
          时间
          <span className="field__required">*</span>
        </span>
        <DatePicker
          clearable
          enableTimePicker
          format="YYYY-MM-DD HH:mm"
          value={values.occurredAt}
          disabled={disabled}
          data-testid="occurred-at"
          onChange={(value) => onChange({ occurredAt: String(value ?? '') })}
        />
        {errors.occurredAt ? <p className="field__error">{errors.occurredAt}</p> : null}
        <p className="field__hint">默认取当前时间，可改成实际沟通发生的时间。</p>
      </div>

      <div className="field">
        <span className="field__label">参与人</span>
        <Input
          name="participants"
          value={values.participants}
          disabled={disabled}
          placeholder="客户方与内部陪同人员，用顿号分隔"
          data-testid="participants-input"
          onChange={(value) => onChange({ participants: String(value) })}
        />
      </div>

      <div className="field">
        <span className="field__label">
          摘要
          <span className="field__required">*</span>
          <span className="field__counter" data-testid="summary-counter">
            {count} / 至少 {SUMMARY_MIN_CHARS} 字
          </span>
        </span>
        <Textarea
          name="summary"
          value={values.summary}
          disabled={disabled}
          autosize={{ minRows: 3, maxRows: 6 }}
          maxlength={200}
          placeholder="记录本次沟通的关键结论、客户诉求与下一步动作"
          data-testid="summary-input"
          status={errors.summary ? 'error' : undefined}
          onChange={(value) => onChange({ summary: String(value) })}
        />
        {errors.summary ? (
          <p className="field__error" data-testid="summary-error">
            {errors.summary}
          </p>
        ) : (
          <p className="field__hint" data-testid="summary-hint">
            摘要必填，且不少于 {SUMMARY_MIN_CHARS} 字；过短的记录在时间线上无法回溯。
          </p>
        )}
      </div>

      <div className="field">
        <span className="field__label">下次跟进日期</span>
        <DatePicker
          clearable
          format="YYYY-MM-DD"
          value={values.nextFollowUp}
          disabled={disabled}
          data-testid="next-follow-up"
          onChange={(value) => onChange({ nextFollowUp: String(value ?? '') })}
        />
        <p className="field__hint">留空表示暂不安排回访；填写后会出现在「我的待办」。</p>
      </div>
    </div>
  );
}
