import { describe, expect, it } from 'vitest';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { itemCount, renderAt, waitForList } from '../test/helpers';

describe('分页与滚动加载更多', () => {
  it('首屏 8 条，点「加载更多」两次数完全部 19 条', async () => {
    renderAt('/members/M-2001/timeline');
    await waitForList();
    expect(itemCount()).toBe(8);
    expect(screen.getByTestId('load-more-count').textContent).toContain('已加载 8 / 19 条');

    fireEvent.click(screen.getByTestId('load-more-btn'));
    await waitFor(() => expect(itemCount()).toBe(16));
    expect(screen.getByTestId('load-more-count').textContent).toContain('已加载 16 / 19 条');

    fireEvent.click(screen.getByTestId('load-more-btn'));
    await waitFor(() => expect(itemCount()).toBe(19));
    expect(screen.getByTestId('load-more-done')).toBeInTheDocument();
  });

  it('滚动到页面底部自动加载下一页', async () => {
    renderAt('/members/M-2001/timeline');
    await waitForList();
    expect(itemCount()).toBe(8);
    fireEvent.scroll(window);
    await waitFor(() => expect(itemCount()).toBe(16));
    fireEvent.scroll(window);
    await waitFor(() => expect(itemCount()).toBe(19));
  });
});
