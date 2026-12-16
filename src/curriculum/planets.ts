import type { CampaignBeat, PlanetDef, PlanetId } from '../types/curriculum';

export const PLANETS: PlanetDef[] = [
  {
    id: 'addara',
    name: 'Planet Addara',
    operation: 'addition',
    operationLabel: 'Addition',
    biome: 'Emerald Ring-Canyon',
    alienRace: 'Sumlings & Bond-Brutes',
    bossName: 'Arch-Synthesizer Suma',
    accentHex: '#34d399',
    bgGradient: 'from-emerald-950/90 via-cyan-950/70 to-slate-950',
    unlockBlaster: 'Nova Plasma Pistol',
    tagline: 'Crack Make-a-Ten and compensation shields across lush forerunner canyons.',
  },
  {
    id: 'subterra',
    name: 'Planet Subterra',
    operation: 'subtraction',
    operationLabel: 'Subtraction',
    biome: 'Crimson Volcanic Mesa',
    alienRace: 'Void-Skirmishers & Rift-Stalkers',
    bossName: 'Commander Null-Vex',
    accentHex: '#f43f5e',
    bgGradient: 'from-rose-950/90 via-orange-950/60 to-slate-950',
    unlockBlaster: 'Tri-Scatter Blaster',
    tagline: 'Use count-up and friendly-number subtraction to break volcanic rift shields.',
  },
  {
    id: 'multiplix',
    name: 'Planet Multiplix',
    operation: 'multiplication',
    operationLabel: 'Multiplication',
    biome: 'Sapphire Ice Spires',
    alienRace: 'Array-Drones & Swarm-Weavers',
    bossName: 'Overlord Matrix-9',
    accentHex: '#38bdf8',
    bgGradient: 'from-sky-950/90 via-indigo-950/70 to-slate-950',
    unlockBlaster: 'EMP Pulse Launcher',
    tagline: 'Split distributive arrays and area models to shatter glacial hive shields.',
  },
  {
    id: 'dividia',
    name: 'Planet Dividia',
    operation: 'division',
    operationLabel: 'Division',
    biome: 'Golden Ancient Monoliths',
    alienRace: 'Shard-Sentinels & Split-Titans',
    bossName: 'The Grand Divisor',
    accentHex: '#fbbf24',
    bgGradient: 'from-amber-950/85 via-yellow-950/50 to-slate-950',
    unlockBlaster: 'Prism Beam Carbine',
    tagline: 'Master fair sharing, inverse facts, and partial quotients among sunlit ruins.',
  },
];

export const PLANET_MAP: Record<PlanetId, PlanetDef> = {
  addara: PLANETS[0],
  subterra: PLANETS[1],
  multiplix: PLANETS[2],
  dividia: PLANETS[3],
};

export const CAMPAIGN_BEATS: CampaignBeat[] = [
  { kind: 'transition', type: 'star_map', index: 0, title: 'Star Map Navigation' },
  { kind: 'mission', type: 'landing_zone', missionNumber: 1, index: 1, title: 'Mission 1: Landing Zone' },
  { kind: 'transition', type: 'transmission_decoder', index: 2, title: 'Transmission Decoder' },
  { kind: 'mission', type: 'alien_outpost', missionNumber: 2, index: 3, title: 'Mission 2: Alien Outpost' },
  { kind: 'transition', type: 'cargo_packer', index: 4, title: 'Cargo Bay Packer' },
  { kind: 'mission', type: 'boss_citadel', missionNumber: 3, index: 5, title: 'Mission 3: Boss Citadel' },
];
