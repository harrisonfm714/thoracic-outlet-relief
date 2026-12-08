import type { Level, ProgressState, Rating } from './types.ts';

export const LEVELS: Level[] = ['beginner', 'intermediate', 'advanced'];

export function emptyProgress(): ProgressState {
  return {
    completions: [],
    activeLevel: 'beginner',
    sessionsSinceAsk: 0,
    askThreshold: 10,
    orthoticUses: [],
    autoAdvance: true,
    reminderEnabled: true,
    reminderHour: 7,
    reminderMinute: 30,
  };
}

export function dateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function shiftDate(iso: string, days: number): string {
  const [year, month, day] = iso.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);
  return dateKey(date);
}

export function nextLevel(level: Level): Level | null {
  const index = LEVELS.indexOf(level);
  return LEVELS[index + 1] ?? null;
}

export function levelLabel(level: Level): string {
  if (level === 'beginner') return 'Beginner';
  if (level === 'intermediate') return 'Intermediate';
  return 'Advanced';
}

export function streak(dates: string[], today: string): number {
  const unique = new Set(dates);
  const latest = [...unique].sort().at(-1);
  if (!latest || (latest !== today && latest !== shiftDate(today, -1))) return 0;
  let count = 0;
  let cursor = latest;
  while (unique.has(cursor)) {
    count += 1;
    cursor = shiftDate(cursor, -1);
  }
  return count;
}

export function recordDaily(state: ProgressState, date: string, rating?: Rating): ProgressState {
  return {
    ...state,
    completions: [...state.completions, { date, rating, level: state.activeLevel }],
    sessionsSinceAsk: state.sessionsSinceAsk + 1,
  };
}

export function offeredLevel(state: ProgressState): Level | null {
  const upcoming = nextLevel(state.activeLevel);
  if (!upcoming || state.sessionsSinceAsk < state.askThreshold) return null;
  return upcoming;
}

export function acceptLevel(state: ProgressState): ProgressState {
  const upcoming = nextLevel(state.activeLevel);
  if (!upcoming) return state;
  return { ...state, activeLevel: upcoming, sessionsSinceAsk: 0, askThreshold: 10 };
}

export function declineLevel(state: ProgressState): ProgressState {
  return { ...state, sessionsSinceAsk: 0, askThreshold: 7 };
}

export function chooseLevel(state: ProgressState, level: Level): ProgressState {
  return { ...state, activeLevel: level, sessionsSinceAsk: 0, askThreshold: 10 };
}

export function nextOrthoticMinutes(uses: number): number {
  return Math.min(15, 2 + uses);
}

export function weekStart(date: Date): string {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const mondayOffset = (copy.getDay() + 6) % 7;
  copy.setDate(copy.getDate() - mondayOffset);
  return dateKey(copy);
}

export function orthoticLeft(uses: { date: string }[], now: Date): number {
  const start = weekStart(now);
  const end = shiftDate(start, 7);
  const count = uses.filter((use) => use.date >= start && use.date < end).length;
  return Math.max(0, 3 - count);
}

export function recentRatings(state: ProgressState): Rating[] {
  return state.completions
    .map((item) => item.rating)
    .filter((rating): rating is Rating => rating !== undefined)
    .slice(-5);
}
