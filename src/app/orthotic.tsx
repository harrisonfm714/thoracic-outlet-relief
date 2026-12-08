import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Muted, Screen, Title } from '@/components/ui';
import { ORTHOTIC } from '@/model/orthotic';
import { nextOrthoticMinutes } from '@/model/progress';
import { useProgress } from '@/progress/store';
import { theme } from '@/theme';

export default function OrthoticScreen() {
  const { state, finishOrthotic } = useProgress();
  const minutes = nextOrthoticMinutes(state.orthoticUses.length);
  const [left, setLeft] = useState(minutes * 60);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      if (!running) return;
      setLeft((current) => (current > 0 ? current - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [running]);

  const clock = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <Screen>
        <Title>{ORTHOTIC.title}</Title>
        <Muted>{ORTHOTIC.setup}</Muted>
        <Muted>{ORTHOTIC.stop}</Muted>
        <Text style={{ color: theme.text, fontSize: 72, textAlign: 'center', fontVariant: ['tabular-nums'] }}>{clock}</Text>
        <Button label={running ? 'Pause' : 'Resume'} quiet onPress={() => setRunning((value) => !value)} />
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
