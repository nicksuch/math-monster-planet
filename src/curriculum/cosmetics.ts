export type CosmeticCategory = 'armor' | 'visor' | 'blaster' | 'nova';

export interface CosmeticItem {
  id: string;
  category: CosmeticCategory;
  name: string;
  cost: number;
  hex: string;
  hexNum: number;
}

export const COSMETICS: CosmeticItem[] = [
  // Armor Colors
  { id: 'armor_olive', category: 'armor', name: 'Ranger Olive', cost: 0, hex: '#4d7c0f', hexNum: 0x4d7c0f },
  { id: 'armor_cobalt', category: 'armor', name: 'Cobalt Star', cost: 60, hex: '#2563eb', hexNum: 0x2563eb },
  { id: 'armor_crimson', category: 'armor', name: 'Volcanic Crimson', cost: 90, hex: '#e11d48', hexNum: 0xe11d48 },
  { id: 'armor_gold', category: 'armor', name: 'Solar Gold', cost: 140, hex: '#d97706', hexNum: 0xd97706 },
  { id: 'armor_nebula', category: 'armor', name: 'Nebula Violet', cost: 160, hex: '#7c3aed', hexNum: 0x7c3aed },

  // Visor Tints
  { id: 'visor_gold', category: 'visor', name: 'Gold Reflective', cost: 0, hex: '#fbbf24', hexNum: 0xfbbf24 },
  { id: 'visor_cyan', category: 'visor', name: 'Cyan Holo', cost: 50, hex: '#38bdf8', hexNum: 0x38bdf8 },
  { id: 'visor_emerald', category: 'visor', name: 'Emerald Pulse', cost: 80, hex: '#34d399', hexNum: 0x34d399 },
  { id: 'visor_sunset', category: 'visor', name: 'Sunset Chrome', cost: 120, hex: '#fb7185', hexNum: 0xfb7185 },

  // Blaster Skins
  { id: 'blaster_slate', category: 'blaster', name: 'Tactical Slate', cost: 0, hex: '#334155', hexNum: 0x334155 },
  { id: 'blaster_arctic', category: 'blaster', name: 'Arctic White', cost: 70, hex: '#cbd5e1', hexNum: 0xcbd5e1 },
  { id: 'blaster_plasma', category: 'blaster', name: 'Plasma Violet', cost: 100, hex: '#6d28d9', hexNum: 0x6d28d9 },
  { id: 'blaster_forerunner', category: 'blaster', name: 'Forerunner Gold', cost: 150, hex: '#b45309', hexNum: 0xb45309 },

  // Nova Companion AI Holo Styles
  { id: 'nova_cyan', category: 'nova', name: 'Classic Cyan Nova', cost: 0, hex: '#22d3ee', hexNum: 0x22d3ee },
  { id: 'nova_emerald', category: 'nova', name: 'Emerald Spark', cost: 60, hex: '#34d399', hexNum: 0x34d399 },
  { id: 'nova_amber', category: 'nova', name: 'Solar Flare', cost: 90, hex: '#fbbf24', hexNum: 0xfbbf24 },
  { id: 'nova_violet', category: 'nova', name: 'Starlight Violet', cost: 110, hex: '#c084fc', hexNum: 0xc084fc },
];

export function getCosmeticById(id: string): CosmeticItem {
  return COSMETICS.find((c) => c.id === id) ?? COSMETICS[0];
}
