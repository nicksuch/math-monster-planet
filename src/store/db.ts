import Dexie, { type Table } from 'dexie';
import type { GradeLevel, Operation, PlanetId } from '../types/curriculum';
import type { WeaponId } from '../types/combat';
import type { SkillMasteryRecord } from '../engine/masteryEngine';

export interface ArmoryState {
  armorId: string;
  visorId: string;
  blasterSkinId: string;
  novaId: string;
  unlockedCosmeticIds: string[];
}

export interface PilotSaveRow {
  id: string; // 'default-pilot'
  grade: GradeLevel;
  starCrystals: number;
  /** Map of planetId -> highest completed beat index (-1 = none, 5 = full planet cleared) */
  planetProgress: Record<PlanetId, number>;
  unlockedWeapons?: WeaponId[];
  equippedWeapon?: WeaponId;
  armory?: ArmoryState;
  zenMode: boolean;
  readAloud: boolean;
  calmMotion: boolean;
  dyslexiaFont: boolean;
  highContrast?: boolean;
  pinnedOperation?: Operation | null;
  sessionCapMinutes?: number | null;
  updatedAt: number;
}

class MathMonsterDb extends Dexie {
  pilots!: Table<PilotSaveRow, string>;
  mastery!: Table<SkillMasteryRecord, string>;

  constructor() {
    super('math-monster-planet-db');
    this.version(1).stores({
      pilots: 'id',
      mastery: 'key, operation, grade, skillId',
    });
  }
}

export const db = new MathMonsterDb();
