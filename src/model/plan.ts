import { expandExercise } from './expand.ts';
import { exercises, LONG_NECK } from './exercises.ts';
import { lowerBack } from './lowerBack.ts';
import { byMovementPhase, movementPhase } from './phase.ts';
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

function bestInFamily(level: Level, family: string): Exercise | undefined {
  return exercises
    .filter((item) => item.family === family && RANK[item.level] <= RANK[level])
    .sort((a, b) => RANK[b.level] - RANK[a.level])[0];
}

function hasLong(ids: string[], id: string): boolean {
  return LONG_NECK.includes(id as (typeof LONG_NECK)[number]) && LONG_NECK.some((long) => ids.includes(long));
}

/** Flyer / care-plan exercises that belong in daily work for this level (band-ir stays library-only). */
export function flyerExercisesForLevel(level: Level): Exercise[] {
  return exercises.filter(
    (item) =>
      item.source === 'flyer' &&
      item.daily !== 'exclude' &&
      RANK[item.level] <= RANK[level],
  );
}

function flyerPool(level: Level): Exercise[] {
  return flyerExercisesForLevel(level).filter(
    (item) => item.category !== 'nerve' && item.category !== 'breath' && !item.family,
  );
}

function pickWindow(list: Exercise[], start: number, count: number, used: Set<string>): Exercise[] {
  if (list.length === 0 || count <= 0) return [];
  const out: Exercise[] = [];
  for (let i = 0; i < list.length && out.length < count; i++) {
    const item = list[(start + i) % list.length]!;
    if (used.has(item.id)) continue;
    if (hasLong([...used, ...out.map((entry) => entry.id)], item.id)) continue;
    out.push(item);
  }
  return out;
}

export function dailyExercises(date: string, level: Level): Exercise[] {
  const seed = hash(`${date}:${level}`);
  const families = FAMILIES.map((family) => bestInFamily(level, family)).filter((item): item is Exercise => !!item);
  const pool = flyerPool(level);
  // Only one of the two long neck holds per day; alternate which one is eligible.
  const longPreferred = LONG_NECK[seed % LONG_NECK.length]!;
  const stretches = pool
    .filter((item) => movementPhase(item) === 'stretch')
    .filter((item) => !LONG_NECK.includes(item.id as (typeof LONG_NECK)[number]) || item.id === longPreferred)
    .sort((a, b) => a.id.localeCompare(b.id));
  const strengths = pool
    .filter((item) => movementPhase(item) === 'strength')
    .sort((a, b) => a.id.localeCompare(b.id));

  const used = new Set(families.map((item) => item.id));
  // Pull enough flyer stretches/strength each day that a short cycle covers the whole sheet.
  const stretchPick = pickWindow(stretches, seed % Math.max(stretches.length, 1), 4, used);
  for (const item of stretchPick) used.add(item.id);
  const strengthPick = pickWindow(strengths, (seed + 17) % Math.max(strengths.length, 1), 3, used);
  for (const item of strengthPick) used.add(item.id);

  const middle = [...stretchPick, ...families, ...strengthPick].sort(byMovementPhase);
  const breath = exercises.find((item) => item.id === 'breath');
  const nerve = exercises.find((item) => item.id === 'ulnar');
  return [breath, ...middle, nerve].filter((item): item is Exercise => !!item);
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
