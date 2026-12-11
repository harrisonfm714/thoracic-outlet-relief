import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { playCompleteChime } from '@/audio/completeChime';
import { Pose } from '@/components/pose';
import { Button, Muted, Screen, Title } from '@/components/ui';
import { useForegroundSync } from '@/hooks/useForegroundSync';
import { useKeepScreenAwake } from '@/hooks/useKeepScreenAwake';
import { dailySteps, lowerBackSteps, neckCareSteps } from '@/model/plan';
import { dateKey } from '@/model/progress';
import type { Step } from '@/model/types';
import { useProgress } from '@/progress/store';
import { theme } from '@/theme';

const BETWEEN_SECONDS = 5;

type BetweenState = {
  finishedTitle: string;
  finishedNumber: number;
  totalExercises: number;
  nextTitle?: string;
};

function isExerciseComplete(from: number, list: Step[]): boolean {
  if (from >= list.length - 1) return true;
  return list[from].exerciseId !== list[from + 1].exerciseId;
}

function sessionTrack(track?: string): 'daily' | 'lower' | 'neck' {
  if (track === 'lower') return 'lower';
  if (track === 'neck') return 'neck';
  return 'daily';
}

function stepsForTrack(track: 'daily' | 'lower' | 'neck', level: Parameters<typeof dailySteps>[1]): Step[] {
  if (track === 'lower') return lowerBackSteps();
  if (track === 'neck') return neckCareSteps();
  return dailySteps(dateKey(new Date()), level);
}

function remainingSeconds(endsAt: number | null): number {
  if (endsAt == null) return 0;
  return Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
}

export default function SessionScreen() {
  useKeepScreenAwake();

  const { track } = useLocalSearchParams<{ track?: string }>();
  const session = sessionTrack(track);
  const { state } = useProgress();
  const steps: Step[] = stepsForTrack(session, state.activeLevel);
  const [index, setIndex] = useState(0);
  const [left, setLeft] = useState(steps[0]?.seconds ?? 0);
  const [running, setRunning] = useState(true);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [between, setBetween] = useState<BetweenState | null>(null);
  const [betweenLeft, setBetweenLeft] = useState(BETWEEN_SECONDS);

  const indexRef = useRef(0);
  const runningRef = useRef(true);
  const betweenActiveRef = useRef(false);
  const armed = useRef(true);
  const betweenArmed = useRef(false);
  const autoRef = useRef(state.autoAdvance);
  const pending = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stepsRef = useRef(steps);
  const sessionRef = useRef(session);
  const endsAtRef = useRef<number | null>(Date.now() + (steps[0]?.seconds ?? 0) * 1000);
  const betweenEndsAtRef = useRef<number | null>(null);
  const syncRef = useRef(() => {});

  useEffect(() => {
    indexRef.current = index;
  }, [index]);

  useEffect(() => {
    runningRef.current = running;
  }, [running]);

  useEffect(() => {
    betweenActiveRef.current = between !== null;
  }, [between]);

  useEffect(() => {
    autoRef.current = state.autoAdvance;
  }, [state.autoAdvance]);

  useEffect(() => {
    stepsRef.current = steps;
  }, [steps]);

  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  const step = steps[index];
  const exerciseCount = new Set(steps.map((item) => item.exerciseId)).size;
  const exerciseNumber = new Set(steps.slice(0, index + 1).map((item) => item.exerciseId)).size;

  function clearPending() {
    if (pending.current) {
      clearTimeout(pending.current);
      pending.current = null;
    }
  }

  function armStep(seconds: number) {
    endsAtRef.current = Date.now() + seconds * 1000;
    setLeft(seconds);
  }

  function goToNextStep(from: number) {
    clearPending();
    const list = stepsRef.current;
    if (from !== indexRef.current) return;
    if (from >= list.length - 1) {
      router.replace({ pathname: '/complete', params: { track: sessionRef.current } });
      return;
    }
    const next = list[from + 1];
    armed.current = true;
    betweenEndsAtRef.current = null;
    setBetween(null);
    setIndex(from + 1);
    armStep(next.seconds);
    setRunning(true);
  }

  function openBetween(from: number) {
    const list = stepsRef.current;
    const finishedIds = new Set(list.slice(0, from + 1).map((item) => item.exerciseId));
    const total = new Set(list.map((item) => item.exerciseId)).size;
    const next = from < list.length - 1 ? list[from + 1] : undefined;
    endsAtRef.current = null;
    setRunning(false);
    betweenArmed.current = true;
    betweenEndsAtRef.current = Date.now() + BETWEEN_SECONDS * 1000;
    setBetween({
      finishedTitle: list[from].title,
      finishedNumber: finishedIds.size,
      totalExercises: total,
      nextTitle: next?.title,
    });
    setBetweenLeft(BETWEEN_SECONDS);
    if (Platform.OS !== 'web') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    void playCompleteChime();
  }

  function finishStep(from: number) {
    clearPending();
    if (from !== indexRef.current) return;
    if (betweenActiveRef.current) return;
    if (isExerciseComplete(from, stepsRef.current)) {
      openBetween(from);
      return;
    }
    goToNextStep(from);
  }

  function leaveBetween() {
    goToNextStep(indexRef.current);
  }

  function toggleRunning() {
    if (runningRef.current) {
      if (endsAtRef.current != null) setLeft(remainingSeconds(endsAtRef.current));
      endsAtRef.current = null;
      setRunning(false);
      return;
    }
    setLeft((current) => {
      endsAtRef.current = Date.now() + current * 1000;
      return current;
    });
    setRunning(true);
  }

  syncRef.current = () => {
    if (betweenActiveRef.current) {
      const next = remainingSeconds(betweenEndsAtRef.current);
      setBetweenLeft(next);
      if (next === 0 && betweenArmed.current) {
        betweenArmed.current = false;
        pending.current = setTimeout(() => {
          goToNextStep(indexRef.current);
        }, 40);
      }
      return;
    }
    if (!runningRef.current || endsAtRef.current == null) return;
    const next = remainingSeconds(endsAtRef.current);
    setLeft(next);
    if (next > 0 || !armed.current) return;
    armed.current = false;
    if (Platform.OS !== 'web') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (!autoRef.current) return;
    const from = indexRef.current;
    pending.current = setTimeout(() => {
      if (from !== indexRef.current || betweenActiveRef.current) return;
      if (isExerciseComplete(from, stepsRef.current)) openBetween(from);
      else goToNextStep(from);
    }, 400);
  };

  useEffect(() => {
    const timer = setInterval(() => syncRef.current(), 250);
    return () => {
      clearInterval(timer);
      if (pending.current) {
        clearTimeout(pending.current);
        pending.current = null;
      }
    };
  }, []);

  useForegroundSync(() => syncRef.current());

  function skipExercise() {
    clearPending();
    const list = stepsRef.current;
    const id = list[indexRef.current].exerciseId;
    let lastOfExercise = indexRef.current;
    for (let i = indexRef.current; i < list.length; i++) {
      if (list[i].exerciseId !== id) break;
      lastOfExercise = i;
    }
    setIndex(lastOfExercise);
    indexRef.current = lastOfExercise;
    openBetween(lastOfExercise);
  }

  if (!step) return null;

  if (between) {
    const progress = between.finishedNumber / between.totalExercises;
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
        <Screen>
          <Muted>Day progress</Muted>
          <Title>Well done</Title>
          <Muted>{`${between.finishedTitle} finished`}</Muted>
          <View
            style={{
              height: 12,
              borderRadius: 999,
              backgroundColor: theme.line,
              overflow: 'hidden',
            }}
          >
            <View
              style={{
                width: `${Math.round(progress * 100)}%`,
                height: '100%',
                backgroundColor: theme.accent,
              }}
            />
          </View>
          <Text style={{ color: theme.text, fontSize: 22, textAlign: 'center' }}>
            {`${between.finishedNumber} of ${between.totalExercises} movements`}
          </Text>
          <Muted>{between.nextTitle ? `Next: ${between.nextTitle}` : 'Session complete next'}</Muted>
          <Text
            style={{
              color: theme.text,
              fontSize: 64,
              fontVariant: ['tabular-nums'],
              textAlign: 'center',
            }}
          >
            {betweenLeft}
          </Text>
          <Button label={between.nextTitle ? 'Continue' : 'Finish'} onPress={leaveBetween} />
        </Screen>
      </SafeAreaView>
    );
  }

  const clock = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <Screen>
        <Muted>{`Exercise ${exerciseNumber} of ${exerciseCount}`}</Muted>
        <Title>{step.rest ? 'Rest' : step.title}</Title>
        <Muted>{step.rest ? `${step.title} · 30 second pause` : step.instruction}</Muted>
        {step.rest ? null : <Muted>{step.form}</Muted>}
        <Pose name={step.pose} />
        <Muted>{step.detail}</Muted>
        {step.rest ? <Muted>{step.instruction}</Muted> : null}
        <Text style={{ color: theme.text, fontSize: 72, fontVariant: ['tabular-nums'], textAlign: 'center' }}>{clock}</Text>
        <Button label={running ? 'Pause' : 'Resume'} quiet onPress={toggleRunning} />
        <Button
          label={step.rest ? 'Skip rest' : 'Next'}
          onPress={() => {
            if (left > 0) armed.current = false;
            endsAtRef.current = null;
            finishStep(index);
          }}
        />
        <Button label="Skip exercise" quiet onPress={skipExercise} />
        {confirmLeave ? (
          <Button label="Leave without saving" quiet onPress={() => router.back()} />
        ) : (
          <Button label="Close" quiet onPress={() => setConfirmLeave(true)} />
        )}
      </Screen>
    </SafeAreaView>
  );
}
