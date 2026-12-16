export type Operation = 'addition' | 'subtraction' | 'multiplication' | 'division';
export type GradeLevel = 1 | 2 | 3 | 4 | 5;
export type CpaTier = 'concrete' | 'pictorial' | 'abstract';

export type PlanetId = 'addara' | 'subterra' | 'multiplix' | 'dividia';
export type MissionType = 'landing_zone' | 'alien_outpost' | 'boss_citadel';

export type VisualModelType =
  | 'number_bond'
  | 'ten_frame'
  | 'place_value';

export interface MathProblem {
  id: string;
  operation: Operation;
  grade: GradeLevel;
  skillId: string;
  strategyName: string;
  prompt: string;
  correctAnswer: number;
  choices: number[];
  distractorTags: Record<string, string>;
  decompositionHint: string;
  concretePrompt: string;
  visualSpec: {
    model: VisualModelType;
    operands: [number, number];
    /** For Make-a-Ten / Compensation: how operand[1] splits into [toMakeFriendly, remainder] */
    splitHint?: [number, number];
    /** Optional decimal precision (0 for integers, 1 for tenths) */
    decimals?: number;
  };
}
