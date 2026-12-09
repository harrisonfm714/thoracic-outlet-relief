import { belongsOnTrack, dayTrack } from './cadence.ts';
import { expandExercise } from './expand.ts';
import { exerciseById, exercises } from './exercises.ts';
import { lowerBack } from './lowerBack.ts';
import { neckCare } from './neckCare.ts';
import { byMovementPhase, movementPhase } from './phase.ts';
import type { DayTrack, Exercise, Level, Step } from './types.ts';

const RANK: Record<Level, number> = { beginner: 0, intermediate: 1, advanced: 2 };
const FAMILIES = ['wall', 'scap', 'wty'] as const;

/** Impingement-sheet strength ladder: only the active level's block is scheduled. */
const IMPINGEMENT_STRENGTH: Record<Level, string[]> = {
  beginner: ['scap-squeeze'],
  intermediate: ['band-er', 'band-pull', 'band-ir'],
  advanced: ['prone'],
};

function bestInFamily(level: Level, family: string): Exercise | undefined {
  return exercises
    .filter((item) => item.family === family && RANK[item.level] <= RANK[level])
    .sort((a, b) => RANK[b.level] - RANK[a.level])[0];
}

/** Flyer / care-plan exercises available at this level (including lower-level sheet items). */
export function flyerExercisesForLevel(level: Level): Exercise[] {
  return exercises.filter(
    (item) =>
      item.source === 'flyer' &&
      item.daily !== 'exclude' &&
      RANK[item.level] <= RANK[level],
  );
}

/** Flyer moves that should actually appear in sessions at this level (exclusive ladders applied). */
export function flyerExercisesScheduledAtLevel(level: Level): Exercise[] {
  const familyIds = new Set(
    FAMILIES.map((family) => bestInFamily(level, family)?.id).filter((id): id is string => !!id),
  );
  const tier = new Set(IMPINGEMENT_STRENGTH[level]);
  return flyerExercisesForLevel(level).filter((item) => {
    if (item.progression === 'impingement') return tier.has(item.id);
    if (item.family) return familyIds.has(item.id);
    return true;
  });
}

function impingementStrength(level: Level, track: DayTrack): Exercise[] {
  return IMPINGEMENT_STRENGTH[level]
    .map((id) => exerciseById(id))
    .filter((item): item is Exercise => !!item && belongsOnTrack(item, track));
}

function sessionPool(level: Level, track: DayTrack): Exercise[] {
  return exercises.filter(
    (item) =>
      item.daily !== 'exclude' &&
      RANK[item.level] <= RANK[level] &&
      item.category !== 'nerve' &&
      item.category !== 'breath' &&
      !item.family &&
      item.progression !== 'impingement' &&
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
  // Neck isometrics and other non-ladder control work still follow RANK <= level.
  const otherStrength = pool
    .filter((item) => movementPhase(item) === 'strength')
    .sort((a, b) => a.id.localeCompare(b.id));
  const sheetStrength = impingementStrength(level, track);

  const middle = [...stretches, ...families, ...sheetStrength, ...otherStrength].sort(byMovementPhase);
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

export function neckCareSteps(): Step[] {
  return neckCare.flatMap(expandExercise);
}

export function exerciseMinutes(items: Exercise[]): number {
  const seconds = items.flatMap(expandExercise).reduce((sum, step) => sum + step.seconds, 0);
  return Math.max(1, Math.round(seconds / 60));
}

export { dayTrack, dayTrackLabel } from './cadence.ts';
