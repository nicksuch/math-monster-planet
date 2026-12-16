import { create } from 'zustand';
import type { CpaTier, GradeLevel } from '../types/curriculum';

export type ScreenId = 'title' | 'mission' | 'victory';

export interface MissionStats {
  squadsDecoded: number;
  firstTryDecodes: number;
  totalAttempts: number;
  holoScannerUses: number;
  crystalsEarned: number;
  highestTierUsed: CpaTier;
}

interface GameState {
  screen: ScreenId;
  grade: GradeLevel;
  starCrystals: number;
  zenMode: boolean;
  readAloud: boolean;
  calmMotion: boolean;
  dyslexiaFont: boolean;
  showTouchControls: boolean;
  missionStats: MissionStats;
  setScreen: (screen: ScreenId) => void;
  setGrade: (grade: GradeLevel) => void;
  toggleZenMode: () => void;
  toggleReadAloud: () => void;
  toggleCalmMotion: () => void;
  toggleDyslexiaFont: () => void;
  toggleTouchControls: () => void;
  resetMissionStats: () => void;
  recordDecodeAttempt: (correct: boolean, usedScanner: boolean, tier: CpaTier, squadSize: number) => void;
}

const isTouchDevice = () =>
  typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0);

const initialStats: MissionStats = {
  squadsDecoded: 0,
  firstTryDecodes: 0,
  totalAttempts: 0,
  holoScannerUses: 0,
  crystalsEarned: 0,
  highestTierUsed: 'abstract',
};

export const useGameStore = create<GameState>((set) => ({
  screen: 'title',
  grade: 2,
  starCrystals: 0,
  zenMode: false,
  readAloud: true,
  calmMotion: false,
  dyslexiaFont: false,
  showTouchControls: isTouchDevice(),
  missionStats: { ...initialStats },

  setScreen: (screen) => set({ screen }),
  setGrade: (grade) => set({ grade }),
  toggleZenMode: () => set((s) => ({ zenMode: !s.zenMode })),
  toggleReadAloud: () => set((s) => ({ readAloud: !s.readAloud })),
  toggleCalmMotion: () => set((s) => ({ calmMotion: !s.calmMotion })),
  toggleDyslexiaFont: () => set((s) => ({ dyslexiaFont: !s.dyslexiaFont })),
  toggleTouchControls: () => set((s) => ({ showTouchControls: !s.showTouchControls })),
  resetMissionStats: () => set({ missionStats: { ...initialStats } }),

  recordDecodeAttempt: (correct, usedScanner, tier, squadSize) =>
    set((s) => {
      const next = { ...s.missionStats };
      next.totalAttempts += 1;
      if (usedScanner) next.holoScannerUses += 1;

      let addedCrystals = 0;
      if (correct) {
        next.squadsDecoded += 1;
        if (!usedScanner && tier === 'abstract') {
          next.firstTryDecodes += 1;
          addedCrystals = 25 + squadSize * 5;
        } else {
          addedCrystals = 15 + squadSize * 5;
        }
        next.crystalsEarned += addedCrystals;
      }

      return {
        starCrystals: s.starCrystals + addedCrystals,
        missionStats: next,
      };
    }),
}));
