import { formLine } from './cues.ts';
import type { Exercise, Step } from './types.ts';

const REST_SECONDS = 30;

function groups(exercise: Exercise): string[] {
  const dose = exercise.dose;
  if (dose.kind === 'hold' && dose.positions?.length) return dose.positions;
  if (dose.kind === 'reps' && dose.phases?.length) return dose.phases;
  if (dose.sides === 'both') return ['Left', 'Right'];
  if (dose.sides === 'affected') return ['Affected side'];
  return [''];
}

function pushWork(steps: Step[], exercise: Exercise, group: string, set: number, n: number): void {
  const dose = exercise.dose;
  const total = dose.kind === 'hold' ? dose.sets : dose.reps;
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

function pushRest(steps: Step[], exercise: Exercise, detail: string): void {
  steps.push({
    exerciseId: exercise.id,
    title: exercise.title,
    instruction: 'Stay easy. Shake out if you need to. Next set starts after this pause.',
    form: 'Breathe. Shoulders heavy. No forcing.',
    detail,
    seconds: REST_SECONDS,
    pose: exercise.pose,
    rest: true,
  });
}

/** Left then right with no rest between sides — the idle side recovers while the other works. */
function expandBothSides(exercise: Exercise): Step[] {
  const dose = exercise.dose;
  const steps: Step[] = [];
  const sides = ['Left', 'Right'];

  for (let set = 1; set <= dose.sets; set++) {
    for (const side of sides) {
      const count = dose.kind === 'hold' ? 1 : dose.reps;
      for (let n = 1; n <= count; n++) {
        pushWork(steps, exercise, side, set, n);
      }
    }
    if (set < dose.sets) {
      pushRest(steps, exercise, `Rest after set ${set} of ${dose.sets}`);
    }
  }
  return steps;
}

export function expandExercise(exercise: Exercise): Step[] {
  if (exercise.dose.sides === 'both') return expandBothSides(exercise);

  const dose = exercise.dose;
  const steps: Step[] = [];
  const groupList = groups(exercise);
  groupList.forEach((group, groupIndex) => {
    for (let set = 1; set <= dose.sets; set++) {
      const count = dose.kind === 'hold' ? 1 : dose.reps;
      for (let n = 1; n <= count; n++) {
        pushWork(steps, exercise, group, set, n);
      }

      const lastGroup = groupIndex === groupList.length - 1;
      const lastSet = set === dose.sets;
      if (!lastGroup || !lastSet) {
        const restDetail = [
          group,
          dose.sets > 1 ? `Rest after set ${set} of ${dose.sets}` : 'Rest',
        ]
          .filter(Boolean)
          .join(' · ');
        pushRest(steps, exercise, restDetail);
      }
    }
  });
  return steps;
}
