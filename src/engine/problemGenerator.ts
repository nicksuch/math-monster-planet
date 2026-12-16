import type {
  CargoPackPuzzle,
  GradeLevel,
  MathProblem,
  Operation,
  PlanetId,
  WordProblem,
} from '../types/curriculum';
import { PLANET_MAP } from '../curriculum/planets';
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
 * Unified Singapore Math problem generator across all 4 operations × Grades 1-5.
 */
export function generateProblem(operation: Operation, grade: GradeLevel, seed: number): MathProblem {
  switch (operation) {
    case 'addition':
      return generateAdditionProblem(grade, seed);
    case 'subtraction':
      return generateSubtractionProblem(grade, seed);
    case 'multiplication':
      return generateMultiplicationProblem(grade, seed);
    case 'division':
      return generateDivisionProblem(grade, seed);
  }
}

export function generateAdditionProblem(grade: GradeLevel, seed: number): MathProblem {
  const rng = new SeededRng(seed);

  if (grade === 1) {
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
      visualSpec: { model: 'ten_frame', operands: [a, b], splitHint: [toTen, remainder], decimals: 0, symbol: '+' },
    };
  }

  if (grade === 2) {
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
      visualSpec: { model: 'number_bond', operands: [a, b], splitHint: [toNextTen, leftoverB], decimals: 0, symbol: '+' },
    };
  }

  if (grade === 3) {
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
      visualSpec: { model: 'place_value', operands: [a, b], splitHint: [toNextHundred, leftoverB], decimals: 0, symbol: '+' },
    };
  }

  if (grade === 4) {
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
      visualSpec: { model: 'number_bond', operands: [a, b], splitHint: [toWhole, leftoverB], decimals: 1, symbol: '+' },
    };
  }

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
    visualSpec: { model: 'number_bond', operands: [a, b], splitHint: [toWhole, leftoverB], decimals: 1, symbol: '+' },
  };
}

export function generateSubtractionProblem(grade: GradeLevel, seed: number): MathProblem {
  const rng = new SeededRng(seed);

  if (grade === 1) {
    // Grade 1: Subtract within 20 by taking from 10 (e.g. 14 - 6 -> 10 - 6 = 4, 4 + 4 = 8)
    const ones = rng.int(1, 5);
    const a = 10 + ones;
    const b = rng.int(ones + 2, 9);
    const answer = a - b;
    const fromTen = 10 - b;

    const { choices, distractorTags } = buildDistinctChoices(
      answer,
      [
        { value: answer + 1, tag: 'counting_off_by_one' },
        { value: answer - 1, tag: 'counting_off_by_one' },
        { value: 10 - b, tag: 'forgot_remaining_ones' },
        { value: a + b, tag: 'added_instead_of_subtracted' },
      ],
      rng,
    );

    return {
      id: `sub-g1-${seed}`,
      operation: 'subtraction',
      grade,
      skillId: 'sub_from_ten',
      strategyName: 'Take from Ten',
      prompt: `${a} − ${b} = ?`,
      correctAnswer: answer,
      choices,
      distractorTags,
      decompositionHint: `Split ${a} into 10 and ${ones}. Take ${b} from 10 to get ${fromTen}, then add ${ones}!`,
      concretePrompt: `Remove ${b} from the full 10-bar, then combine what's left with ${ones}.`,
      visualSpec: { model: 'bar_model', operands: [a, b], splitHint: [10, ones], decimals: 0, symbol: '−' },
    };
  }

  if (grade === 2) {
    // Grade 2: 2-digit compensation (e.g. 62 - 29 -> 62 - 30 + 1 = 33)
    const tensB = rng.int(1, 4) * 10;
    const onesB = rng.pick([8, 9]);
    const b = tensB + onesB;
    const friendlyB = tensB + 10;
    const addBack = friendlyB - b;
    const a = rng.int(friendlyB + 12, 95);
    const answer = a - b;

    const { choices, distractorTags } = buildDistinctChoices(
      answer,
      [
        { value: a - friendlyB - addBack, tag: 'compensation_direction_error' },
        { value: answer + 10, tag: 'forgot_borrow_ten' },
        { value: answer - 10, tag: 'extra_borrow_ten' },
        { value: answer - 1, tag: 'ones_place_slip' },
      ],
      rng,
    );

    return {
      id: `sub-g2-${seed}`,
      operation: 'subtraction',
      grade,
      skillId: 'sub_2digit_compensation',
      strategyName: 'Friendly-Ten Compensation',
      prompt: `${a} − ${b} = ?`,
      correctAnswer: answer,
      choices,
      distractorTags,
      decompositionHint: `Subtract ${friendlyB} first (${a} − ${friendlyB} = ${a - friendlyB}), then add back ${addBack}!`,
      concretePrompt: `Compare the whole bar (${a}) with the removed part (${b}) to find the missing piece.`,
      visualSpec: { model: 'bar_model', operands: [a, b], splitHint: [friendlyB, addBack], decimals: 0, symbol: '−' },
    };
  }

  if (grade === 3) {
    // Grade 3: 3-digit subtraction via friendly hundred (e.g. 425 - 197 -> 425 - 200 + 3)
    const hundredsB = rng.int(1, 3) * 100;
    const nearHundred = rng.pick([95, 96, 97, 98, 99]);
    const b = hundredsB + nearHundred;
    const friendlyB = hundredsB + 100;
    const addBack = friendlyB - b;
    const a = rng.int(friendlyB + 35, 795);
    const answer = a - b;

    const { choices, distractorTags } = buildDistinctChoices(
      answer,
      [
        { value: a - friendlyB - addBack, tag: 'compensation_direction_error' },
        { value: answer + 100, tag: 'forgot_borrow_hundred' },
        { value: answer - 10, tag: 'tens_borrow_slip' },
        { value: answer + 10, tag: 'tens_borrow_slip' },
      ],
      rng,
    );

    return {
      id: `sub-g3-${seed}`,
      operation: 'subtraction',
      grade,
      skillId: 'sub_3digit_friendly_hundred',
      strategyName: 'Friendly-Hundred Subtraction',
      prompt: `${a} − ${b} = ?`,
      correctAnswer: answer,
      choices,
      distractorTags,
      decompositionHint: `Subtract ${friendlyB} from ${a} to get ${a - friendlyB}, then add back ${addBack}!`,
      concretePrompt: `Find the difference between the whole bar (${a}) and the removed part (${b}).`,
      visualSpec: { model: 'bar_model', operands: [a, b], splitHint: [friendlyB, addBack], decimals: 0, symbol: '−' },
    };
  }

  if (grade === 4) {
    // Grade 4: Decimal tenths subtraction (e.g. 7.4 - 2.8 -> 7.4 - 3.0 + 0.2 = 4.6)
    const wholesB = rng.int(1, 5);
    const tenthsB = rng.pick([8, 9]);
    const b = roundTo(wholesB + tenthsB / 10, 1);
    const friendlyB = wholesB + 1;
    const addBack = roundTo(friendlyB - b, 1);
    const a = roundTo(rng.int(friendlyB + 2, 12) + rng.int(1, 7) / 10, 1);
    const answer = roundTo(a - b, 1);

    const { choices, distractorTags } = buildDistinctChoices(
      answer,
      [
        { value: answer - addBack * 2, tag: 'compensation_direction_error' },
        { value: answer + 1, tag: 'forgot_borrow_whole' },
        { value: answer - 0.1, tag: 'tenths_slip' },
        { value: answer + 0.2, tag: 'tenths_slip' },
      ],
      rng,
      1,
    );

    return {
      id: `sub-g4-${seed}`,
      operation: 'subtraction',
      grade,
      skillId: 'sub_decimal_tenths',
      strategyName: 'Friendly-Whole Decimals',
      prompt: `${formatMathNumber(a, 1)} − ${formatMathNumber(b, 1)} = ?`,
      correctAnswer: answer,
      choices,
      distractorTags,
      decompositionHint: `Subtract ${friendlyB}.0 first (${formatMathNumber(a - friendlyB, 1)}), then add back ${formatMathNumber(addBack, 1)}!`,
      concretePrompt: `Use the comparison bar to see how much remains after taking away ${formatMathNumber(b, 1)}.`,
      visualSpec: { model: 'bar_model', operands: [a, b], splitHint: [friendlyB, addBack], decimals: 1, symbol: '−' },
    };
  }

  // Grade 5: Multi-digit decimal subtraction (e.g. 24.3 - 8.7 -> 24.3 - 9.0 + 0.3 = 15.6)
  const wholesB = rng.int(6, 14);
  const tenthsB = rng.pick([7, 8, 9]);
  const b = roundTo(wholesB + tenthsB / 10, 1);
  const friendlyB = wholesB + 1;
  const addBack = roundTo(friendlyB - b, 1);
  const a = roundTo(rng.int(friendlyB + 5, 34) + rng.int(1, 6) / 10, 1);
  const answer = roundTo(a - b, 1);

  const { choices, distractorTags } = buildDistinctChoices(
    answer,
    [
      { value: answer - addBack * 2, tag: 'compensation_direction_error' },
      { value: answer + 1, tag: 'forgot_borrow_whole' },
      { value: answer - 1, tag: 'extra_borrow_whole' },
      { value: answer + 0.1, tag: 'tenths_slip' },
    ],
    rng,
    1,
  );

  return {
    id: `sub-g5-${seed}`,
    operation: 'subtraction',
    grade,
    skillId: 'sub_multi_decimal_difference',
    strategyName: 'Decimal Compensation',
    prompt: `${formatMathNumber(a, 1)} − ${formatMathNumber(b, 1)} = ?`,
    correctAnswer: answer,
    choices,
    distractorTags,
    decompositionHint: `Take away ${friendlyB}.0 (${formatMathNumber(a - friendlyB, 1)}), then add back ${formatMathNumber(addBack, 1)}!`,
    concretePrompt: `Match the removed bar (${formatMathNumber(b, 1)}) against the total (${formatMathNumber(a, 1)}).`,
    visualSpec: { model: 'bar_model', operands: [a, b], splitHint: [friendlyB, addBack], decimals: 1, symbol: '−' },
  };
}

export function generateMultiplicationProblem(grade: GradeLevel, seed: number): MathProblem {
  const rng = new SeededRng(seed);

  if (grade === 1) {
    // Grade 1: Singapore Math 1B concrete equal groups (e.g. 3 groups of 4)
    const groups = rng.int(2, 5);
    const perGroup = rng.int(2, 5);
    const answer = groups * perGroup;

    const { choices, distractorTags } = buildDistinctChoices(
      answer,
      [
        { value: groups + perGroup, tag: 'added_instead_of_multiplied' },
        { value: answer - perGroup, tag: 'off_by_one_group' },
        { value: answer + perGroup, tag: 'off_by_one_group' },
        { value: answer + 1, tag: 'counting_slip' },
      ],
      rng,
    );

    return {
      id: `mul-g1-${seed}`,
      operation: 'multiplication',
      grade,
      skillId: 'mul_equal_groups',
      strategyName: 'Equal Groups',
      prompt: `${groups} × ${perGroup} = ?`,
      correctAnswer: answer,
      choices,
      distractorTags,
      decompositionHint: `Count ${groups} equal groups of ${perGroup}: skip-count by ${perGroup}!`,
      concretePrompt: `Count all the glowing cores in ${groups} equal rows of ${perGroup}.`,
      visualSpec: { model: 'array_area', operands: [groups, perGroup], decimals: 0, symbol: '×' },
    };
  }

  if (grade === 2) {
    // Grade 2: Core facts 2, 3, 4, 5, 10 with dot arrays
    const a = rng.pick([2, 3, 4, 5, 10]);
    const b = rng.int(3, 9);
    const answer = a * b;

    const { choices, distractorTags } = buildDistinctChoices(
      answer,
      [
        { value: a + b, tag: 'added_instead_of_multiplied' },
        { value: answer - b, tag: 'off_by_one_group' },
        { value: answer + b, tag: 'off_by_one_group' },
        { value: answer + a, tag: 'off_by_one_row' },
      ],
      rng,
    );

    return {
      id: `mul-g2-${seed}`,
      operation: 'multiplication',
      grade,
      skillId: 'mul_core_arrays',
      strategyName: 'Dot Array Skip-Count',
      prompt: `${a} × ${b} = ?`,
      correctAnswer: answer,
      choices,
      distractorTags,
      decompositionHint: `Picture ${a} rows of ${b} and skip-count by ${a} or ${b}!`,
      concretePrompt: `Count the dots in each row of the ${a} × ${b} array.`,
      visualSpec: { model: 'array_area', operands: [a, b], decimals: 0, symbol: '×' },
    };
  }

  if (grade === 3) {
    // Grade 3: Distributive 6-9 (e.g. 7 x 8 = (5 x 8) + (2 x 8))
    const a = rng.pick([6, 7, 8, 9]);
    const b = rng.int(6, 9);
    const splitA1 = 5;
    const splitA2 = a - 5;
    const answer = a * b;

    const { choices, distractorTags } = buildDistinctChoices(
      answer,
      [
        { value: answer - b, tag: 'off_by_one_group' },
        { value: answer + b, tag: 'off_by_one_group' },
        { value: splitA1 * b + splitA2, tag: 'distributive_forgot_second_mult' },
        { value: a + b, tag: 'added_instead_of_multiplied' },
      ],
      rng,
    );

    return {
      id: `mul-g3-${seed}`,
      operation: 'multiplication',
      grade,
      skillId: 'mul_distributive_6_9',
      strategyName: 'Distributive Split',
      prompt: `${a} × ${b} = ?`,
      correctAnswer: answer,
      choices,
      distractorTags,
      decompositionHint: `Split ${a} into 5 + ${splitA2}: (${splitA1} × ${b} = ${splitA1 * b}) + (${splitA2} × ${b} = ${splitA2 * b})!`,
      concretePrompt: `Add the two colored rectangles in the split area model.`,
      visualSpec: { model: 'array_area', operands: [a, b], splitHint: [splitA1, splitA2], decimals: 0, symbol: '×' },
    };
  }

  if (grade === 4) {
    // Grade 4: 2-digit x 1-digit area model (e.g. 24 x 6 -> (20 x 6) + (4 x 6))
    const tens = rng.int(2, 5) * 10;
    const ones = rng.int(3, 8);
    const a = tens + ones;
    const b = rng.int(3, 8);
    const answer = a * b;

    const { choices, distractorTags } = buildDistinctChoices(
      answer,
      [
        { value: tens * b + ones, tag: 'area_model_forgot_ones_mult' },
        { value: answer - 10, tag: 'regroup_tens_error' },
        { value: answer + b, tag: 'off_by_one_group' },
        { value: (tens / 10) * b + ones * b, tag: 'place_value_zero_dropped' },
      ],
      rng,
    );

    return {
      id: `mul-g4-${seed}`,
      operation: 'multiplication',
      grade,
      skillId: 'mul_2digit_area_model',
      strategyName: 'Place-Value Area Model',
      prompt: `${a} × ${b} = ?`,
      correctAnswer: answer,
      choices,
      distractorTags,
      decompositionHint: `Split ${a} into ${tens} + ${ones}: (${tens} × ${b} = ${tens * b}) + (${ones} × ${b} = ${ones * b})!`,
      concretePrompt: `Compute each section of the area box and add the partial products.`,
      visualSpec: { model: 'array_area', operands: [a, b], splitHint: [tens, ones], decimals: 0, symbol: '×' },
    };
  }

  // Grade 5: Friendly 2-digit x 2-digit or decimal tenths scaling (e.g. 32 x 15 or 2.4 x 5)
  const tens = rng.int(2, 4) * 10;
  const ones = rng.int(2, 7);
  const a = tens + ones;
  const b = rng.pick([12, 15, 20, 25]);
  const answer = a * b;

  const { choices, distractorTags } = buildDistinctChoices(
    answer,
    [
      { value: tens * b + ones, tag: 'area_model_forgot_ones_mult' },
      { value: answer - b, tag: 'off_by_one_group' },
      { value: answer + 100, tag: 'place_value_slip' },
      { value: answer - 10, tag: 'regroup_tens_error' },
    ],
    rng,
  );

  return {
    id: `mul-g5-${seed}`,
    operation: 'multiplication',
    grade,
    skillId: 'mul_multi_digit_area',
    strategyName: 'Partial Products Area Model',
    prompt: `${a} × ${b} = ?`,
    correctAnswer: answer,
    choices,
    distractorTags,
    decompositionHint: `Split ${a} into ${tens} + ${ones}: (${tens} × ${b} = ${tens * b}) + (${ones} × ${b} = ${ones * b})!`,
    concretePrompt: `Add the tens product (${tens * b}) and the ones product (${ones * b}).`,
    visualSpec: { model: 'array_area', operands: [a, b], splitHint: [tens, ones], decimals: 0, symbol: '×' },
  };
}

export function generateDivisionProblem(grade: GradeLevel, seed: number): MathProblem {
  const rng = new SeededRng(seed);

  if (grade === 1) {
    // Grade 1: Concrete fair sharing (e.g. 12 ÷ 3 = 4)
    const divisor = rng.pick([2, 3, 4]);
    const quotient = rng.int(2, 5);
    const dividend = divisor * quotient;

    const { choices, distractorTags } = buildDistinctChoices(
      quotient,
      [
        { value: quotient + 1, tag: 'counting_off_by_one' },
        { value: Math.max(1, quotient - 1), tag: 'counting_off_by_one' },
        { value: dividend - divisor, tag: 'subtracted_instead_of_divided' },
        { value: divisor, tag: 'picked_divisor' },
      ],
      rng,
    );

    return {
      id: `div-g1-${seed}`,
      operation: 'division',
      grade,
      skillId: 'div_fair_sharing',
      strategyName: 'Fair Sharing',
      prompt: `${dividend} ÷ ${divisor} = ?`,
      correctAnswer: quotient,
      choices,
      distractorTags,
      decompositionHint: `Share ${dividend} energy cores equally into ${divisor} pods. How many in each pod?`,
      concretePrompt: `Look at the ${divisor} equal bars that make up ${dividend}.`,
      visualSpec: { model: 'equal_groups', operands: [dividend, divisor], decimals: 0, symbol: '÷' },
    };
  }

  if (grade === 2) {
    // Grade 2: Inverse facts ÷ 2, 5, 10
    const divisor = rng.pick([2, 5, 10]);
    const quotient = rng.int(3, 9);
    const dividend = divisor * quotient;

    const { choices, distractorTags } = buildDistinctChoices(
      quotient,
      [
        { value: quotient + 1, tag: 'inverse_fact_off_by_one' },
        { value: quotient - 1, tag: 'inverse_fact_off_by_one' },
        { value: dividend - divisor, tag: 'subtracted_instead_of_divided' },
        { value: quotient + 2, tag: 'skip_count_slip' },
      ],
      rng,
    );

    return {
      id: `div-g2-${seed}`,
      operation: 'division',
      grade,
      skillId: 'div_inverse_2_5_10',
      strategyName: 'Think Multiplication',
      prompt: `${dividend} ÷ ${divisor} = ?`,
      correctAnswer: quotient,
      choices,
      distractorTags,
      decompositionHint: `Think: ${divisor} × ? = ${dividend}. Skip-count by ${divisor} to reach ${dividend}!`,
      concretePrompt: `Divide the total bar (${dividend}) into ${divisor} equal segments.`,
      visualSpec: { model: 'equal_groups', operands: [dividend, divisor], decimals: 0, symbol: '÷' },
    };
  }

  if (grade === 3) {
    // Grade 3: Division facts ÷ 3–9
    const divisor = rng.int(3, 9);
    const quotient = rng.int(4, 9);
    const dividend = divisor * quotient;

    const { choices, distractorTags } = buildDistinctChoices(
      quotient,
      [
        { value: quotient + 1, tag: 'fact_off_by_one' },
        { value: quotient - 1, tag: 'fact_off_by_one' },
        { value: divisor, tag: 'swapped_factor' },
        { value: quotient + 2, tag: 'fact_slip' },
      ],
      rng,
    );

    return {
      id: `div-g3-${seed}`,
      operation: 'division',
      grade,
      skillId: 'div_facts_3_9',
      strategyName: 'Inverse Fact Families',
      prompt: `${dividend} ÷ ${divisor} = ?`,
      correctAnswer: quotient,
      choices,
      distractorTags,
      decompositionHint: `Use the fact family: ${divisor} × ? = ${dividend}!`,
      concretePrompt: `Split the bar of ${dividend} into ${divisor} equal groups.`,
      visualSpec: { model: 'equal_groups', operands: [dividend, divisor], decimals: 0, symbol: '÷' },
    };
  }

  if (grade === 4) {
    // Grade 4: Partial quotients 2-digit ÷ 1-digit (e.g. 96 ÷ 4 = (80 ÷ 4) + (16 ÷ 4) = 24)
    const divisor = rng.int(3, 7);
    const tensQ = rng.int(1, 3) * 10;
    const onesQ = rng.int(2, 8);
    const quotient = tensQ + onesQ;
    const dividend = divisor * quotient;
    const bigChunk = divisor * tensQ;
    const smallChunk = divisor * onesQ;

    const { choices, distractorTags } = buildDistinctChoices(
      quotient,
      [
        { value: quotient - 10, tag: 'partial_quotient_tens_error' },
        { value: quotient + 10, tag: 'partial_quotient_tens_error' },
        { value: quotient + 1, tag: 'ones_quotient_slip' },
        { value: quotient - 1, tag: 'ones_quotient_slip' },
      ],
      rng,
    );

    return {
      id: `div-g4-${seed}`,
      operation: 'division',
      grade,
      skillId: 'div_partial_quotients',
      strategyName: 'Partial Quotients',
      prompt: `${dividend} ÷ ${divisor} = ?`,
      correctAnswer: quotient,
      choices,
      distractorTags,
      decompositionHint: `Split ${dividend} into ${bigChunk} + ${smallChunk}: (${bigChunk} ÷ ${divisor} = ${tensQ}) + (${smallChunk} ÷ ${divisor} = ${onesQ})!`,
      concretePrompt: `Divide the friendly chunk (${bigChunk}) and the leftover (${smallChunk}) by ${divisor}.`,
      visualSpec: { model: 'equal_groups', operands: [dividend, divisor], splitHint: [bigChunk, smallChunk], decimals: 0, symbol: '÷' },
    };
  }

  // Grade 5: Friendly 3-digit partial quotients (e.g. 348 ÷ 6 = 58)
  const divisor = rng.int(4, 9);
  const tensQ = rng.int(3, 7) * 10;
  const onesQ = rng.int(2, 9);
  const quotient = tensQ + onesQ;
  const dividend = divisor * quotient;
  const bigChunk = divisor * tensQ;
  const smallChunk = divisor * onesQ;

  const { choices, distractorTags } = buildDistinctChoices(
    quotient,
    [
      { value: quotient - 10, tag: 'partial_quotient_tens_error' },
      { value: quotient + 10, tag: 'partial_quotient_tens_error' },
      { value: quotient + 1, tag: 'ones_quotient_slip' },
      { value: quotient - 2, tag: 'partial_quotient_slip' },
    ],
    rng,
  );

  return {
    id: `div-g5-${seed}`,
    operation: 'division',
    grade,
    skillId: 'div_3digit_partial_quotients',
    strategyName: 'Friendly-Chunk Division',
    prompt: `${dividend} ÷ ${divisor} = ?`,
    correctAnswer: quotient,
    choices,
    distractorTags,
    decompositionHint: `Break ${dividend} into ${bigChunk} + ${smallChunk}: (${bigChunk} ÷ ${divisor} = ${tensQ}) + (${smallChunk} ÷ ${divisor} = ${onesQ})!`,
    concretePrompt: `Share ${bigChunk} and ${smallChunk} equally among ${divisor} units.`,
    visualSpec: { model: 'equal_groups', operands: [dividend, divisor], splitHint: [bigChunk, smallChunk], decimals: 0, symbol: '÷' },
  };
}

/**
 * Generates 2 Singapore Math word problems for the Star Map Navigation transition stage.
 */
export function generateStarMapWordProblems(
  planetId: PlanetId,
  grade: GradeLevel,
  seed: number,
): WordProblem[] {
  const planet = PLANET_MAP[planetId];
  const p1 = generateProblem(planet.operation, grade, seed + 11);
  const p2 = generateProblem(planet.operation, grade, seed + 29);

  const buildWord = (prob: MathProblem, idx: number): WordProblem => {
    const [a, b] = prob.visualSpec.operands;
    const dec = prob.visualSpec.decimals ?? 0;
    const fA = formatMathNumber(a, dec);
    const fB = formatMathNumber(b, dec);

    if (prob.operation === 'addition') {
      return {
        id: `wp-${planetId}-${idx}-${seed}`,
        planetId,
        operation: prob.operation,
        grade,
        title: idx === 0 ? 'Warp Fuel Calculation' : 'Beacon Jump Distance',
        story:
          idx === 0
            ? `Your dropship already holds ${fA} hyper-cells. Nova loads ${fB} more cells for the jump to ${planet.name}.`
            : `The first warp gate is ${fA} light-clicks away, and ${planet.name} lies ${fB} light-clicks beyond it.`,
        question: idx === 0 ? 'How many hyper-cells are on board in total?' : 'What is the total jump distance?',
        unitLabel: idx === 0 ? 'cells' : 'light-clicks',
        correctAnswer: prob.correctAnswer,
        choices: prob.choices,
        decimals: dec,
        strategyTip: prob.decompositionHint,
        barParts: [
          { label: fA, value: a, color: '#34d399' },
          { label: fB, value: b, color: '#fbbf24' },
        ],
        barTotal: '?',
      };
    }

    if (prob.operation === 'subtraction') {
      return {
        id: `wp-${planetId}-${idx}-${seed}`,
        planetId,
        operation: prob.operation,
        grade,
        title: idx === 0 ? 'Shield Reserve Check' : 'Remaining Warp Distance',
        story:
          idx === 0
            ? `Your cruiser starts with ${fA} energy units. Passing the asteroid belt uses ${fB} energy units.`
            : `${planet.name} is ${fA} sectors from Command. You already warped across ${fB} sectors.`,
        question: idx === 0 ? 'How many energy units remain?' : 'How many sectors are left to travel?',
        unitLabel: idx === 0 ? 'units' : 'sectors',
        correctAnswer: prob.correctAnswer,
        choices: prob.choices,
        decimals: dec,
        strategyTip: prob.decompositionHint,
        barParts: [
          { label: `Used: ${fB}`, value: b, color: '#f43f5e' },
          { label: 'Left: ?', value: '?', color: '#38bdf8' },
        ],
        barTotal: a,
      };
    }

    if (prob.operation === 'multiplication') {
      return {
        id: `wp-${planetId}-${idx}-${seed}`,
        planetId,
        operation: prob.operation,
        grade,
        title: idx === 0 ? 'Thruster Pod Output' : 'Relay Beacon Array',
        story:
          idx === 0
            ? `Your starship fires ${fA} warp thrusters, and each thruster produces ${fB} megawatts of thrust.`
            : `To lock onto ${planet.name}, Nova scans ${fA} star grids with ${fB} beacons in each grid.`,
        question: idx === 0 ? 'How many megawatts of thrust in total?' : 'How many beacons does Nova scan?',
        unitLabel: idx === 0 ? 'MW' : 'beacons',
        correctAnswer: prob.correctAnswer,
        choices: prob.choices,
        decimals: dec,
        strategyTip: prob.decompositionHint,
        barParts: Array.from({ length: Math.min(5, a) }).map(() => ({
          label: fB,
          value: b,
          color: '#38bdf8',
        })),
        barTotal: '?',
      };
    }

    // Division
    return {
      id: `wp-${planetId}-${idx}-${seed}`,
      planetId,
      operation: prob.operation,
      grade,
      title: idx === 0 ? 'Equal Fuel Distribution' : 'Nav-Beacon Calibration',
      story:
        idx === 0
          ? `Nova divides ${fA} star-fuel cores equally among ${fB} warp engines before approaching ${planet.name}.`
          : `A jump path of ${fA} light-clicks is split into ${fB} equal warp hops.`,
      question: idx === 0 ? 'How many fuel cores go into each engine?' : 'How long is each warp hop?',
      unitLabel: idx === 0 ? 'cores/engine' : 'light-clicks',
      correctAnswer: prob.correctAnswer,
      choices: prob.choices,
      decimals: dec,
      strategyTip: prob.decompositionHint,
      barParts: Array.from({ length: Math.min(5, b) }).map(() => ({
        label: '?',
        value: '?',
        color: '#fbbf24',
      })),
      barTotal: a,
    };
  };

  return [buildWord(p1, 0), buildWord(p2, 1)];
}

/**
 * Generates 3 interactive Cargo Bay Packer bar-model puzzles for Mission 3 Boss prep.
 */
export function generateCargoPackPuzzles(
  operation: Operation,
  grade: GradeLevel,
  seed: number,
): CargoPackPuzzle[] {
  const rng = new SeededRng(seed);
  const scale = grade >= 3 ? 10 : 1;

  // Puzzle 1: Equal-groups Shield Cells
  const groups1 = rng.int(3, 5);
  const perGroup1 = rng.int(2, 5) * scale;
  const total1 = groups1 * perGroup1;

  // Puzzle 2: Part-Whole Plasma Crates
  const known2 = rng.int(3, 7) * scale;
  const missing2 = rng.int(3, 6) * scale;
  const total2 = known2 + missing2;

  // Puzzle 3: Equal-groups Fuel Rods tailored to operation
  const groups3 = operation === 'division' ? rng.int(3, 4) : rng.int(2, 4);
  const perGroup3 = rng.int(3, 6) * scale;
  const total3 = groups3 * perGroup3;

  return [
    {
      id: `cargo-1-${seed}`,
      itemName: 'Shield Cells',
      itemIcon: 'shield',
      prompt: `Load ${groups1} equal bays with ${perGroup1} Shield Cells each to reach the Boss Over-Shield target!`,
      hint: `${groups1} equal groups of ${perGroup1} = ${total1} Shield Cells.`,
      groups: groups1,
      perGroup: perGroup1,
      targetTotal: total1,
      mode: 'equal_groups',
      unitValue: perGroup1,
    },
    {
      id: `cargo-2-${seed}`,
      itemName: 'Plasma Crates',
      itemIcon: 'ammo',
      prompt: `The dropship needs ${total2} Plasma Crates total. You already packed ${known2}. Pack the missing bar!`,
      hint: `Part-Whole Bar: ${total2} − ${known2} = ${missing2} Plasma Crates needed.`,
      groups: 1,
      perGroup: missing2,
      targetTotal: missing2,
      mode: 'part_whole',
      knownPart: known2,
      missingPart: missing2,
      unitValue: scale,
    },
    {
      id: `cargo-3-${seed}`,
      itemName: 'Warp Fuel Rods',
      itemIcon: 'fuel',
      prompt: `Distribute ${total3} Warp Fuel Rods equally across ${groups3} thruster pods!`,
      hint: `Each of the ${groups3} equal pods holds ${perGroup3} Fuel Rods (${total3} ÷ ${groups3} = ${perGroup3}).`,
      groups: groups3,
      perGroup: perGroup3,
      targetTotal: total3,
      mode: 'equal_groups',
      unitValue: perGroup3,
    },
  ];
}
