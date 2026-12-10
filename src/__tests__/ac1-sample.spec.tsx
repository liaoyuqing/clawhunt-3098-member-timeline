import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { loadAllPages, renderAt, waitForList } from '../test/helpers';
import { CATEGORY_META, CATEGORY_ORDER } from '../lib/mockData';

describe('AC1 时间线样例与 5 类事件图标', () => {
  it('至少 15 条事件，5 类每类至少 2 条，图标互不相同', async () => {
    renderAt('/members/M-2001/timeline');
    await waitForList();
    await loadAllPages();

    const items = screen.getAllByTestId('timeline-item');
    expect(items.length).toBeGreaterThanOrEqual(15);
    expect(screen.getByTestId('load-more-done')).toBeInTheDocument();

    const perCategory = new Map<string, number>();
    items.forEach((item) => {
      const category = item.getAttribute('data-category') ?? '';
      perCategory.set(category, (perCategory.get(category) ?? 0) + 1);
    });

    expect([...perCategory.keys()].sort()).toEqual([...CATEGORY_ORDER].sort());
    CATEGORY_ORDER.forEach((category) => {
      expect(perCategory.get(category) ?? 0).toBeGreaterThanOrEqual(2);
    });

    const iconKeys = new Set<string>();
    CATEGORY_ORDER.forEach((category) => {
      const icon = screen.getAllByTestId(`category-icon-${category}`)[0];
      expect(icon).toBeTruthy();
      expect(icon.getAttribute('data-icon')).toBe(CATEGORY_META[category].iconKey);
      iconKeys.add(icon.getAttribute('data-icon') ?? '');
    });
    expect(iconKeys.size).toBe(5);
  });

  it('按发生时间倒序排列，每条都有时间与操作人', async () => {
    renderAt('/members/M-2001/timeline');
    await waitForList();
    await loadAllPages();

    const items = screen.getAllByTestId('timeline-item');
    const stamps = items.map((item) => {
      const time = item.querySelector('[data-testid="item-time"]') as HTMLTimeElement;
      return Date.parse(time.getAttribute('datetime') ?? '');
    });
    const sorted = [...stamps].sort((a, b) => b - a);
    expect(stamps).toEqual(sorted);

    items.forEach((item) => {
      expect(item.querySelector('[data-testid="item-operator"]')?.textContent).toContain('操作人');
      expect(item.querySelector('[data-testid="item-time"]')?.textContent).toMatch(/\d{4}-\d{2}-\d{2} \d{2}:\d{2}/);
    });
  });
});
