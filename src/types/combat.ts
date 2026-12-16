import type { PlanetId } from './curriculum';

export type WeaponId =
  | 'pulse_rifle'
  | 'plasma_pistol'
  | 'scatter_blaster'
  | 'emp_launcher'
  | 'prism_carbine';

export interface WeaponDef {
  id: WeaponId;
  name: string;
  unlockPlanet: PlanetId | 'starter';
  fireRateMs: number;
  damage: number;
  projectileSpeed: number;
  pellets: number;
  spreadRad: number;
  boltColorHex: number;
}

export interface AlienSquadSummary {
  squadId: string;
  label: string;
  colorHex: string;
  shieldLocked: boolean;
  aliveCount: number;
  totalCount: number;
  problemSeed: number;
}

export interface TargetedSquadInfo {
  squadId: string;
  label: string;
  colorHex: string;
  aliveCount: number;
  shieldLocked: boolean;
  problemSeed: number;
}

export interface HudSnapshot {
  shield: number;
  maxShield: number;
  shieldRecharging: boolean;
  armorCells: number;
  maxArmorCells: number;
  enemiesRemaining: number;
  enemiesTotal: number;
  squadsRemaining: number;
  squadsTotal: number;
  targetedSquad: TargetedSquadInfo | null;
  deflectFlash: number;
  damageFlash: number;
  empFlash: number;
  respawnBanner: string | null;
  pointerLocked: boolean;
}

export const PULSE_RIFLE: WeaponDef = {
  id: 'pulse_rifle',
  name: 'M-10 Pulse Rifle',
  unlockPlanet: 'starter',
  fireRateMs: 140,
  damage: 34,
  projectileSpeed: 72,
  pellets: 1,
  spreadRad: 0.012,
  boltColorHex: 0x38bdf8,
};
