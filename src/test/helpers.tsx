import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';

export function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

export async function waitForList() {
  await screen.findByTestId('timeline-list');
}

export function itemCount() {
  return screen.queryAllByTestId('timeline-item').length;
}

/** 点击类型筛选 / 时间范围：TDesign 把真实 input 包在 label 里，这里统一找 input 再点。 */
export function clickChoice(testId: string) {
  const host = screen.getByTestId(testId);
  const input =
    host.tagName === 'INPUT' ? host : (host.querySelector('input') as HTMLInputElement | null);
  fireEvent.click(input ?? host);
}

export function summaryTextarea(): HTMLTextAreaElement {
  const byName = document.querySelector('textarea[name="summary"]');
  if (byName) return byName as HTMLTextAreaElement;
  const host = screen.getByTestId('summary-input');
  const inner = host.querySelector('textarea');
  if (inner) return inner as HTMLTextAreaElement;
  throw new Error('未找到摘要输入框');
}

export async function fillSummary(value: string) {
  const textarea = summaryTextarea();
  fireEvent.change(textarea, { target: { value } });
  await waitFor(() => expect(summaryTextarea().value).toBe(value));
}

export async function openDrawer() {
  fireEvent.click(screen.getByTestId('record-interaction'));
  await screen.findByTestId('interaction-form');
}

/** 连续点击「加载更多」直到全部加载完。 */
export async function loadAllPages(maxRounds = 6) {
  for (let round = 0; round < maxRounds; round += 1) {
    const button = screen.queryByTestId('load-more-btn');
    if (!button) return;
    const before = itemCount();
    fireEvent.click(button);
    await waitFor(() => expect(itemCount()).toBeGreaterThan(before));
  }
}
