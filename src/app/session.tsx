import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Platform, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Pose } from '@/components/pose';
import { Button, Muted, Screen, Title } from '@/components/ui';
import { dailySteps, lowerBackSteps } from '@/model/plan';
import { dateKey } from '@/model/progress';
import type { Step } from '@/model/types';
import { useProgress } from '@/progress/store';
import { theme } from '@/theme';

export default function SessionScreen() {
  const { track } = useLocalSearchParams<{ track?: string }>();
  const lower = track === 'lower';
  const { state } = useProgress();
  const steps: Step[] = lower ? lowerBackSteps() : dailySteps(dateKey(new Date()), state.activeLevel);
  const [index, setIndex] = useState(0);
  const [left, setLeft] = useState(steps[0]?.seconds ?? 0);
  const [running, setRunning] = useState(true);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const indexRef = useRef(index);
  const runningRef = useRef(running);
  const armed = useRef(true);
  const autoRef = useRef(state.autoAdvance);
  const pending = useRef<ReturnType<typeof setTimeout> | null>(null);
  indexRef.current = index;
  runningRef.current = running;
  autoRef.current = state.autoAdvance;
  const step = steps[index];
  const exerciseCount = new Set(steps.map((item) => item.exerciseId)).size;
  const exerciseNumber = new Set(steps.slice(0, index + 1).map((item) => item.exerciseId)).size;

  function clearPending() {
    if (pending.current) {
      clearTimeout(pending.current);
      pending.current = null;
    }
  }

  function advance(from: number) {
    clearPending();
    if (from !== indexRef.current) return;
    if (from >= steps.length - 1) {
      router.replace({ pathname: '/complete', params: { track: lower ? 'lower' : 'daily' } });
      return;
    }
    const next = steps[from + 1];
    armed.current = true;
    setIndex(from + 1);
    setLeft(next.seconds);
    setRunning(true);
  }

  useEffect(() => {
    const timer = setInterval(() => {
      if (!runningRef.current) return;
      setLeft((current) => {
        if (current > 1) return current - 1;
        if (armed.current) {
          armed.current = false;
          if (Platform.OS !== 'web') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          if (autoRef.current) {
            const from = indexRef.current;
            pending.current = setTimeout(() => advance(from), 400);
          }
        }
        return 0;
      });
    }, 1000);
    return () => {
      clearInterval(timer);
      clearPending();
    };
  }, [steps.length]);

  function skipExercise() {
    clearPending();
    const id = steps[index].exerciseId;
    const nextIndex = steps.findIndex((item, itemIndex) => itemIndex > index && item.exerciseId !== id);
    if (nextIndex === -1) {
      router.replace({ pathname: '/complete', params: { track: lower ? 'lower' : 'daily' } });
      return;
    }
    armed.current = true;
    setIndex(nextIndex);
    setLeft(steps[nextIndex].seconds);
    setRunning(true);
  }

  if (!step) return null;
  const clock = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <Screen>
        <Muted>{`Exercise ${exerciseNumber} of ${exerciseCount}`}</Muted>
        <Title>{step.title}</Title>
        <Muted>{step.instruction}</Muted>
        <Muted>{step.form}</Muted>
        <Pose name={step.pose} />
        <Muted>{step.detail}</Muted>
        <Text style={{ color: theme.text, fontSize: 72, fontVariant: ['tabular-nums'], textAlign: 'center' }}>{clock}</Text>
        <Button label={running ? 'Pause' : 'Resume'} quiet onPress={() => setRunning((value) => !value)} />
        <Button label="Next" onPress={() => advance(index)} />
        <Button label="Skip" quiet onPress={skipExercise} />
        {confirmLeave ? (
          <Button label="Leave without saving" quiet onPress={() => router.back()} />
        ) : (
          <Button label="Close" quiet onPress={() => setConfirmLeave(true)} />
        )}
      </Screen>
    </SafeAreaView>
  );
}
