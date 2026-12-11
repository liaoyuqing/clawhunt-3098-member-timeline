import { describe, expect, it } from 'vitest';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { clickChoice, fillSummary, itemCount, openDrawer, renderAt, summaryTextarea, waitForList } from '../test/helpers';

describe('AC3 四种状态', () => {
  it('状态一：无任何事件空态', async () => {
    renderAt('/members/M-2999/timeline?scenario=empty');
    const empty = await screen.findByTestId('empty-state');
    expect(empty.textContent).toContain('暂无任何时间线事件');
    expect(screen.queryByTestId('timeline-list')).toBeNull();
    expect(screen.getByTestId('timeline-count').textContent).toContain('共 0 条事件');
  });

  it('状态二：筛选无结果', async () => {
    renderAt('/members/M-2001/timeline');
    await waitForList();
    clickChoice('filter-cat-contract');
    clickChoice('range-d30');
    const empty = await screen.findByTestId('filter-empty');
    expect(empty.textContent).toContain('当前筛选条件下没有事件');
    expect(itemCount()).toBe(0);
    fireEvent.click(screen.getByTestId('filter-empty-clear'));
    await waitFor(() => expect(itemCount()).toBe(8));
  });

  it('状态三：加载失败可重试，重试只重取第 1 页（8 / 32 条）', async () => {
    renderAt('/members/M-2001/timeline?scenario=loadError');
    const error = await screen.findByTestId('load-error');
    expect(error.textContent).toContain('503');
    expect(screen.getByTestId('load-error-hint').textContent).toContain('每页 8 条');
    fireEvent.click(screen.getByTestId('load-error-retry'));
    await waitForList();
    await waitFor(() => expect(itemCount()).toBe(8));
    // 口径统一：32 条总数、每页 8 条，重试后回到首屏 8 条，余下 24 条走「加载更多」。
    expect(screen.getByTestId('load-more-count').textContent).toContain('已加载 8 / 32 条');
    expect(screen.getByTestId('load-more-count').textContent).toContain('每页 8 条');
    expect(screen.getByTestId('load-more-btn')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('load-more-btn'));
    await waitFor(() => expect(itemCount()).toBe(16));
    expect(screen.getByTestId('load-more-count').textContent).toContain('已加载 16 / 32 条');
    fireEvent.click(screen.getByTestId('load-more-btn'));
    await waitFor(() => expect(itemCount()).toBe(24));
    fireEvent.click(screen.getByTestId('load-more-btn'));
    await waitFor(() => expect(itemCount()).toBe(32));
    expect(screen.getByTestId('load-more-done')).toBeInTheDocument();
  });

  it('状态四：提交失败并保留已填内容', async () => {
    renderAt('/members/M-2001/timeline?scenario=submitError');
    await waitForList();
    await openDrawer();
    await fillSummary('客户确认下季度扩租意向，需要补充 120 平方米报价。');
    fireEvent.click(screen.getByTestId('drawer-submit'));
    const error = await screen.findByTestId('submit-error');
    expect(error.textContent).toContain('提交失败');
    expect(summaryTextarea().value).toBe('客户确认下季度扩租意向，需要补充 120 平方米报价。');
    expect(screen.getByTestId('interaction-form')).toBeInTheDocument();
  });

  it('四种状态画板同屏可查，且附 5 类事件样式示例', async () => {
    renderAt('/boards');
    for (const id of ['A', 'B', 'C', 'D']) {
      expect(screen.getByTestId(`frame-${id}`)).toBeInTheDocument();
    }
    expect(screen.getByTestId('frame-A').textContent).toContain('暂无任何时间线事件');
    expect(screen.getByTestId('frame-B').textContent).toContain('当前筛选条件下没有事件');
    expect(screen.getByTestId('frame-C').textContent).toContain('503');
    expect(screen.getByTestId('frame-D').textContent).toContain('提交失败');
    for (const category of ['interaction', 'activity', 'match', 'service', 'contract']) {
      expect(screen.getByTestId(`legend-${category}`)).toBeInTheDocument();
    }
  });
});
