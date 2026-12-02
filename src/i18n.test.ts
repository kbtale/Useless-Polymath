import { afterEach, describe, expect, it, vi } from 'vitest';
import indexHtml from '../index.html?raw';
import { STORAGE_KEYS, storageService } from './services/storage';

describe('i18n and bootstrap persistence', () => {
  afterEach(() => {
    window.localStorage.clear();
    vi.resetModules();
  });

  it('reads polymath_language persisted via storageService on init', async () => {
    storageService.setLanguage('es');
    expect(window.localStorage.getItem(STORAGE_KEYS.LANGUAGE)).toBe('es');
    expect(window.localStorage.getItem(STORAGE_KEYS.LANGUAGE_LEGACY)).toBeNull();

    const { getInitialLanguage } = await import('./i18n');
    expect(getInitialLanguage()).toBe('es');
  });

  it('checks polymath_app_style in index.html bootstrap script and omits unused fonts', () => {
    expect(indexHtml).toContain('polymath_app_style');
    expect(indexHtml).not.toContain('Bebas+Neue');
    expect(indexHtml).not.toContain('Orbitron');
    expect(indexHtml).not.toContain('Roboto+Mono');
  });
});
