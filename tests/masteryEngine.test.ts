import { describe, expect, it } from 'vitest';
import { applyMasteryAttempt, createInitialMastery } from '../src/engine/masteryEngine';

describe('masteryEngine', () => {
  it('increases mastery score more for abstract solves than concrete solves', () => {
    const base = createInitialMastery('multiplication', 3, 'mul_distributive_6_9');
    const afterAbstract = applyMasteryAttempt(base, { correct: true, tierUsed: 'abstract' });
    const afterConcrete = applyMasteryAttempt(base, { correct: true, tierUsed: 'concrete' });

    expect(afterAbstract.score).toBeGreaterThan(afterConcrete.score);
    expect(afterAbstract.streak).toBe(1);
    expect(afterAbstract.dominantTier).toBe('abstract');
  });

  it('resets streak, logs misconception tags, and steps down dominantTier on misses', () => {
    let rec = createInitialMastery('subtraction', 2, 'sub_2digit_compensation');
    rec = applyMasteryAttempt(rec, { correct: true, tierUsed: 'abstract' });
    expect(rec.streak).toBe(1);

    rec = applyMasteryAttempt(rec, {
      correct: false,
      tierUsed: 'abstract',
      misconceptionTag: 'compensation_direction_error',
    });

    expect(rec.streak).toBe(0);
    expect(rec.misconceptions['compensation_direction_error']).toBe(1);
    expect(rec.dominantTier).toBe('concrete');
  });
});
