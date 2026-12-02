import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

if (typeof performance !== 'undefined' && typeof performance.getEntriesByType !== 'function') {
  Object.defineProperty(performance, 'getEntriesByType', {
    configurable: true,
    value: () => [],
  });
}

afterEach(() => {
  cleanup();
});
