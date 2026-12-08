import { belongsOnTrack, dayTrack, type DayTrack } from './cadence.ts';
import { expandExercise } from './expand.ts';
import { exercises } from './exercises.ts';
import { lowerBack } from './lowerBack.ts';
import { byMovementPhase, movementPhase } from './phase.ts';
import type { Exercise, Level, Step } from './types.ts';

const RANK: Record<Level, number> = { beginner: 0, intermediate: 1, advanced: 2 };
const FAMILIES = ['wall', 'scap', 'wty'] as const;

function bestInFamily(level: Level, family: string): Exercise | undefined {
  return exercises
    .filter((item) => item.family === family && RANK[item.level] <= RANK[level])
    .sort((a, b) => RANK[b.level] - RANK[a.level])[0];
}

/** Flyer / care-plan exercises that belong in the program for this level. */
export function flyerExercisesForLevel(level: Level): Exercise[] {
  return exercises.filter(
    (item) =>
      item.source === 'flyer' &&
      item.daily !== 'exclude' &&
      RANK[item.level] <= RANK[level],
  );
}

function sessionPool(level: Level, track: DayTrack): Exercise[] {
  return exercises.filter(
    (item) =>
      item.daily !== 'exclude' &&
      RANK[item.level] <= RANK[level] &&
      item.category !== 'nerve' &&
      item.category !== 'breath' &&
      !item.family &&
      belongsOnTrack(item, track),
  );
}

export function dailyExercises(date: string, level: Level): Exercise[] {
  const track = dayTrack(date);
  const families = FAMILIES.map((family) => bestInFamily(level, family))
    .filter((item): item is Exercise => !!item)
    .filter((item) => belongsOnTrack(item, track));
  const pool = sessionPool(level, track);
  const stretches = pool
    .filter((item) => movementPhase(item) === 'stretch')
    .sort((a, b) => a.id.localeCompare(b.id));
  const strengths = pool
    .filter((item) => movementPhase(item) === 'strength')
    .sort((a, b) => a.id.localeCompare(b.id));

  // Daily stretches every session; wall/raises/push-ups and other strength spread across Day A/B.
  const middle = [...stretches, ...families, ...strengths].sort(byMovementPhase);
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

export { dayTrack, dayTrackLabel } from './cadence.ts';
