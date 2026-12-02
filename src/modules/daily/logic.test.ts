import { describe, expect, it } from 'vitest';
import { formatShareGrid, generateDailyGauntlet, getChallengeNumber } from './logic';

describe('Daily Polymath Gauntlet Logic', () => {
  it('generates identical deterministic 5-question gauntlets for the same date', () => {
    const first = generateDailyGauntlet('2026-12-02');
    const second = generateDailyGauntlet('2026-12-02');
    const otherDay = generateDailyGauntlet('2026-12-03');

    expect(first).toHaveLength(5);
    expect(first.map((q) => q.prompt)).toEqual(second.map((q) => q.prompt));
    expect(first.map((q) => q.domain)).toEqual([
      'chronometry',
      'logic',
      'cryptography',
      'networks',
      'science',
    ]);
    expect(first.map((q) => q.prompt)).not.toEqual(otherDay.map((q) => q.prompt));
  });

  it('validates expected answers for every generated question', () => {
    const questions = generateDailyGauntlet('2026-12-02');
    for (const q of questions) {
      expect(q.check(q.expectedDisplay)).toBe(true);
      expect(q.check('___invalid___')).toBe(false);
    }
  });

  it('formats a Wordle-style shareable emoji grid without em dashes', () => {
    const text = formatShareGrid('2026-01-01', [true, false, true, true, true]);
    expect(getChallengeNumber('2026-01-01')).toBe(1);
    expect(text).toContain('Useless Polymath #1 - 4/5');
    expect(text).toContain('🟩🟥🟩🟩🟩');
    expect(text).not.toContain('\u2014');
  });
});
