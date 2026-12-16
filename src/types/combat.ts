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
  shortName: string;
  description: string;
  unlockPlanet: PlanetId | 'starter';
  fireRateMs: number;
  damage: number;
  projectileSpeed: number;
  pellets: number;
  spreadRad: number;
  splashRadius: number;
  bossMultiplier: number;
  boltColorHex: number;
  bodyColorHex: number;
}

export interface TargetedSquadInfo {
  squadId: string;
  label: string;
  colorHex: string;
  aliveCount: number;
  shieldLocked: boolean;
  problemSeed: number;
  isBoss?: boolean;
  encapsulated?: boolean;
  underlingsRemaining?: number;
}

export interface BossHudInfo {
  name: string;
  hp: number;
  maxHp: number;
  phase: 1 | 2 | 3;
  shieldLocked: boolean;
  encapsulated: boolean;
  underlingsRemaining: number;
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
  boss: BossHudInfo | null;
  equippedWeapon: WeaponId;
  deflectFlash: number;
  damageFlash: number;
  empFlash: number;
  respawnBanner: string | null;
  pointerLocked: boolean;
}

export const WEAPONS: Record<WeaponId, WeaponDef> = {
  pulse_rifle: {
    id: 'pulse_rifle',
    name: 'M-10 Pulse Rifle',
    shortName: 'Pulse Rifle',
    description: 'Balanced automatic cyan energy bolts. Reliable at any range.',
    unlockPlanet: 'starter',
    fireRateMs: 140,
    damage: 34,
    projectileSpeed: 74,
    pellets: 1,
    spreadRad: 0.012,
    splashRadius: 0,
    bossMultiplier: 1,
    boltColorHex: 0x38bdf8,
    bodyColorHex: 0x1e293b,
  },
  plasma_pistol: {
    id: 'plasma_pistol',
    name: 'Nova Plasma Pistol',
    shortName: 'Plasma Pistol',
    description: 'Rapid-fire emerald plasma bolts with razor precision.',
    unlockPlanet: 'addara',
    fireRateMs: 95,
    damage: 28,
    projectileSpeed: 84,
    pellets: 1,
    spreadRad: 0.006,
    splashRadius: 0,
    bossMultiplier: 1.1,
    boltColorHex: 0x34d399,
    bodyColorHex: 0x064e3b,
  },
  scatter_blaster: {
    id: 'scatter_blaster',
    name: 'Tri-Scatter Blaster',
    shortName: 'Scatter Blaster',
    description: 'Fires a wide 5-bolt plasma spread — shreds unshielded squads up close!',
    unlockPlanet: 'subterra',
    fireRateMs: 420,
    damage: 22,
    projectileSpeed: 64,
    pellets: 5,
    spreadRad: 0.075,
    splashRadius: 0,
    bossMultiplier: 1,
    boltColorHex: 0xf43f5e,
    bodyColorHex: 0x4c0519,
  },
  emp_launcher: {
    id: 'emp_launcher',
    name: 'EMP Pulse Launcher',
    shortName: 'EMP Launcher',
    description: 'Launches heavy splash plasma orbs with +40% bonus damage to Boss Cores!',
    unlockPlanet: 'multiplix',
    fireRateMs: 560,
    damage: 62,
    projectileSpeed: 46,
    pellets: 1,
    spreadRad: 0.008,
    splashRadius: 4.5,
    bossMultiplier: 1.4,
    boltColorHex: 0x818cf8,
    bodyColorHex: 0x1e1b4b,
  },
  prism_carbine: {
    id: 'prism_carbine',
    name: 'Prism Beam Carbine',
    shortName: 'Prism Carbine',
    description: 'Golden Forerunner lance — ultra-fast velocity and high impact.',
    unlockPlanet: 'dividia',
    fireRateMs: 185,
    damage: 54,
    projectileSpeed: 105,
    pellets: 1,
    spreadRad: 0.003,
    splashRadius: 0,
    bossMultiplier: 1.25,
    boltColorHex: 0xfbbf24,
    bodyColorHex: 0x451a03,
  },
};

export const WEAPON_ORDER: WeaponId[] = [
  'pulse_rifle',
  'plasma_pistol',
  'scatter_blaster',
  'emp_launcher',
  'prism_carbine',
];

export const PULSE_RIFLE = WEAPONS.pulse_rifle;
