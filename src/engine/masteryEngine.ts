import type { CpaTier, GradeLevel, Operation } from '../types/curriculum';

export interface SkillMasteryRecord {
  key: string; // `${operation}:${grade}:${skillId}`
  operation: Operation;
  grade: GradeLevel;
  skillId: string;
  score: number; // 0..100
  attempts: number;
  correct: number;
  streak: number;
  dominantTier: CpaTier;
  misconceptions: Record<string, number>;
  updatedAt: number;
}

export function makeMasteryKey(operation: Operation, grade: GradeLevel, skillId: string): string {
  return `${operation}:${grade}:${skillId}`;
}

export function createInitialMastery(
  operation: Operation,
  grade: GradeLevel,
  skillId: string,
): SkillMasteryRecord {
  return {
    key: makeMasteryKey(operation, grade, skillId),
    operation,
    grade,
    skillId,
    score: 20,
    attempts: 0,
    correct: 0,
    streak: 0,
    dominantTier: 'abstract',
    misconceptions: {},
    updatedAt: Date.now(),
  };
}

export function applyMasteryAttempt(
  prev: SkillMasteryRecord,
  outcome: {
    correct: boolean;
    tierUsed: CpaTier;
    misconceptionTag?: string;
    now?: number;
  },
): SkillMasteryRecord {
  const now = outcome.now ?? Date.now();
  const next: SkillMasteryRecord = {
    ...prev,
    attempts: prev.attempts + 1,
    misconceptions: { ...prev.misconceptions },
    updatedAt: now,
  };

  if (outcome.correct) {
    next.correct += 1;
    next.streak += 1;
    const gain =
      outcome.tierUsed === 'abstract' ? 14 : outcome.tierUsed === 'pictorial' ? 9 : 6;
    next.score = Math.min(100, prev.score + gain);
    next.dominantTier = outcome.tierUsed;
  } else {
    next.streak = 0;
    next.score = Math.max(0, prev.score - 6);
    if (outcome.misconceptionTag) {
      next.misconceptions[outcome.misconceptionTag] =
        (next.misconceptions[outcome.misconceptionTag] ?? 0) + 1;
    }
    if (next.score < 35) {
      next.dominantTier = 'concrete';
    } else if (next.score < 65) {
      next.dominantTier = 'pictorial';
    }
  }

  return next;
}
