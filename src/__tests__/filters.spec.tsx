import { describe, expect, it } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { clickChoice, itemCount, renderAt, waitForList } from '../test/helpers';
import { inRange } from '../lib/format';
import { EVENTS } from '../lib/mockData';

const memberEvents = EVENTS.filter((event) => event.memberId === 'M-2001');

describe('类型多选筛选与时间范围筛选', () => {
  it('只勾选互动记录时列表只剩互动事件', async () => {
    renderAt('/members/M-2001/timeline');
    await waitForList();
    clickChoice('filter-cat-interaction');

    await waitFor(() => {
      const categories = screen.queryAllByTestId('timeline-item').map((item) => item.getAttribute('data-category'));
      expect(categories.length).toBeGreaterThan(0);
      expect(categories.every((category) => category === 'interaction')).toBe(true);
    });
    const expected = memberEvents.filter((event) => event.category === 'interaction').length;
    expect(screen.getByTestId('timeline-count').textContent).toContain(`共 ${expected} 条事件`);
  });

  it('勾选两类时取并集', async () => {
    renderAt('/members/M-2001/timeline');
    await waitForList();
    clickChoice('filter-cat-interaction');
    clickChoice('filter-cat-contract');
    const expected = memberEvents.filter((event) => event.category === 'interaction' || event.category === 'contract').length;
    await waitFor(() => expect(screen.getByTestId('timeline-count').textContent).toContain(`共 ${expected} 条事件`));
    const categories = screen.queryAllByTestId('timeline-item').map((item) => item.getAttribute('data-category'));
    expect(categories.every((category) => category === 'interaction' || category === 'contract')).toBe(true);
  });

  it('近 30 天范围只保留 30 天内的事件', async () => {
    renderAt('/members/M-2001/timeline');
    await waitForList();
    clickChoice('range-d30');
    const expected = memberEvents.filter((event) => inRange(event.occurredAt, 'd30')).length;
    await waitFor(() => expect(screen.getByTestId('timeline-count').textContent).toContain(`共 ${expected} 条事件`));
    const total = itemCount();
    expect(total).toBe(Math.min(expected, 8));
  });

  it('重置筛选恢复全部事件', async () => {
    renderAt('/members/M-2001/timeline');
    await waitForList();
    clickChoice('filter-cat-service');
    clickChoice('range-d90');
    await waitFor(() => expect(screen.getByTestId('timeline-count').textContent).not.toContain(`共 ${memberEvents.length} 条事件`));
    clickChoice('filter-reset');
    await waitFor(() => expect(screen.getByTestId('timeline-count').textContent).toContain(`共 ${memberEvents.length} 条事件`));
  });
});
