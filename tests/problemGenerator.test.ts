import { describe, expect, it } from 'vitest';
import { generateAdditionProblem, formatMathNumber } from '../src/engine/problemGenerator';
import type { GradeLevel } from '../src/types/curriculum';

describe('generateAdditionProblem (Grades 1-5)', () => {
  const grades: GradeLevel[] = [1, 2, 3, 4, 5];

  for (const grade of grades) {
    it(`generates 200 valid, distinct-choice problems for Grade ${grade}`, () => {
      for (let seed = 1; seed <= 200; seed++) {
        const problem = generateAdditionProblem(grade, seed * 7919 + grade);
        const decimals = problem.visualSpec.decimals ?? 0;

        expect(problem.operation).toBe('addition');
        expect(problem.grade).toBe(grade);
        expect(problem.choices).toHaveLength(4);

        const formattedChoices = problem.choices.map((c) => formatMathNumber(c, decimals));
        const unique = new Set(formattedChoices);
        expect(unique.size).toBe(4);

        const expectedFormatted = formatMathNumber(problem.correctAnswer, decimals);
        expect(unique.has(expectedFormatted)).toBe(true);

        // Verify operand sum matches correctAnswer
        const [a, b] = problem.visualSpec.operands;
        expect(formatMathNumber(a + b, decimals)).toBe(expectedFormatted);

        // Verify splitHint sums back to b
        if (problem.visualSpec.splitHint) {
          const [s1, s2] = problem.visualSpec.splitHint;
          expect(formatMathNumber(s1 + s2, decimals)).toBe(formatMathNumber(b, decimals));
        }
      }
    });
  }
});
