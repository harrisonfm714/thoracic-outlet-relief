import assert from 'node:assert/strict';
import test from 'node:test';

import { expandExercise } from '../src/model/expand.ts';
import { exerciseById, exercises } from '../src/model/exercises.ts';
import { dayTrack } from '../src/model/cadence.ts';
import { focusChips, todayCompleted, totalSessions, trackProfile, weekDays } from '../src/model/home.ts';
import { lowerBackSteps, neckCareSteps, dailyExercises, flyerExercisesScheduledAtLevel } from '../src/model/plan.ts';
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

test('neck rotation is twelve holds of 30 seconds with rests between sets', () => {
  const steps = expandExercise(exerciseById('neck-rotation')!);
  const work = steps.filter((step) => !step.rest);
  const rests = steps.filter((step) => step.rest);
  assert.equal(work.length, 6);
  assert.ok(work.every((step) => step.seconds === 30));
  assert.ok(rests.length > 0);
  assert.ok(rests.every((step) => step.seconds === 30));
});

test('both-side moves go left then right with no rest between sides', () => {
  const steps = expandExercise(exerciseById('levator')!);
  const labels = steps.map((step) => `${step.rest ? 'rest' : 'work'}:${step.detail}`);
  assert.deepEqual(labels, [
    'work:Left · hold 1 of 2',
    'work:Right · hold 1 of 2',
    'rest:Rest after set 1 of 2',
    'work:Left · hold 2 of 2',
    'work:Right · hold 2 of 2',
  ]);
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
  assert.ok(middle.length >= 5);
  assert.equal(middle.includes('couch'), false);
  assert.equal(middle.includes('neck-rotation') && middle.includes('levator'), false);
});

test('Day A and Day B alternate and cover scheduled flyer moves together', () => {
  assert.notEqual(dayTrack('2026-12-08'), dayTrack('2026-12-09'));
  const levels: Level[] = ['beginner', 'intermediate', 'advanced'];
  for (const level of levels) {
    const required = new Set(flyerExercisesScheduledAtLevel(level).map((item) => item.id));
    const dayA = new Set(dailyExercises('2026-12-08', level).map((item) => item.id));
    const dayB = new Set(dailyExercises('2026-12-09', level).map((item) => item.id));
    assert.equal(dayA.has('neck-rotation') && dayA.has('levator'), false);
    assert.equal(dayB.has('neck-rotation') && dayB.has('levator'), false);
    const seen = new Set([...dayA, ...dayB]);
    for (const id of required) {
      assert.equal(seen.has(id), true, `${id} missing from ${level} Day A+B`);
    }
  }
  assert.ok(exercises.some((item) => item.id === 'band-ir'));
  assert.ok(exercises.some((item) => item.id === 'lb-rotation'));
});

test('wall slides, raises, and push-ups spread across Day A and Day B', () => {
  const dayA = new Set(dailyExercises('2026-12-09', 'beginner').map((item) => item.id));
  const dayB = new Set(dailyExercises('2026-12-08', 'beginner').map((item) => item.id));
  assert.equal(dayTrack('2026-12-09'), 'a');
  assert.equal(dayTrack('2026-12-08'), 'b');
  assert.ok(dayA.has('wall-b'));
  assert.ok(dayA.has('w-raises'));
  assert.equal(dayA.has('scap-wall'), false);
  assert.ok(dayB.has('scap-wall'));
  assert.equal(dayB.has('wall-b'), false);
  assert.equal(dayB.has('w-raises'), false);
});

test('pec stays daily; overlapping stretches alternate under a 30-minute cap', () => {
  const dayA = new Set(dailyExercises('2026-12-09', 'beginner').map((item) => item.id));
  const dayB = new Set(dailyExercises('2026-12-08', 'beginner').map((item) => item.id));
  assert.ok(dayA.has('pec') && dayB.has('pec'));
  assert.ok(dayA.has('suboccipital') && dayB.has('suboccipital'));
  assert.ok(dayA.has('neck-rotation'));
  assert.ok(dayA.has('lb-rotation'));
  assert.ok(dayA.has('open-book'));
  assert.equal(dayA.has('levator'), false);
  assert.equal(dayA.has('scalene'), false);
  assert.equal(dayA.has('lumbar'), false);
  assert.equal(dayA.has('thread-needle'), false);
  assert.ok(dayB.has('levator'));
  assert.ok(dayB.has('scalene'));
  assert.ok(dayB.has('lumbar'));
  assert.ok(dayB.has('thread-needle'));
  assert.equal(dayB.has('neck-rotation'), false);
  assert.equal(dayB.has('lb-rotation'), false);
  assert.equal(dayB.has('open-book'), false);
});

test('timed Day A and Day B sessions stay under 30 minutes', () => {
  const dates = ['2026-12-09', '2026-12-08'];
  const levels: Level[] = ['beginner', 'intermediate', 'advanced'];
  for (const level of levels) {
    for (const date of dates) {
      const plan = dailyExercises(date, level);
      const work = plan.flatMap((item) => expandExercise(item)).reduce((sum, step) => sum + step.seconds, 0);
      const between = Math.max(0, plan.length - 1) * 5;
      assert.ok((work + between) / 60 <= 30, `${level} ${date} is over 30 minutes`);
    }
  }
});

test('impingement strength progresses exclusively by level', () => {
  const beginner = new Set([
    ...dailyExercises('2026-12-08', 'beginner'),
    ...dailyExercises('2026-12-09', 'beginner'),
  ].map((item) => item.id));
  assert.ok(beginner.has('scap-squeeze'));
  assert.equal(beginner.has('band-er'), false);
  assert.equal(beginner.has('prone'), false);
  assert.ok(beginner.has('wall-b'));

  const intermediate = new Set([
    ...dailyExercises('2026-12-08', 'intermediate'),
    ...dailyExercises('2026-12-09', 'intermediate'),
  ].map((item) => item.id));
  assert.ok(intermediate.has('band-er'));
  assert.ok(intermediate.has('band-pull'));
  assert.ok(intermediate.has('band-ir'));
  assert.equal(intermediate.has('scap-squeeze'), false);
  assert.equal(intermediate.has('prone'), false);
  assert.ok(intermediate.has('wall-i'));
  assert.equal(intermediate.has('wall-angels'), false);

  const advanced = new Set([
    ...dailyExercises('2026-12-08', 'advanced'),
    ...dailyExercises('2026-12-09', 'advanced'),
  ].map((item) => item.id));
  assert.ok(advanced.has('prone'));
  assert.ok(advanced.has('wall-angels'));
  assert.ok(advanced.has('plank-protract'));
  assert.ok(advanced.has('wty-raises'));
  assert.equal(advanced.has('scap-squeeze'), false);
  assert.equal(advanced.has('band-er'), false);
  assert.equal(advanced.has('wall-b'), false);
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

test('advanced day uses the harder family steps across Day A and Day B', () => {
  const dayA = dailyExercises('2026-12-09', 'advanced').map((item) => item.id);
  const dayB = dailyExercises('2026-12-08', 'advanced').map((item) => item.id);
  assert.ok(dayA.includes('wall-angels'));
  assert.ok(dayA.includes('wty-raises'));
  assert.ok(dayB.includes('plank-protract'));
  assert.equal(dayA.includes('wall-b'), false);
  assert.equal(dayB.includes('scap-wall'), false);
});

test('lower back order is fixed', () => {
  const titles = [...new Set(lowerBackSteps().map((step) => step.title))];
  assert.deepEqual(titles, [
    'Couch stretch',
    'Frog stretch',
    'Pigeon',
    'Deep squat',
    'Hamstring stretch',
    'Lat stretch',
    'Forearm and wrist stretch',
    'Hyperextensions',
    'Ab-wheel rollouts',
    'Hanging leg raises',
  ]);
});

test('neck isometrics return in Intermediate+ daily sessions and stay optional with the orthotic', () => {
  const titles = [...new Set(neckCareSteps().map((step) => step.title))];
  assert.deepEqual(titles, [
    'Isometric neck extension',
    'Isometric neck lateral extension',
    'Isometric neck flexion',
  ]);
  const beginner = new Set([
    ...dailyExercises('2026-12-08', 'beginner'),
    ...dailyExercises('2026-12-09', 'beginner'),
  ].map((item) => item.id));
  assert.equal(beginner.has('iso-extension'), false);
  const dayA = dailyExercises('2026-12-09', 'intermediate').map((item) => item.id);
  const dayB = dailyExercises('2026-12-08', 'intermediate').map((item) => item.id);
  assert.ok(dayA.includes('iso-extension'));
  assert.equal(dayA.includes('iso-lateral') || dayA.includes('iso-flexion'), false);
  assert.ok(dayB.includes('iso-lateral'));
  assert.ok(dayB.includes('iso-flexion'));
  assert.equal(dayB.includes('iso-extension'), false);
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

test('home snapshot helpers summarize progress and day profiles', () => {
  let state = emptyProgress();
  state = recordDaily(state, '2026-12-08');
  state = recordDaily(state, '2026-12-09');
  assert.equal(totalSessions(state), 2);
  assert.equal(todayCompleted(state, '2026-12-09'), true);
  assert.equal(todayCompleted(state, '2026-12-10'), false);
  const week = weekDays(state.completions, new Date(2026, 11, 9));
  assert.equal(week.length, 7);
  assert.ok(week.some((day) => day.done));
  const dayA = trackProfile('beginner', 'a');
  const dayB = trackProfile('beginner', 'b');
  assert.ok(dayA.minutes <= 30 && dayB.minutes <= 30);
  assert.ok(dayA.highlights.includes('Neck'));
  assert.ok(dayB.highlights.includes('Neck'));
  assert.ok(focusChips(dailyExercises('2026-12-09', 'beginner')).includes('Pec'));
});
