import type { Exercise, MovementPhase } from './types.ts';

const PHASE_RANK: Record<MovementPhase, number> = {
  breath: 0,
  stretch: 1,
  mobility: 2,
  strength: 3,
  nerve: 4,
};

export function movementPhase(exercise: Exercise): MovementPhase {
  if (exercise.category === 'breath') return 'breath';
  if (exercise.category === 'nerve') return 'nerve';
  if (exercise.cue === 'stretch') return 'stretch';
  if (exercise.family === 'wall' || exercise.family === 'scap' || exercise.family === 'wty') return 'mobility';
  return 'strength';
}

export function byMovementPhase(a: Exercise, b: Exercise): number {
  return PHASE_RANK[movementPhase(a)] - PHASE_RANK[movementPhase(b)];
}
