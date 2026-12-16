export type Operation = 'addition' | 'subtraction' | 'multiplication' | 'division';
export type GradeLevel = 1 | 2 | 3 | 4 | 5;
export type CpaTier = 'concrete' | 'pictorial' | 'abstract';

export type PlanetId = 'addara' | 'subterra' | 'multiplix' | 'dividia';
export type MissionType = 'landing_zone' | 'alien_outpost' | 'boss_citadel';
export type TransitionType = 'star_map' | 'transmission_decoder' | 'cargo_packer';

export type CampaignBeat =
  | { kind: 'transition'; type: TransitionType; index: number; title: string }
  | { kind: 'mission'; type: MissionType; missionNumber: 1 | 2 | 3; index: number; title: string };

export type VisualModelType =
  | 'number_bond'
  | 'ten_frame'
  | 'place_value'
  | 'array_area'
  | 'bar_model'
  | 'equal_groups';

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
    /** Split hint (e.g. Make-a-Ten split or Distributive split [5, 2]) */
    splitHint?: [number, number];
    /** Optional decimal precision (0 for integers, 1 for tenths) */
    decimals?: number;
    /** Optional operator symbol for bar/bond visuals */
    symbol?: '+' | '−' | '×' | '÷';
  };
}

export interface WordProblem {
  id: string;
  planetId: PlanetId;
  operation: Operation;
  grade: GradeLevel;
  title: string;
  story: string;
  question: string;
  unitLabel: string;
  correctAnswer: number;
  choices: number[];
  decimals: number;
  strategyTip: string;
  barParts: Array<{ label: string; value: number | '?'; color: string }>;
  barTotal: number | '?';
}

export interface CargoPackPuzzle {
  id: string;
  itemName: string;
  itemIcon: 'shield' | 'ammo' | 'fuel';
  prompt: string;
  hint: string;
  /** Number of equal groups / slots */
  groups: number;
  /** Value per group or target total */
  perGroup: number;
  targetTotal: number;
  /** Mode: fill each equal bar segment or pack tens/ones crates to hit targetTotal */
  mode: 'equal_groups' | 'part_whole';
  knownPart?: number;
  missingPart?: number;
  unitValue: number;
}

export interface PlanetDef {
  id: PlanetId;
  name: string;
  operation: Operation;
  operationLabel: string;
  biome: string;
  alienRace: string;
  bossName: string;
  accentHex: string;
  bgGradient: string;
  unlockBlaster: string;
  tagline: string;
}
