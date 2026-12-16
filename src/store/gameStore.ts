import { create } from 'zustand';
import type { CpaTier, GradeLevel, Operation, PlanetId } from '../types/curriculum';
import { CAMPAIGN_BEATS } from '../curriculum/planets';
import { db } from './db';
import {
  applyMasteryAttempt,
  createInitialMastery,
  makeMasteryKey,
  type SkillMasteryRecord,
} from '../engine/masteryEngine';

export type ScreenId =
  | 'title'
  | 'galaxy_map'
  | 'star_map'
  | 'transmission_decoder'
  | 'cargo_packer'
  | 'mission'
  | 'victory';

export interface MissionStats {
  squadsDecoded: number;
  firstTryDecodes: number;
  totalAttempts: number;
  holoScannerUses: number;
  crystalsEarned: number;
  highestTierUsed: CpaTier;
}

interface GameState {
  hydrated: boolean;
  screen: ScreenId;
  grade: GradeLevel;
  activePlanet: PlanetId;
  activeBeatIndex: number; // 0..5 in CAMPAIGN_BEATS
  planetProgress: Record<PlanetId, number>; // -1..5
  overShieldReady: boolean;
  starCrystals: number;
  zenMode: boolean;
  readAloud: boolean;
  calmMotion: boolean;
  dyslexiaFont: boolean;
  showTouchControls: boolean;
  missionStats: MissionStats;
  masteryMap: Record<string, SkillMasteryRecord>;

  hydrate: () => Promise<void>;
  setScreen: (screen: ScreenId) => void;
  setGrade: (grade: GradeLevel) => void;
  selectPlanetAndBeat: (planetId: PlanetId, beatIndex: number) => void;
  completeCurrentBeat: (bonusCrystals?: number, grantOverShield?: boolean) => void;
  advanceToNextBeat: () => void;
  toggleZenMode: () => void;
  toggleReadAloud: () => void;
  toggleCalmMotion: () => void;
  toggleDyslexiaFont: () => void;
  toggleTouchControls: () => void;
  resetMissionStats: () => void;
  recordMathOutcome: (params: {
    operation: Operation;
    grade: GradeLevel;
    skillId: string;
    correct: boolean;
    usedScanner: boolean;
    tier: CpaTier;
    squadSize?: number;
    misconceptionTag?: string;
  }) => void;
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

const initialProgress: Record<PlanetId, number> = {
  addara: -1,
  subterra: -1,
  multiplix: -1,
  dividia: -1,
};

function screenForBeat(beatIndex: number): ScreenId {
  const beat = CAMPAIGN_BEATS[beatIndex];
  if (!beat) return 'galaxy_map';
  if (beat.kind === 'mission') return 'mission';
  return beat.type;
}

function persistPilot(state: GameState) {
  void db.pilots
    .put({
      id: 'default-pilot',
      grade: state.grade,
      starCrystals: state.starCrystals,
      planetProgress: state.planetProgress,
      zenMode: state.zenMode,
      readAloud: state.readAloud,
      calmMotion: state.calmMotion,
      dyslexiaFont: state.dyslexiaFont,
      updatedAt: Date.now(),
    })
    .catch(() => {
      // Ignore IndexedDB failures in private browsing/test envs
    });
}

export const useGameStore = create<GameState>((set, get) => ({
  hydrated: false,
  screen: 'title',
  grade: 2,
  activePlanet: 'addara',
  activeBeatIndex: 0,
  planetProgress: { ...initialProgress },
  overShieldReady: false,
  starCrystals: 0,
  zenMode: false,
  readAloud: true,
  calmMotion: false,
  dyslexiaFont: false,
  showTouchControls: isTouchDevice(),
  missionStats: { ...initialStats },
  masteryMap: {},

  hydrate: async () => {
    try {
      const [pilot, masteryRows] = await Promise.all([
        db.pilots.get('default-pilot'),
        db.mastery.toArray(),
      ]);
      const masteryMap: Record<string, SkillMasteryRecord> = {};
      for (const row of masteryRows) masteryMap[row.key] = row;

      if (pilot) {
        set({
          hydrated: true,
          grade: pilot.grade,
          starCrystals: pilot.starCrystals,
          planetProgress: { ...initialProgress, ...pilot.planetProgress },
          zenMode: pilot.zenMode,
          readAloud: pilot.readAloud,
          calmMotion: pilot.calmMotion,
          dyslexiaFont: pilot.dyslexiaFont,
          masteryMap,
        });
      } else {
        set({ hydrated: true, masteryMap });
      }
    } catch {
      set({ hydrated: true });
    }
  },

  setScreen: (screen) => set({ screen }),

  setGrade: (grade) => {
    set({ grade });
    persistPilot(get());
  },

  selectPlanetAndBeat: (planetId, beatIndex) => {
    const clamped = Math.max(0, Math.min(CAMPAIGN_BEATS.length - 1, beatIndex));
    set({
      activePlanet: planetId,
      activeBeatIndex: clamped,
      missionStats: { ...initialStats },
      screen: screenForBeat(clamped),
    });
  },

  completeCurrentBeat: (bonusCrystals = 0, grantOverShield = false) => {
    set((s) => {
      const prevBest = s.planetProgress[s.activePlanet] ?? -1;
      const nextProgress = {
        ...s.planetProgress,
        [s.activePlanet]: Math.max(prevBest, s.activeBeatIndex),
      };
      return {
        planetProgress: nextProgress,
        starCrystals: s.starCrystals + bonusCrystals,
        overShieldReady: grantOverShield ? true : s.overShieldReady,
        missionStats: {
          ...s.missionStats,
          crystalsEarned: s.missionStats.crystalsEarned + bonusCrystals,
        },
      };
    });
    persistPilot(get());
  },

  advanceToNextBeat: () => {
    const { activePlanet, activeBeatIndex } = get();
    const nextIdx = activeBeatIndex + 1;
    if (nextIdx >= CAMPAIGN_BEATS.length) {
      set({ screen: 'galaxy_map', overShieldReady: false });
      return;
    }
    set({
      activePlanet,
      activeBeatIndex: nextIdx,
      missionStats: { ...initialStats },
      screen: screenForBeat(nextIdx),
    });
  },

  toggleZenMode: () => {
    set((s) => ({ zenMode: !s.zenMode }));
    persistPilot(get());
  },
  toggleReadAloud: () => {
    set((s) => ({ readAloud: !s.readAloud }));
    persistPilot(get());
  },
  toggleCalmMotion: () => {
    set((s) => ({ calmMotion: !s.calmMotion }));
    persistPilot(get());
  },
  toggleDyslexiaFont: () => {
    set((s) => ({ dyslexiaFont: !s.dyslexiaFont }));
    persistPilot(get());
  },
  toggleTouchControls: () => set((s) => ({ showTouchControls: !s.showTouchControls })),
  resetMissionStats: () => set({ missionStats: { ...initialStats } }),

  recordMathOutcome: ({
    operation,
    grade,
    skillId,
    correct,
    usedScanner,
    tier,
    squadSize = 3,
    misconceptionTag,
  }) => {
    set((s) => {
      const key = makeMasteryKey(operation, grade, skillId);
      const prev = s.masteryMap[key] ?? createInitialMastery(operation, grade, skillId);
      const updated = applyMasteryAttempt(prev, { correct, tierUsed: tier, misconceptionTag });

      void db.mastery.put(updated).catch(() => {});

      const nextStats = { ...s.missionStats };
      nextStats.totalAttempts += 1;
      if (usedScanner) nextStats.holoScannerUses += 1;

      let addedCrystals = 0;
      if (correct) {
        nextStats.squadsDecoded += 1;
        if (!usedScanner && tier === 'abstract') {
          nextStats.firstTryDecodes += 1;
          addedCrystals = 25 + squadSize * 5;
        } else {
          addedCrystals = 15 + squadSize * 5;
        }
        nextStats.crystalsEarned += addedCrystals;
      }

      return {
        starCrystals: s.starCrystals + addedCrystals,
        missionStats: nextStats,
        masteryMap: { ...s.masteryMap, [key]: updated },
      };
    });
    persistPilot(get());
  },
}));
