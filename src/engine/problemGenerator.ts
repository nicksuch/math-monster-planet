import type { GradeLevel, MathProblem } from '../types/curriculum';
import { SeededRng } from './rng';

function roundTo(val: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(val * factor) / factor;
}

export function formatMathNumber(val: number, decimals = 0): string {
  if (decimals <= 0) return String(Math.round(val));
  return roundTo(val, decimals).toFixed(decimals);
}

function buildDistinctChoices(
  correct: number,
  candidates: Array<{ value: number; tag: string }>,
  rng: SeededRng,
  decimals = 0,
): { choices: number[]; distractorTags: Record<string, string> } {
  const seen = new Set<string>([formatMathNumber(correct, decimals)]);
  const chosen: Array<{ value: number; tag?: string }> = [{ value: roundTo(correct, decimals) }];
  const distractorTags: Record<string, string> = {};

  for (const cand of candidates) {
    const val = roundTo(cand.value, decimals);
    if (val <= 0) continue;
    const key = formatMathNumber(val, decimals);
    if (!seen.has(key)) {
      seen.add(key);
      chosen.push({ value: val, tag: cand.tag });
      distractorTags[key] = cand.tag;
    }
    if (chosen.length === 4) break;
  }

  // Fallback offsets if any candidate collided
  const step = decimals > 0 ? Math.pow(10, -decimals) : 1;
  let offset = 1;
  while (chosen.length < 4) {
    for (const sign of [1, -1]) {
      const val = roundTo(correct + sign * offset * step, decimals);
      const key = formatMathNumber(val, decimals);
      if (val > 0 && !seen.has(key)) {
        seen.add(key);
        chosen.push({ value: val, tag: 'counting_slip' });
        distractorTags[key] = 'counting_slip';
        if (chosen.length === 4) break;
      }
    }
    offset++;
  }

  return {
    choices: rng.shuffle(chosen.map((c) => c.value)),
    distractorTags,
  };
}

/**
 * Generates a Singapore Math Addition problem scaled to Grades 1-5 for Planet Addara.
 */
export function generateAdditionProblem(grade: GradeLevel, seed: number): MathProblem {
  const rng = new SeededRng(seed);

  if (grade === 1) {
    // Grade 1: Make-a-Ten within 20 (e.g., 8 + 5 -> 8 + 2 + 3 = 13)
    const a = rng.int(6, 9);
    const toTen = 10 - a;
    const remainder = rng.int(1, Math.min(9 - toTen, 6));
    const b = toTen + remainder;
    const answer = a + b;

    const { choices, distractorTags } = buildDistinctChoices(
      answer,
      [
        { value: answer - 1, tag: 'counting_off_by_one' },
        { value: answer + 1, tag: 'counting_off_by_one' },
        { value: 10 + b, tag: 'make_ten_remainder_error' },
        { value: answer - 10 > 0 ? answer - 10 : answer + 2, tag: 'forgot_ten_group' },
      ],
      rng,
    );

    return {
      id: `add-g1-${seed}`,
      operation: 'addition',
      grade,
      skillId: 'add_make_a_ten',
      strategyName: 'Make-a-Ten',
      prompt: `${a} + ${b} = ?`,
      correctAnswer: answer,
      choices,
      distractorTags,
      decompositionHint: `Split ${b} into ${toTen} and ${remainder}. First make 10 (${a} + ${toTen} = 10), then add ${remainder}!`,
      concretePrompt: `Fill the first 10-frame to make 10, then count the extra energy cores.`,
      visualSpec: {
        model: 'ten_frame',
        operands: [a, b],
        splitHint: [toTen, remainder],
        decimals: 0,
      },
    };
  }

  if (grade === 2) {
    // Grade 2: 2-digit mental addition via Make-a-Friendly-Ten / Compensation (e.g. 48 + 27 -> 50 + 25)
    const tensA = rng.int(2, 6) * 10;
    const onesA = rng.pick([7, 8, 9]);
    const a = tensA + onesA;
    const toNextTen = 10 - onesA;
    const tensB = rng.int(1, 3) * 10;
    const onesB = rng.int(toNextTen + 1, 8);
    const b = tensB + onesB;
    const answer = a + b;
    const friendlyA = a + toNextTen;
    const leftoverB = b - toNextTen;

    const { choices, distractorTags } = buildDistinctChoices(
      answer,
      [
        { value: answer - 10, tag: 'forgot_regroup_ten' },
        { value: answer + 10, tag: 'extra_ten_regroup' },
        { value: answer - 1, tag: 'ones_place_slip' },
        { value: answer + 2, tag: 'compensation_slip' },
      ],
      rng,
    );

    return {
      id: `add-g2-${seed}`,
      operation: 'addition',
      grade,
      skillId: 'add_2digit_compensation',
      strategyName: 'Friendly-Ten Compensation',
      prompt: `${a} + ${b} = ?`,
      correctAnswer: answer,
      choices,
      distractorTags,
      decompositionHint: `Move ${toNextTen} from ${b} to ${a} to make ${friendlyA}. Then add ${friendlyA} + ${leftoverB}!`,
      concretePrompt: `Group 10 ones discs into a new 10-disc, then count total tens and ones.`,
      visualSpec: {
        model: 'number_bond',
        operands: [a, b],
        splitHint: [toNextTen, leftoverB],
        decimals: 0,
      },
    };
  }

  if (grade === 3) {
    // Grade 3: 3-digit friendly-number addition (e.g. 295 + 148 -> 300 + 143)
    const hundredsA = rng.int(1, 5) * 100;
    const nearHundred = rng.pick([92, 95, 96, 97, 98, 99]);
    const a = hundredsA + nearHundred;
    const toNextHundred = 100 - nearHundred;
    const b = rng.int(1, 3) * 100 + rng.int(toNextHundred + 12, 85);
    const answer = a + b;
    const friendlyA = a + toNextHundred;
    const leftoverB = b - toNextHundred;

    const { choices, distractorTags } = buildDistinctChoices(
      answer,
      [
        { value: answer - 100, tag: 'forgot_regroup_hundred' },
        { value: answer - 10, tag: 'forgot_regroup_ten' },
        { value: answer + 10, tag: 'extra_ten_regroup' },
        { value: friendlyA + b, tag: 'forgot_subtract_borrowed' },
      ],
      rng,
    );

    return {
      id: `add-g3-${seed}`,
      operation: 'addition',
      grade,
      skillId: 'add_3digit_friendly_hundred',
      strategyName: 'Friendly-Hundred Jump',
      prompt: `${a} + ${b} = ?`,
      correctAnswer: answer,
      choices,
      distractorTags,
      decompositionHint: `Give ${toNextHundred} from ${b} to ${a} to reach ${friendlyA}. Then compute ${friendlyA} + ${leftoverB}!`,
      concretePrompt: `Combine hundreds, tens, and ones discs, trading 10 tens for 1 hundred.`,
      visualSpec: {
        model: 'place_value',
        operands: [a, b],
        splitHint: [toNextHundred, leftoverB],
        decimals: 0,
      },
    };
  }

  if (grade === 4) {
    // Grade 4: Decimal tenths addition with Make-a-Whole (e.g. 3.8 + 2.5 -> 4.0 + 2.3 = 6.3)
    const wholesA = rng.int(2, 8);
    const tenthsA = rng.pick([7, 8, 9]);
    const a = roundTo(wholesA + tenthsA / 10, 1);
    const toWhole = roundTo((10 - tenthsA) / 10, 1);
    const wholesB = rng.int(1, 6);
    const tenthsB = rng.int(10 - tenthsA + 1, 9);
    const b = roundTo(wholesB + tenthsB / 10, 1);
    const answer = roundTo(a + b, 1);
    const friendlyA = roundTo(a + toWhole, 1);
    const leftoverB = roundTo(b - toWhole, 1);

    const { choices, distractorTags } = buildDistinctChoices(
      answer,
      [
        { value: answer - 1, tag: 'forgot_regroup_whole' },
        { value: answer + 1, tag: 'extra_whole_regroup' },
        { value: answer - 0.1, tag: 'tenths_slip' },
        { value: answer + 0.2, tag: 'decimal_compensation_slip' },
      ],
      rng,
      1,
    );

    return {
      id: `add-g4-${seed}`,
      operation: 'addition',
      grade,
      skillId: 'add_decimal_make_whole',
      strategyName: 'Make-a-Whole Decimals',
      prompt: `${formatMathNumber(a, 1)} + ${formatMathNumber(b, 1)} = ?`,
      correctAnswer: answer,
      choices,
      distractorTags,
      decompositionHint: `Move ${formatMathNumber(toWhole, 1)} from ${formatMathNumber(b, 1)} to ${formatMathNumber(a, 1)} to make ${formatMathNumber(friendlyA, 1)}, then add ${formatMathNumber(leftoverB, 1)}!`,
      concretePrompt: `Trade 10 tenths for 1 whole unit, then add wholes and remaining tenths.`,
      visualSpec: {
        model: 'number_bond',
        operands: [a, b],
        splitHint: [toWhole, leftoverB],
        decimals: 1,
      },
    };
  }

  // Grade 5: Multi-digit decimal tenths/hundredths mental compensation (e.g. 14.8 + 8.7 -> 15.0 + 8.5 = 23.5)
  const wholesA = rng.int(11, 28);
  const tenthsA = rng.pick([6, 7, 8, 9]);
  const a = roundTo(wholesA + tenthsA / 10, 1);
  const toWhole = roundTo((10 - tenthsA) / 10, 1);
  const wholesB = rng.int(5, 19);
  const tenthsB = rng.int(10 - tenthsA + 1, 9);
  const b = roundTo(wholesB + tenthsB / 10, 1);
  const answer = roundTo(a + b, 1);
  const friendlyA = roundTo(a + toWhole, 1);
  const leftoverB = roundTo(b - toWhole, 1);

  const { choices, distractorTags } = buildDistinctChoices(
    answer,
    [
      { value: answer - 1, tag: 'forgot_regroup_whole' },
      { value: answer - 10, tag: 'forgot_regroup_ten' },
      { value: answer + 0.1, tag: 'tenths_slip' },
      { value: answer + 1, tag: 'extra_whole_regroup' },
    ],
    rng,
    1,
  );

  return {
    id: `add-g5-${seed}`,
    operation: 'addition',
    grade,
    skillId: 'add_multi_decimal_compensation',
    strategyName: 'Decimal Compensation',
    prompt: `${formatMathNumber(a, 1)} + ${formatMathNumber(b, 1)} = ?`,
    correctAnswer: answer,
    choices,
    distractorTags,
    decompositionHint: `Shift ${formatMathNumber(toWhole, 1)} from ${formatMathNumber(b, 1)} onto ${formatMathNumber(a, 1)} to make ${formatMathNumber(friendlyA, 1)}, then add ${formatMathNumber(leftoverB, 1)}!`,
    concretePrompt: `Build a whole from the tenths first, then combine the tens and ones.`,
    visualSpec: {
      model: 'number_bond',
      operands: [a, b],
      splitHint: [toWhole, leftoverB],
      decimals: 1,
    },
  };
}
