import assert from 'node:assert/strict';
import test from 'node:test';

import { expandExercise } from '../src/model/expand.ts';
import { exerciseById, exercises } from '../src/model/exercises.ts';
import { lowerBackSteps, dailyExercises, flyerExercisesForLevel } from '../src/model/plan.ts';
import { movementPhase } from '../src/model/phase.ts';
import type { Level } from '../src/model/types.ts';
import {
  acceptLevel,
  declineLevel,
  emptyProgress,
  nextOrthoticMinutes,
  offeredLevel,
  orthoticLeft,
  recordDaily,
  streak,
} from '../src/model/progress.ts';

test('neck rotation is forty holds of 30 seconds with rests between sets', () => {
  const steps = expandExercise(exerciseById('neck-rotation')!);
  const work = steps.filter((step) => !step.rest);
  const rests = steps.filter((step) => step.rest);
  assert.equal(work.length, 40);
  assert.ok(work.every((step) => step.seconds === 30));
  assert.ok(rests.length > 0);
  assert.ok(rests.every((step) => step.seconds === 30));
});

test('ulnar glide is fifteen 10-second reps with rests between sets', () => {
  const steps = expandExercise(exerciseById('ulnar')!);
  const work = steps.filter((step) => !step.rest);
  const rests = steps.filter((step) => step.rest);
  assert.equal(work.length, 15);
  assert.ok(work.every((step) => step.seconds === 10));
  assert.equal(rests.length, 2);
  assert.ok(rests.every((step) => step.seconds === 30));
});

test('banded external rotation uses 3-second pauses and rests between sets', () => {
  const steps = expandExercise(exerciseById('band-er')!);
  const work = steps.filter((step) => !step.rest);
  const rests = steps.filter((step) => step.rest);
  assert.equal(work.length, 30);
  assert.ok(work.every((step) => step.seconds === 3));
  assert.equal(rests.length, 2);
});

test('a daily plan is stable and stays in bounds', () => {
  const first = dailyExercises('2026-12-08', 'beginner').map((item) => item.id);
  const second = dailyExercises('2026-12-08', 'beginner').map((item) => item.id);
  assert.deepEqual(first, second);
  assert.equal(first[0], 'breath');
  assert.equal(first.at(-1), 'ulnar');
  const middle = first.slice(1, -1);
  assert.ok(middle.length >= 6);
  assert.ok(middle.includes('wall-b'));
  assert.ok(middle.includes('scap-wall'));
  assert.ok(middle.includes('w-raises'));
  assert.equal(middle.includes('band-ir'), false);
  assert.equal(middle.includes('couch'), false);
  assert.equal(middle.includes('neck-rotation') && middle.includes('levator'), false);
});

test('flyer sheet exercises appear across the daily rotation', () => {
  const levels: Level[] = ['beginner', 'intermediate', 'advanced'];
  for (const level of levels) {
    const required = new Set(flyerExercisesForLevel(level).map((item) => item.id));
    assert.equal(required.has('band-ir'), false);
    const seen = new Set<string>();
    for (let day = 1; day <= 28; day++) {
      const date = `2026-12-${String(day).padStart(2, '0')}`;
      for (const item of dailyExercises(date, level)) seen.add(item.id);
    }
    for (const id of required) {
      assert.equal(seen.has(id), true, `${id} missing from ${level} rotation`);
    }
  }
  assert.equal(
    exercises.some((item) => item.id === 'band-ir' && item.daily === 'exclude'),
    true,
  );
});

test('daily plan moves stretch before mobility before strength', () => {
  const plan = dailyExercises('2026-12-08', 'beginner');
  assert.equal(plan[0]?.id, 'breath');
  assert.equal(plan.at(-1)?.id, 'ulnar');
  const middle = plan.slice(1, -1);
  const ranks = middle.map((item) => {
    const phase = movementPhase(item);
    return phase === 'stretch' ? 1 : phase === 'mobility' ? 2 : 3;
  });
  for (let i = 1; i < ranks.length; i++) assert.ok(ranks[i]! >= ranks[i - 1]!);
});

test('advanced day uses the harder family steps', () => {
  const ids = dailyExercises('2026-12-08', 'advanced').map((item) => item.id);
  assert.ok(ids.includes('wall-angels'));
  assert.ok(ids.includes('plank-protract'));
  assert.ok(ids.includes('wty-raises'));
  assert.equal(ids.includes('wall-b'), false);
});

test('lower back order is fixed', () => {
  const titles = [...new Set(lowerBackSteps().map((step) => step.title))];
  assert.deepEqual(titles, [
    'Couch stretch',
    'Frog stretch',
    'Pigeon',
    'Hyperextensions',
    'Ab-wheel rollouts',
    'Hanging leg raises',
  ]);
});

test('level changes only when accepted', () => {
  let state = emptyProgress();
  for (let i = 0; i < 9; i++) state = recordDaily(state, `2026-12-${String(i + 1).padStart(2, '0')}`);
  assert.equal(offeredLevel(state), null);
  state = recordDaily(state, '2026-12-10');
  assert.equal(offeredLevel(state), 'intermediate');
  const stayed = declineLevel(state);
  assert.equal(stayed.activeLevel, 'beginner');
  assert.equal(offeredLevel(stayed), null);
  let again = stayed;
  for (let i = 0; i < 7; i++) again = recordDaily(again, `2026-11-${String(i + 1).padStart(2, '0')}`);
  assert.equal(offeredLevel(again), 'intermediate');
  const moved = acceptLevel(state);
  assert.equal(moved.activeLevel, 'intermediate');
  assert.equal(offeredLevel(moved), null);
});

test('streak counts consecutive days and resets after a gap', () => {
  assert.equal(streak(['2026-12-05', '2026-12-06'], '2026-12-08'), 0);
  assert.equal(streak(['2026-12-06', '2026-12-07', '2026-12-08'], '2026-12-08'), 3);
  assert.equal(streak(['2026-12-07'], '2026-12-08'), 1);
});

test('orthotic duration and weekly cap', () => {
  assert.equal(nextOrthoticMinutes(0), 2);
  assert.equal(nextOrthoticMinutes(13), 15);
  assert.equal(nextOrthoticMinutes(20), 15);
  const monday = new Date(2026, 11, 7);
  assert.equal(orthoticLeft([], monday), 3);
  assert.equal(orthoticLeft([{ date: '2026-12-07' }, { date: '2026-12-08' }, { date: '2026-12-09' }], monday), 0);
  assert.equal(orthoticLeft([{ date: '2026-11-30' }], monday), 3);
});
