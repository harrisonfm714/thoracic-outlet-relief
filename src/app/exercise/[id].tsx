import { useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Pose } from '@/components/pose';
import { Muted, Screen, Title } from '@/components/ui';
import { exerciseById } from '@/model/exercises';
import { lowerBack } from '@/model/lowerBack';
import { ORTHOTIC } from '@/model/orthotic';
import { levelLabel } from '@/model/progress';
import { theme } from '@/theme';

export default function ExerciseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  if (id === 'orthotic') {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
        <Screen>
          <Title>{ORTHOTIC.title}</Title>
          <Muted>{ORTHOTIC.setup}</Muted>
          <Muted>Start at 2 minutes. Add 1 minute each finished use, up to 15. Up to 3 uses in a week.</Muted>
          <Muted>{ORTHOTIC.stop}</Muted>
        </Screen>
      </SafeAreaView>
    );
  }
  const exercise = exerciseById(id) ?? lowerBack.find((item) => item.id === id);
  if (!exercise) return null;
  const dose = exercise.dose;
  const doseText =
    dose.kind === 'hold'
      ? `${dose.seconds} seconds × ${dose.sets}${dose.sides === 'both' ? ' each side' : ''}`
      : `${dose.reps} reps × ${dose.sets}, ${dose.seconds} seconds each`;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <Screen>
        <Muted>{`${levelLabel(exercise.level)} · ${exercise.source === 'added' ? 'Added for your posture notes' : 'From the care-plan sheets'}`}</Muted>
        <Title>{exercise.title}</Title>
        <Pose name={exercise.pose} />
        <Text style={{ color: theme.text, fontSize: 18, lineHeight: 26 }}>{exercise.instruction}</Text>
        <Muted>{doseText}</Muted>
      </Screen>
    </SafeAreaView>
  );
}
