import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Muted, Screen, Title } from '@/components/ui';
import { useForegroundSync } from '@/hooks/useForegroundSync';
import { useKeepScreenAwake } from '@/hooks/useKeepScreenAwake';
import { ORTHOTIC } from '@/model/orthotic';
import { nextOrthoticMinutes } from '@/model/progress';
import { useProgress } from '@/progress/store';
import { theme } from '@/theme';

function remainingSeconds(endsAt: number | null): number {
  if (endsAt == null) return 0;
  return Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
}

export default function OrthoticScreen() {
  useKeepScreenAwake();

  const { state, finishOrthotic } = useProgress();
  const minutes = nextOrthoticMinutes(state.orthoticUses.length);
  const [left, setLeft] = useState(minutes * 60);
  const [running, setRunning] = useState(true);
  const endsAtRef = useRef<number | null>(Date.now() + minutes * 60 * 1000);
  const runningRef = useRef(true);
  const syncRef = useRef(() => {});

  useEffect(() => {
    runningRef.current = running;
  }, [running]);

  syncRef.current = () => {
    if (!runningRef.current || endsAtRef.current == null) return;
    setLeft(remainingSeconds(endsAtRef.current));
  };

  useEffect(() => {
    const timer = setInterval(() => syncRef.current(), 250);
    return () => clearInterval(timer);
  }, []);

  useForegroundSync(() => syncRef.current());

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

  const clock = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <Screen>
        <Title>{ORTHOTIC.title}</Title>
        <Muted>{ORTHOTIC.setup}</Muted>
        <Muted>{ORTHOTIC.stop}</Muted>
        <Text style={{ color: theme.text, fontSize: 72, textAlign: 'center', fontVariant: ['tabular-nums'] }}>{clock}</Text>
        <Button label={running ? 'Pause' : 'Resume'} quiet onPress={toggleRunning} />
        <Button
          label="Finish"
          onPress={() => {
            if (left === 0) finishOrthotic(minutes);
            router.back();
          }}
        />
        <Muted>{left === 0 ? 'This use will be saved.' : 'Leaving early does not count as a use.'}</Muted>
      </Screen>
    </SafeAreaView>
  );
}
