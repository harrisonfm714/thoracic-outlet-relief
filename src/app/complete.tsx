import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Muted, Screen, Title } from '@/components/ui';
import type { Rating } from '@/model/types';
import { useProgress } from '@/progress/store';
import { theme } from '@/theme';

export default function CompleteScreen() {
  const { track } = useLocalSearchParams<{ track?: string }>();
  const optional = track === 'lower' || track === 'neck';
  const { completeDaily, finishLowerBack, finishNeckCare } = useProgress();
  const [rating, setRating] = useState<Rating | undefined>();
  const [saved, setSaved] = useState(false);

  function done() {
    if (!saved) {
      if (track === 'lower') finishLowerBack();
      else if (track === 'neck') finishNeckCare();
      else completeDaily(rating);
      setSaved(true);
    }
    router.replace('/');
  }

  const title =
    track === 'lower'
      ? 'Lower back session complete'
      : track === 'neck'
        ? 'Neck care complete'
        : 'Session complete';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <Screen>
        <Title>{title}</Title>
        {optional ? null : (
          <>
            <Muted>How did it feel?</Muted>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {([1, 2, 3, 4, 5] as Rating[]).map((value) => (
                <Pressable key={value} onPress={() => setRating(value)} style={{ padding: 12 }}>
                  <Text style={{ color: rating === value ? theme.accent : theme.text, fontSize: 24 }}>{value}</Text>
                </Pressable>
              ))}
            </View>
          </>
        )}
        <Button label="Done" onPress={done} />
        <Muted>Stop if pain, numbness, or symptoms increase, and check with your clinician.</Muted>
      </Screen>
    </SafeAreaView>
  );
}
