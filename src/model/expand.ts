import { formLine } from './cues.ts';
import type { Exercise, Step } from './types.ts';

function groups(exercise: Exercise): string[] {
  const dose = exercise.dose;
  if (dose.kind === 'hold' && dose.positions?.length) return dose.positions;
  if (dose.kind === 'reps' && dose.phases?.length) return dose.phases;
  if (dose.sides === 'both') return ['Left', 'Right'];
  if (dose.sides === 'affected') return ['Affected side'];
  return [''];
}

export function expandExercise(exercise: Exercise): Step[] {
  const dose = exercise.dose;
  const steps: Step[] = [];
  for (const group of groups(exercise)) {
    for (let set = 1; set <= dose.sets; set++) {
      const count = dose.kind === 'hold' ? 1 : dose.reps;
      const total = dose.kind === 'hold' ? dose.sets : dose.reps;
      for (let n = 1; n <= count; n++) {
        const indexLabel = dose.kind === 'hold' ? `hold ${set} of ${total}` : `rep ${n} of ${total}`;
        const setLabel = dose.kind === 'reps' && dose.sets > 1 ? ` · set ${set} of ${dose.sets}` : '';
        const detail = [group, `${indexLabel}${setLabel}`].filter(Boolean).join(' · ');
        steps.push({
          exerciseId: exercise.id,
          title: exercise.title,
          instruction: exercise.instruction,
          form: formLine(exercise.cue, detail),
          detail,
          seconds: dose.seconds,
          pose: exercise.pose,
        });
      }
    }
  }
  return steps;
}
