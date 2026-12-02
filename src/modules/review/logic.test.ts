import { describe, expect, it } from 'vitest';
import { generateReviewQuestion, rankWeakestModules, SUPPORTED_REVIEW_MODULES } from './logic';

describe('Smart Review & Blitz Logic', () => {
  it('prioritizes low-accuracy modules ahead of unpracticed and high-accuracy modules', () => {
    const ranked = rankWeakestModules({
      binary: { attempts: 10, correct: 3, currentStreak: 0, highScore: 2 },
      hexadecimal: {
        attempts: 10,
        correct: 10,
        currentStreak: 10,
        highScore: 10,
        lastPracticed: new Date().toISOString(),
      },
    });
    expect(ranked[0].moduleId).toBe('binary');
    expect(ranked[0].reason).toBe('low_accuracy');
    expect(ranked.some((r) => r.reason === 'unpracticed')).toBe(true);
  });

  it('generates verifiable questions with explanations across all supported modules and difficulties', () => {
    for (const modId of SUPPORTED_REVIEW_MODULES) {
      for (const diff of ['easy', 'normal', 'hard'] as const) {
        const q = generateReviewQuestion(modId, diff);
        expect(q.explanation.length).toBeGreaterThan(5);
        expect(q.check(q.expectedDisplay)).toBe(true);
      }
    }
  });
});
