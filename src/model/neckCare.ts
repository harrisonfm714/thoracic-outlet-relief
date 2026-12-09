import { exerciseById } from './exercises.ts';
import type { Exercise } from './types.ts';

/** Optional Intermediate flyer neck isometrics, paired with the cervical orthotic. */
export const NECK_CARE_IDS = ['iso-extension', 'iso-lateral', 'iso-flexion'] as const;

export const neckCare: Exercise[] = NECK_CARE_IDS.map((id) => {
  const exercise = exerciseById(id);
  if (!exercise) throw new Error(`Missing neck care exercise: ${id}`);
  return exercise;
});
