import type { Cue } from './types.ts';

const STRETCH =
  'Shoulders stay down and even. Don’t pull harder on one side. Move only as far as the neck stays comfortable.';
const CONTROL =
  'Even on both sides. Shoulders heavy. Neck long, chin slightly back. Don’t lead with the upper traps or the neck.';
const BREATH = 'Belly rises. Chest stays quiet. Neck stays long.';

export function formLine(cue: Cue, detail: string): string {
  const base = cue === 'stretch' ? STRETCH : cue === 'breath' ? BREATH : CONTROL;
  if (detail.startsWith('Right')) return `${base} Match the other side.`;
  return base;
}
