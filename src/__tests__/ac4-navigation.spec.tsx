import { describe, expect, it } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { renderAt, waitForList } from '../test/helpers';

describe('AC4 点击对接 / 活动事件跳转对应示意页', () => {
  it('展开对接事件后点「查看商机详情」落到对应商机', async () => {
    renderAt('/members/M-2001/timeline');
    await waitForList();
    fireEvent.click(screen.getByTestId('toggle-ev-m-1901'));
    fireEvent.click(await screen.findByTestId('open-link-ev-m-1901'));

    const stub = await screen.findByTestId('stub-page');
    expect(stub.getAttribute('data-stub')).toBe('opportunity');
    expect(screen.getByTestId('stub-code').textContent).toBe('OPP-3101');
    expect(screen.getByTestId('stub-title').textContent).toContain('云栖材料');
  });

  it('直接点对接事件卡片也跳到商机示意页', async () => {
    renderAt('/members/M-2001/timeline');
    await waitForList();
    // 拓元物流那条排在第 9 位，属于第 2 页；先点「加载更多」把它取出来，模拟真实浏览顺序。
    fireEvent.click(screen.getByTestId('load-more-btn'));
    fireEvent.click(await screen.findByLabelText('打开拓元物流 · 仓储托管对接详情'));
    const stub = await screen.findByTestId('stub-page');
    expect(stub.getAttribute('data-stub')).toBe('opportunity');
    expect(screen.getByTestId('stub-code').textContent).toBe('OPP-3102');
  });

  it('点击活动事件跳到活动示意页并可返回时间线', async () => {
    renderAt('/members/M-2001/timeline');
    await waitForList();
    fireEvent.click(screen.getByLabelText('打开产业对接沙龙（第 12 期）详情'));

    const stub = await screen.findByTestId('stub-page');
    expect(stub.getAttribute('data-stub')).toBe('activity');
    expect(screen.getByTestId('stub-code').textContent).toBe('ACT-4101');
    expect(screen.getByTestId('stub-title').textContent).toContain('产业对接沙龙');

    fireEvent.click(screen.getByTestId('stub-back'));
    await waitForList();
    expect(screen.getByTestId('timeline-count').textContent).toContain('32 条事件');
  });
});
