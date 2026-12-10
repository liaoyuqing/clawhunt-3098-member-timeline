import { describe, expect, it } from 'vitest';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { fillSummary, openDrawer, renderAt, waitForList } from '../test/helpers';

describe('AC2 摘要不少于 10 字的校验', () => {
  it('9 字提示校验错误，10 字通过校验并可提交', async () => {
    renderAt('/members/M-2001/timeline');
    await waitForList();
    await openDrawer();

    await fillSummary('一二三四五六七八九');
    fireEvent.click(screen.getByTestId('drawer-submit'));

    const error = await screen.findByTestId('summary-error');
    expect(error.textContent).toContain('摘要不少于 10 字');
    expect(error.textContent).toContain('当前 9 字');
    expect(screen.queryByTestId('submit-error')).toBeNull();

    await fillSummary('一二三四五六七八九十');
    expect(screen.getByTestId('summary-counter').textContent).toContain('10 / 至少 10 字');
    fireEvent.click(screen.getByTestId('drawer-submit'));

    await waitFor(() => {
      expect(screen.queryByTestId('interaction-form')).toBeNull();
    });
  });

  it('空白摘要先提示必填，再提示字数不足', async () => {
    renderAt('/members/M-2999/timeline?scenario=empty');
    await screen.findByTestId('empty-state');
    fireEvent.click(screen.getByTestId('empty-record'));
    await screen.findByTestId('interaction-form');

    fireEvent.click(screen.getByTestId('drawer-submit'));
    const required = await screen.findByTestId('summary-error');
    expect(required.textContent).toContain('摘要为必填项');

    await fillSummary('太短');
    fireEvent.click(screen.getByTestId('drawer-submit'));
    const tooShort = await screen.findByTestId('summary-error');
    expect(tooShort.textContent).toContain('当前 2 字');
  });
});
