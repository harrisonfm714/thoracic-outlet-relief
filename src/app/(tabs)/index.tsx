import { router } from 'expo-router';
import { ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Card, Muted, Title } from '@/components/ui';
import { ORTHOTIC } from '@/model/orthotic';
import { dailyExercises, dayTrack, dayTrackLabel, exerciseMinutes } from '@/model/plan';
import { dateKey, levelLabel, offeredLevel, orthoticLeft, recentRatings, streak, nextOrthoticMinutes } from '@/model/progress';
import { useProgress } from '@/progress/store';
import { theme } from '@/theme';

export default function TodayScreen() {
  const { ready, state, acceptOffer, declineOffer } = useProgress();
  if (!ready) return null;
  const today = dateKey(new Date());
  const track = dayTrack(today);
  const plan = dailyExercises(today, state.activeLevel);
  const minutes = exerciseMinutes(plan);
  const days = streak(state.completions.map((item) => item.date), today);
  const offer = offeredLevel(state);
  const left = orthoticLeft(state.orthoticUses, new Date());
  const minutesNext = nextOrthoticMinutes(state.orthoticUses.length);
  const ratings = recentRatings(state);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <ScrollView contentContainerStyle={{ padding: 24, gap: 16 }}>
        <Muted>{`${levelLabel(state.activeLevel)} · ${dayTrackLabel(track)}`}</Muted>
        <Title>{days === 1 ? '1 day streak' : `${days} day streak`}</Title>
        <Card>
          <Text style={{ color: theme.text, fontSize: 20 }}>Today · {dayTrackLabel(track)}</Text>
          <Muted>{`About ${minutes} minutes · pec + short neck daily; other stretches and wall / raises / push-ups alternate; strength matches your level`}</Muted>
          {plan.map((item) => (
            <Text key={item.id} style={{ color: theme.text, fontSize: 16 }}>{item.title}</Text>
          ))}
        </Card>
        <Button label="Start today's session" onPress={() => router.push({ pathname: '/session', params: { track: 'daily' } })} />
        {offer ? (
          <Card>
            <Text style={{ color: theme.text, fontSize: 18 }}>{`Move to ${levelLabel(offer)}?`}</Text>
            <Muted>
              {ratings.length
                ? `Recent ratings: ${ratings.join(', ')}. Move up only if the current work has felt controlled.`
                : 'No ratings logged. Move up only if the current work has felt controlled.'}
            </Muted>
            <Button label={`Try ${levelLabel(offer)}`} onPress={acceptOffer} />
            <Button label={`Stay on ${levelLabel(state.activeLevel)}`} quiet onPress={declineOffer} />
          </Card>
        ) : null}
        <Card>
          <Text style={{ color: theme.text, fontSize: 18 }}>Lower back, when you want it</Text>
          <Muted>{state.lowerBackDate ? `Last finished ${state.lowerBackDate}` : 'Not finished yet'}</Muted>
          <Button label="Start lower back" quiet onPress={() => router.push({ pathname: '/session', params: { track: 'lower' } })} />
        </Card>
        <Card>
          <Text style={{ color: theme.text, fontSize: 18 }}>{ORTHOTIC.title}</Text>
          <Muted>{left === 0 ? 'Done until next week' : `${minutesNext} minutes · ${left} uses left this week`}</Muted>
          <Muted>{ORTHOTIC.setup}</Muted>
          <Muted>{ORTHOTIC.stop}</Muted>
          {left > 0 ? <Button label="Start orthotic" quiet onPress={() => router.push('/orthotic')} /> : null}
        </Card>
        <Muted>Stop if pain, numbness, or symptoms increase, and check with your clinician.</Muted>
      </ScrollView>
    </SafeAreaView>
  );
}
