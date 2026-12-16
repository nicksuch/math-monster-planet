import { describe, expect, it } from 'vitest';
import {
  formatMathNumber,
  generateCargoPackPuzzles,
  generateProblem,
  generateStarMapWordProblems,
} from '../src/engine/problemGenerator';
import type { GradeLevel, Operation, PlanetId } from '../src/types/curriculum';

describe('generateProblem (4 operations × Grades 1-5 = 2,400 seeded checks)', () => {
  const operations: Operation[] = ['addition', 'subtraction', 'multiplication', 'division'];
  const grades: GradeLevel[] = [1, 2, 3, 4, 5];

  for (const op of operations) {
    for (const grade of grades) {
      it(`generates 120 valid, distinct-choice ${op} problems for Grade ${grade}`, () => {
        for (let seed = 1; seed <= 120; seed++) {
          const problem = generateProblem(op, grade, seed * 7919 + grade * 31);
          const decimals = problem.visualSpec.decimals ?? 0;

          expect(problem.operation).toBe(op);
          expect(problem.grade).toBe(grade);
          expect(problem.choices).toHaveLength(4);

          const formattedChoices = problem.choices.map((c) => formatMathNumber(c, decimals));
          const unique = new Set(formattedChoices);
          expect(unique.size).toBe(4);

          const expectedFormatted = formatMathNumber(problem.correctAnswer, decimals);
          expect(unique.has(expectedFormatted)).toBe(true);
          expect(problem.correctAnswer).toBeGreaterThan(0);

          const [a, b] = problem.visualSpec.operands;
          if (op === 'addition') {
            expect(formatMathNumber(a + b, decimals)).toBe(expectedFormatted);
          } else if (op === 'subtraction') {
            expect(formatMathNumber(a - b, decimals)).toBe(expectedFormatted);
          } else if (op === 'multiplication') {
            expect(formatMathNumber(a * b, decimals)).toBe(expectedFormatted);
          } else {
            expect(formatMathNumber(a / b, decimals)).toBe(expectedFormatted);
          }
        }
      });
    }
  }
});

describe('Transition Stage Generators (Star Map & Cargo Bay Packer)', () => {
  const planets: PlanetId[] = ['addara', 'subterra', 'multiplix', 'dividia'];
  const grades: GradeLevel[] = [1, 2, 3, 4, 5];

  it('generates valid Star Map word problems across all planets and grades', () => {
    for (const planet of planets) {
      for (const grade of grades) {
        const problems = generateStarMapWordProblems(planet, grade, 1234 + grade);
        expect(problems).toHaveLength(2);
        for (const p of problems) {
          expect(p.choices).toHaveLength(4);
          expect(p.choices).toContain(p.correctAnswer);
        }
      }
    }
  });

  it('generates valid Cargo Bay Packer puzzles with exact integer crate multiples', () => {
    const ops: Operation[] = ['addition', 'subtraction', 'multiplication', 'division'];
    for (const op of ops) {
      for (const grade of grades) {
        const puzzles = generateCargoPackPuzzles(op, grade, 5678 + grade);
        expect(puzzles).toHaveLength(3);
        for (const puzzle of puzzles) {
          expect(puzzle.targetTotal).toBeGreaterThan(0);
          expect(puzzle.targetTotal % puzzle.unitValue).toBe(0);
        }
      }
    }
  });
});
