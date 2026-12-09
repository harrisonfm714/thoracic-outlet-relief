import { dayTrack, dailyExercises, exerciseMinutes } from './plan.ts';
import { movementPhase } from './phase.ts';
import { dateKey, shiftDate, weekStart } from './progress.ts';
import type { Exercise, Level, ProgressState } from './types.ts';

export type WeekDay = {
  key: string;
  label: string;
  done: boolean;
  isToday: boolean;
};

export type TrackProfile = {
  track: 'a' | 'b';
  label: string;
  minutes: number;
  moves: number;
  highlights: string[];
};

const WEEKDAY = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export function totalSessions(state: ProgressState): number {
  return new Set(state.completions.map((item) => item.date)).size;
}

export function todayCompleted(state: ProgressState, today: string): boolean {
  return state.completions.some((item) => item.date === today);
}

export function sessionsToLevelAsk(state: ProgressState): number {
  return Math.max(0, state.askThreshold - state.sessionsSinceAsk);
}

export function levelProgress(state: ProgressState): number {
  if (state.askThreshold <= 0) return 1;
  return Math.min(1, state.sessionsSinceAsk / state.askThreshold);
}

export function weekDays(completions: { date: string }[], now: Date): WeekDay[] {
  const today = dateKey(now);
  const start = weekStart(now);
  const done = new Set(completions.map((item) => item.date));
  return WEEKDAY.map((label, index) => {
    const key = shiftDate(start, index);
    return { key, label, done: done.has(key), isToday: key === today };
  });
}

function highlightFor(exercise: Exercise): string | null {
  const phase = movementPhase(exercise);
  if (phase === 'breath' || phase === 'nerve') return null;
  if (exercise.family === 'wall') return 'Wall';
  if (exercise.family === 'scap') return 'Scap';
  if (exercise.family === 'wty') return 'Raises';
  if (exercise.id === 'pec') return 'Pec';
  if (exercise.id === 'open-book' || exercise.id === 'thread-needle') return 'Thoracic';
  if (exercise.id === 'suboccipital') return 'Suboccipitals';
  if (exercise.category === 'neck') return 'Neck';
  if (exercise.category === 'lowBack') return 'Low back';
  if (exercise.progression === 'impingement') return 'Strength';
  if (phase === 'strength') return 'Strength';
  if (phase === 'mobility') return 'Mobility';
  if (phase === 'stretch') return 'Stretch';
  return null;
}

export function focusChips(exercises: Exercise[], limit = 4): string[] {
  const seen = new Set<string>();
  const chips: string[] = [];
  for (const item of exercises) {
    const label = highlightFor(item);
    if (!label || seen.has(label)) continue;
    seen.add(label);
    chips.push(label);
    if (chips.length >= limit) break;
  }
  return chips;
}

export function trackProfile(level: Level, track: 'a' | 'b'): TrackProfile {
  // Pick a known date for each track (2026-12-09 = A, 2026-12-08 = B).
  const date = track === 'a' ? '2026-12-09' : '2026-12-08';
  const plan = dailyExercises(date, level);
  return {
    track,
    label: track === 'a' ? 'Day A' : 'Day B',
    minutes: exerciseMinutes(plan),
    moves: plan.length,
    highlights: focusChips(plan),
  };
}

export function todayPlan(level: Level, today: string) {
  const track = dayTrack(today);
  const plan = dailyExercises(today, level);
  return {
    track,
    label: track === 'a' ? 'Day A' : 'Day B',
    plan,
    minutes: exerciseMinutes(plan),
    chips: focusChips(plan),
  };
}
