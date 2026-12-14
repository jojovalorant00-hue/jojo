export type GameGenre = 'All' | 'FPS' | 'Sandbox';

export interface GameEntry {
  id: string;
  title: string;
  genre: Exclude<GameGenre, 'All'>;
  hours: number;
  rank: string;
  mainRole: string;
  winRate: string;
  summary: string;
  loadout: string[];
  accentHue: 'crimson' | 'amber' | 'emerald';
  artType: 'valorant' | 'minecraft' | 'pubg';
  imageUrl: string;
}

export interface GearItem {
  slot: string;
  model: string;
  detail: string;
}

export interface SensitivityProfile {
  game: string;
  dpi: number;
  inGameSens: string;
  edpi: number;
  pollingRate: string;
  crosshairCode: string;
}

export const HERO_METRICS = [
  { label: 'Total Hours', value: '600 hrs' },
  { label: 'Mouse DPI', value: '800' },
  { label: 'Sensitivity', value: '0.175' },
  { label: 'Effective DPI', value: '140' },
];

export const GAMES: GameEntry[] = [
  {
    id: 'valorant',
    title: 'Valorant',
    genre: 'FPS',
    hours: 280,
    rank: 'Competitive',
    mainRole: 'Duelist / Flex',
    winRate: '800 DPI · 0.175',
    summary:
      'Primary tactical shooter grind. Low-sensitivity precision tracking, crisp crosshair placement, and clean site entries.',
    loadout: ['Vandal / Phantom', 'Sheriff', '800 DPI · 0.175 Sens (140 eDPI)'],
    accentHue: 'crimson',
    artType: 'valorant',
    imageUrl: '/assets/aistudio/jet_1483f2b2.jpg',
  },
  {
    id: 'minecraft',
    title: 'Minecraft',
    genre: 'Sandbox',
    hours: 180,
    rank: 'Survival & PvP',
    mainRole: 'Builder / Runner',
    winRate: 'Hardcore Worlds',
    summary:
      'Long-term survival builds, redstone farms, and late-night SMP sessions with clean shaders and high frame rates.',
    loadout: ['Netherite Gear', 'Elytra + Rockets', 'Sodium + Iris Shaders'],
    accentHue: 'emerald',
    artType: 'minecraft',
    imageUrl: '/assets/aistudio/steve_5977da5b.webp',
  },
  {
    id: 'pubg',
    title: 'PUBG PC',
    genre: 'FPS',
    hours: 140,
    rank: 'Erangel / Miramar',
    mainRole: 'Rifler / DMR',
    winRate: 'Chicken Dinners',
    summary:
      'Long-range DMR taps, tight recoil control with the Beryl and M416, and late-circle compound holds.',
    loadout: ['M416 + Mini14', 'Beryl M762 + Kar98k', '3x / 6x Scope Control'],
    accentHue: 'amber',
    artType: 'pubg',
    imageUrl: '/src/assets/images/pubg_pc_arcade_1797260375036.jpg',
  },
];

export const GEAR_LIST: GearItem[] = [
  { slot: 'Mouse', model: 'VXE R1 SE+', detail: 'Lightweight Wireless · 800 DPI' },
  { slot: 'Keyboard', model: 'Aula F75 Max', detail: '75% Gasket Mechanical' },
  { slot: 'Mousepad', model: 'ATK Mousepad', detail: 'Low-Friction Control Surface' },
  { slot: 'Audio', model: 'KZ Castor Silver IEM', detail: 'Dual-Dynamic In-Ear Monitors' },
  { slot: 'System', model: 'RTX 5060 · i7-14650HX', detail: '16GB RAM · 1TB NVMe SSD' },
];

export const SENSITIVITY_PROFILE: SensitivityProfile = {
  game: 'Valorant',
  dpi: 800,
  inGameSens: '0.175',
  edpi: 140,
  pollingRate: '1000 Hz',
  crosshairCode: '0;P;d;1;f;0;0t;4;0l;1;0o;0;0a;1;0f;0;1b;0',
};

export const DISCORD_HANDLE = 'jojoofkn';
