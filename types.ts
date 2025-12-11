export interface Stats {
  str: number;
  dex: number;
  con: number;
  int: number;
  wis: number;
  cha: number;
}

export interface Character {
  id: string;
  name: string;
  race: string;
  class: string;
  level: number;
  hp: number;
  maxHp: number;
  ac: number;
  initiative: number; // The static bonus (e.g. from Feat)
  speed: number;
  passivePerception: number;
  stats: Stats;
  notes: string;
  conditions?: string[]; // e.g. 'Blinded', 'Poisoned'
}

export interface RollResult {
  id: string;
  die: string; 
  value: number;
  timestamp: number;
  label?: string;
  rollerName?: string; 
  isCrit?: boolean;
  isCritFail?: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  isLoading?: boolean;
}

export enum GameTab {
  PARTY = 'PARTY',
  DICE = 'DICE',
  AI_DM = 'AI_DM',
  INITIATIVE = 'INITIATIVE'
}

// Network Types
export type NetworkMessageType = 'ROLL' | 'LOOT' | 'MAP' | 'JOIN' | 'SYNC_STATE';

export interface NetworkMessage {
  type: NetworkMessageType;
  senderId: string;
  senderName: string;
  payload: any;
  timestamp: number;
}

export interface LootItem {
  name: string;
  description?: string;
  targetCharId?: string;
}

export interface MapData {
  url: string;
  title?: string;
}

// Utils
export const getMod = (score: number): number => Math.floor((score - 10) / 2);
export const formatMod = (score: number): string => {
  const mod = getMod(score);
  return mod >= 0 ? `+${mod}` : `${mod}`;
};

export const COMMON_CONDITIONS = [
  'Blinded', 'Charmed', 'Deafened', 'Exhaustion', 'Frightened', 
  'Grappled', 'Incapacitated', 'Invisible', 'Paralyzed', 'Petrified', 
  'Poisoned', 'Prone', 'Restrained', 'Stunned', 'Unconscious'
];