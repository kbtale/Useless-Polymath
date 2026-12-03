import { afterEach, describe, expect, it, vi } from 'vitest';
import indexHtml from '../index.html?raw';
import { STORAGE_KEYS, storageService } from './services/storage';

const mockNavigatorLanguages = (languages: string[], language: string) => {
  Object.defineProperty(window.navigator, 'languages', {
    configurable: true,
    value: languages,
  });
  Object.defineProperty(window.navigator, 'language', {
    configurable: true,
    value: language,
  });
};

describe('i18n and bootstrap persistence', () => {
  afterEach(() => {
    window.localStorage.clear();
    mockNavigatorLanguages(['en-US'], 'en-US');
    vi.resetModules();
  });

  it('reads polymath_language persisted via storageService on init over browser locale', async () => {
    mockNavigatorLanguages(['it-IT'], 'it-IT');
    storageService.setLanguage('es');
    expect(window.localStorage.getItem(STORAGE_KEYS.LANGUAGE)).toBe('es');
    expect(window.localStorage.getItem(STORAGE_KEYS.LANGUAGE_LEGACY)).toBeNull();

    const { getInitialLanguage } = await import('./i18n');
    expect(getInitialLanguage()).toBe('es');
  });

  it('maps any regional Spanish or Italian browser language to es or it', async () => {
    const { normalizeLanguage, detectBrowserLanguage, getInitialLanguage } = await import('./i18n');

    expect(normalizeLanguage('es-MX')).toBe('es');
    expect(normalizeLanguage('es-ES')).toBe('es');
    expect(normalizeLanguage('es-419')).toBe('es');
    expect(normalizeLanguage('ES_AR')).toBe('es');
    expect(normalizeLanguage('it-CH')).toBe('it');
    expect(normalizeLanguage('it-IT')).toBe('it');
    expect(normalizeLanguage('en-GB')).toBe('en');
    expect(normalizeLanguage('fr-FR')).toBeNull();

    mockNavigatorLanguages(['es-MX', 'en-US'], 'es-MX');
    expect(detectBrowserLanguage()).toBe('es');
    expect(getInitialLanguage()).toBe('es');

    mockNavigatorLanguages(['fr-FR', 'es-419', 'en-US'], 'fr-FR');
    expect(detectBrowserLanguage()).toBe('es');

    mockNavigatorLanguages(['it-CH'], 'it-CH');
    expect(detectBrowserLanguage()).toBe('it');

    mockNavigatorLanguages(['de-DE', 'ja-JP'], 'de-DE');
    expect(detectBrowserLanguage()).toBe('en');
  });

  it('checks polymath_app_style in index.html bootstrap script and omits unused fonts', () => {
    expect(indexHtml).toContain('polymath_app_style');
    expect(indexHtml).not.toContain('Bebas+Neue');
    expect(indexHtml).not.toContain('Orbitron');
    expect(indexHtml).not.toContain('Roboto+Mono');
  });
});
