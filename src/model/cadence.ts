import type { Cadence, DayTrack, Exercise } from './types.ts';

export function dayTrack(date: string): DayTrack {
  const [year, month, day] = date.split('-').map(Number);
  const utcDay = Math.floor(Date.UTC(year!, month! - 1, day!) / 86_400_000);
  return utcDay % 2 === 0 ? 'a' : 'b';
}

export function dayTrackLabel(track: DayTrack): string {
  return track === 'a' ? 'Day A' : 'Day B';
}

export function cadenceOf(exercise: Exercise): Cadence {
  return exercise.frequency ?? 'daily';
}

export function belongsOnTrack(exercise: Exercise, track: DayTrack): boolean {
  if (cadenceOf(exercise) === 'daily') return true;
  return (exercise.track ?? 'a') === track;
}
