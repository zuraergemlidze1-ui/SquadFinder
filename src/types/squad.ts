import type { BotGame } from '../data/demoBots';

export type SquadEmblemId =
  | 'phoenix'
  | 'wolf'
  | 'vanguard'
  | 'apex'
  | 'nova'
  | 'titan'
  | 'prism'
  | 'storm';

export interface SquadEmblemPreset {
  id: SquadEmblemId;
  label: string;
  accentFrom: string;
  accentTo: string;
}

export interface Squad {
  id: string;
  name: string;
  game: BotGame;
  emblemId: SquadEmblemId;
  accentFrom: string;
  accentTo: string;
  memberIds: string[];
  createdAt: string;
  updatedAt: string;
}

export const SQUAD_EMBLEM_PRESETS: SquadEmblemPreset[] = [
  { id: 'vanguard', label: 'Vanguard', accentFrom: '#2563EB', accentTo: '#38BDF8' },
  { id: 'phoenix', label: 'Phoenix', accentFrom: '#7C3AED', accentTo: '#38BDF8' },
  { id: 'wolf', label: 'Dire', accentFrom: '#3B82F6', accentTo: '#8B5CF6' },
  { id: 'apex', label: 'Apex', accentFrom: '#0284C7', accentTo: '#6366F1' },
  { id: 'nova', label: 'Nova', accentFrom: '#6D28D9', accentTo: '#A78BFA' },
  { id: 'titan', label: 'Titan', accentFrom: '#1D4ED8', accentTo: '#60A5FA' },
  { id: 'prism', label: 'Prism', accentFrom: '#4F46E5', accentTo: '#22D3EE' },
  { id: 'storm', label: 'Storm', accentFrom: '#9333EA', accentTo: '#38BDF8' },
];

export const SQUADS_STORAGE_KEY = 'squadfinder_saved_squads_v1';

export function loadSavedSquads(): Squad[] {
  try {
    const raw = window.localStorage.getItem(SQUADS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item): item is Squad =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.game === 'string' &&
        typeof item.emblemId === 'string' &&
        Array.isArray(item.memberIds)
    );
  } catch {
    return [];
  }
}

export function saveSquadsToStorage(squads: Squad[]): boolean {
  try {
    window.localStorage.setItem(SQUADS_STORAGE_KEY, JSON.stringify(squads));
    return true;
  } catch {
    return false;
  }
}

export function formatSavedTime(isoString: string): string {
  try {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleTimeString('ka-GE', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}
