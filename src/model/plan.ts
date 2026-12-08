import { expandExercise } from './expand.ts';
import { exercises, LONG_NECK } from './exercises.ts';
import { lowerBack } from './lowerBack.ts';
import { byMovementPhase } from './phase.ts';
import type { Exercise, Level, Step } from './types.ts';

const RANK: Record<Level, number> = { beginner: 0, intermediate: 1, advanced: 2 };
const FAMILIES = ['wall', 'scap', 'wty'] as const;

function hash(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rotate<T>(items: T[], seed: number): T[] {
  if (items.length === 0) return items;
  const index = seed % items.length;
  return items.slice(index).concat(items.slice(0, index));
}

function bestInFamily(level: Level, family: string): Exercise | undefined {
  return exercises
    .filter((item) => item.family === family && RANK[item.level] <= RANK[level])
    .sort((a, b) => RANK[b.level] - RANK[a.level])[0];
}

function hasLong(ids: string[], id: string): boolean {
  return LONG_NECK.includes(id as (typeof LONG_NECK)[number]) && LONG_NECK.some((long) => ids.includes(long));
}

export function dailyExercises(date: string, level: Level): Exercise[] {
  const seed = hash(`${date}:${level}`);
  const required = FAMILIES.map((family) => bestInFamily(level, family)).filter((item): item is Exercise => !!item);
  const used = new Set(required.map((item) => item.id));
  const pool = exercises.filter(
    (item) =>
      item.daily !== 'exclude' &&
      !item.family &&
      item.category !== 'breath' &&
      item.category !== 'nerve' &&
      RANK[item.level] <= RANK[level],
  );
  const neck = rotate(
    pool.filter((item) => item.category === 'neck'),
    seed,
  );
  const shoulder = rotate(
    pool.filter((item) => item.category === 'shoulder'),
    seed,
  );
  const low = rotate(
    pool.filter((item) => item.category === 'lowBack'),
    seed,
  );
  const chosen = [...required];

  const take = (list: Exercise[], limit: number) => {
    for (const item of list) {
      if (chosen.length >= limit) return;
      if (used.has(item.id) || hasLong(chosen.map((entry) => entry.id), item.id)) continue;
      chosen.push(item);
      used.add(item.id);
    }
  };

  take(neck, 5);
  take(shoulder.filter((item) => item.id === 'pec' || item.id === 'band-er').concat(shoulder), 5);
  take(low, 5);
  take(neck.concat(shoulder), 4);
  const capped = chosen.slice(0, 6).sort(byMovementPhase);
  const breath = exercises.find((item) => item.id === 'breath');
  const nerve = exercises.find((item) => item.id === 'ulnar');
  return [breath, ...capped, nerve].filter((item): item is Exercise => !!item);
}

export function dailySteps(date: string, level: Level): Step[] {
  return dailyExercises(date, level).flatMap(expandExercise);
}

export function lowerBackSteps(): Step[] {
  return lowerBack.flatMap(expandExercise);
}

export function exerciseMinutes(items: Exercise[]): number {
  const seconds = items.flatMap(expandExercise).reduce((sum, step) => sum + step.seconds, 0);
  return Math.max(1, Math.round(seconds / 60));
}
