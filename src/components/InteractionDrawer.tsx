import { Button, Drawer } from 'tdesign-react';
import type { InteractionErrors } from '../lib/validation';
import type { InteractionDraft } from '../lib/types';
import { InteractionForm } from './InteractionForm';

interface InteractionDrawerProps {
  visible: boolean;
  values: InteractionDraft;
  errors: InteractionErrors;
  submitError: string | null;
  submitting: boolean;
  onChange: (patch: Partial<InteractionDraft>) => void;
  onClose: () => void;
  onSubmit: () => void;
}

export function InteractionDrawer({
  visible,
  values,
  errors,
  submitError,
  submitting,
  onChange,
  onClose,
  onSubmit,
}: InteractionDrawerProps) {
  return (
    <Drawer
      visible={visible}
      header="记录互动"
      size="560px"
      destroyOnClose
      closeBtn
      confirmBtn={null}
      cancelBtn={null}
      data-testid="interaction-drawer"
      onClose={onClose}
      footer={
        <div className="drawer-footer">
          <p className="drawer-footer__hint">带 * 的字段为必填项，摘要不少于 10 字。</p>
          <div className="drawer-footer__actions">
            <Button variant="outline" data-testid="drawer-cancel" disabled={submitting} onClick={onClose}>
              取消
            </Button>
            <Button theme="primary" loading={submitting} data-testid="drawer-submit" onClick={onSubmit}>
              提交
            </Button>
          </div>
        </div>
      }
    >
      <InteractionForm
        values={values}
        errors={errors}
        submitError={submitError}
        disabled={submitting}
        onChange={onChange}
      />
    </Drawer>
  );
}
