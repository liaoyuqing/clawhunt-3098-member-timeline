import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { MessagePlugin } from 'tdesign-react';
import { afterEach, beforeEach } from 'vitest';
import { configureMock, resetMock } from '../lib/mockApi';

// jsdom 不带 matchMedia / ResizeObserver / IntersectionObserver，而 TDesign 组件会用到，这里给出最小桩。
if (!window.matchMedia) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    }),
  });
}

if (!window.ResizeObserver) {
  class ResizeObserverStub {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  Object.defineProperty(window, 'ResizeObserver', { writable: true, value: ResizeObserverStub });
}

beforeEach(() => {
  resetMock();
  configureMock({ latencyMs: 0 });
});

afterEach(async () => {
  // 提交成功的 Toast 带有 3s 自动关闭计时器；不先关掉，计时器会在 jsdom 拆环境后再渲染一次，
  // 抛 `ReferenceError: window is not defined`，让本来全绿的用例以 exit 1 收场。
  await MessagePlugin.closeAll();
  cleanup();
});