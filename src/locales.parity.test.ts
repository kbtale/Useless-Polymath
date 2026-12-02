import { describe, expect, it } from 'vitest';

const enModules = import.meta.glob<Record<string, unknown>>('../public/locales/en/*.json', {
  eager: true,
  import: 'default',
});
const esModules = import.meta.glob<Record<string, unknown>>('../public/locales/es/*.json', {
  eager: true,
  import: 'default',
});
const itModules = import.meta.glob<Record<string, unknown>>('../public/locales/it/*.json', {
  eager: true,
  import: 'default',
});

function getKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  let keys: string[] = [];
  for (const key of Object.keys(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
      keys = keys.concat(getKeys(obj[key] as Record<string, unknown>, fullKey));
    } else {
      keys.push(fullKey);
    }
  }
  return keys.sort();
}

function collectStrings(obj: Record<string, unknown>): string[] {
  const result: string[] = [];
  for (const val of Object.values(obj)) {
    if (typeof val === 'string') {
      result.push(val);
    } else if (typeof val === 'object' && val !== null && !Array.isArray(val)) {
      result.push(...collectStrings(val as Record<string, unknown>));
    }
  }
  return result;
}

describe('Localization Key, Content, and Style Parity', () => {
  for (const enPath of Object.keys(enModules)) {
    const filename = enPath.split('/').pop() ?? '';
    const namespace = filename.replace('.json', '');

    it(`matches keys, guide depth, and zero em dashes across en/es/it for: ${namespace}`, () => {
      const enContent = enModules[enPath] ?? {};
      const esPath = `../public/locales/es/${filename}`;
      const itPath = `../public/locales/it/${filename}`;

      const esContent = esModules[esPath] ?? {};
      const itContent = itModules[itPath] ?? {};

      const enKeys = getKeys(enContent);
      const esKeys = getKeys(esContent);
      const itKeys = getKeys(itContent);

      const missingInEs = enKeys.filter((k) => !esKeys.includes(k));
      const missingInIt = enKeys.filter((k) => !itKeys.includes(k));

      expect(missingInEs, `Missing in ES (${namespace}): ${missingInEs.join(', ')}`).toEqual([]);
      expect(missingInIt, `Missing in IT (${namespace}): ${missingInIt.join(', ')}`).toEqual([]);

      for (const [lang, content] of [
        ['en', enContent],
        ['es', esContent],
        ['it', itContent],
      ] as const) {
        const hasEmDash = collectStrings(content).some((str) => str.includes('\u2014'));
        expect(hasEmDash, `Found em dash in ${lang}/${filename}`).toBe(false);
      }

      if (
        typeof enContent.guide === 'string' &&
        typeof esContent.guide === 'string' &&
        typeof itContent.guide === 'string'
      ) {
        const maxLen = Math.max(
          enContent.guide.length,
          esContent.guide.length,
          itContent.guide.length,
        );
        expect(
          enContent.guide.length / maxLen,
          `EN guide too short in ${namespace}`,
        ).toBeGreaterThanOrEqual(0.6);
        expect(
          esContent.guide.length / maxLen,
          `ES guide too short in ${namespace}`,
        ).toBeGreaterThanOrEqual(0.6);
        expect(
          itContent.guide.length / maxLen,
          `IT guide too short in ${namespace}`,
        ).toBeGreaterThanOrEqual(0.6);
      }
    });
  }
});
