import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Card, Muted, Title } from '@/components/ui';
import { ORTHOTIC } from '@/model/orthotic';
import {
  levelProgress,
  sessionsToLevelAsk,
  todayCompleted,
  todayPlan,
  totalSessions,
  trackProfile,
  weekDays,
} from '@/model/home';
import {
  dateKey,
  levelLabel,
  nextLevel,
  nextOrthoticMinutes,
  offeredLevel,
  orthoticLeft,
  recentRatings,
  streak,
} from '@/model/progress';
import { useProgress } from '@/progress/store';
import { theme } from '@/theme';

function Chip({ label }: { label: string }) {
  return (
    <View style={styles.chip}>
      <Text style={styles.chipText}>{label}</Text>
    </View>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export default function TodayScreen() {
  const { ready, state, acceptOffer, declineOffer } = useProgress();
  if (!ready) return null;

  const now = new Date();
  const today = dateKey(now);
  const doneToday = todayCompleted(state, today);
  const days = streak(
    state.completions.map((item) => item.date),
    today,
  );
  const sessions = totalSessions(state);
  const offer = offeredLevel(state);
  const upcoming = nextLevel(state.activeLevel);
  const toAsk = sessionsToLevelAsk(state);
  const progress = levelProgress(state);
  const week = weekDays(state.completions, now);
  const current = todayPlan(state.activeLevel, today);
  const profileA = trackProfile(state.activeLevel, 'a');
  const profileB = trackProfile(state.activeLevel, 'b');
  const orthoticRemaining = orthoticLeft(state.orthoticUses, now);
  const orthoticMinutes = nextOrthoticMinutes(state.orthoticUses.length);
  const ratings = recentRatings(state);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <ScrollView contentContainerStyle={styles.page}>
        <View style={styles.hero}>
          <Muted>{doneToday ? 'Session done for today' : 'Ready when you are'}</Muted>
          <Title>{days === 1 ? '1 day streak' : `${days} day streak`}</Title>
          <Muted>{`${levelLabel(state.activeLevel)} program · ${current.label} today`}</Muted>
        </View>

        <View style={styles.statsRow}>
          <Stat value={String(sessions)} label="Days done" />
          <Stat value={levelLabel(state.activeLevel)} label="Level" />
          <Stat value={days === 0 ? '—' : String(days)} label="Streak" />
        </View>

        <Card>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Level progress</Text>
            <Muted>
              {upcoming
                ? toAsk === 0
                  ? `Ready for ${levelLabel(upcoming)}`
                  : `${toAsk} to check-in`
                : 'Top level'}
            </Muted>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` }]} />
          </View>
          <Muted>
            {upcoming
              ? `Stay consistent on ${levelLabel(state.activeLevel)} before moving up.`
              : 'Keep rating sessions so the work stays controlled.'}
          </Muted>
        </Card>

        <Card>
          <Text style={styles.sectionTitle}>This week</Text>
          <View style={styles.weekRow}>
            {week.map((day) => (
              <View key={day.key} style={styles.weekCell}>
                <Text style={[styles.weekLabel, day.isToday ? styles.weekToday : null]}>{day.label}</Text>
                <View style={[styles.weekDot, day.done ? styles.weekDotDone : null, day.isToday ? styles.weekDotToday : null]} />
              </View>
            ))}
          </View>
        </Card>

        <Card>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Today · {current.label}</Text>
            <Muted>{`~${current.minutes} min`}</Muted>
          </View>
          <View style={styles.chipRow}>
            {current.chips.map((chip) => (
              <Chip key={chip} label={chip} />
            ))}
          </View>
          <Muted>
            {doneToday
              ? 'Nice work. Orthotic and lower back are still available if you want them.'
              : 'Breath → stretch → mobility → strength → nerve. Under 30 minutes.'}
          </Muted>
          {!doneToday ? (
            <Button label="Start today's session" onPress={() => router.push({ pathname: '/session', params: { track: 'daily' } })} />
          ) : (
            <Button label="Repeat today's session" quiet onPress={() => router.push({ pathname: '/session', params: { track: 'daily' } })} />
          )}
        </Card>

        <Card>
          <Text style={styles.sectionTitle}>Day A / Day B</Text>
          <Muted>Same pec stretch every day. Neck, low back, wall work, and strength alternate.</Muted>
          <View style={styles.profileBlock}>
            <Text style={styles.profileTitle}>{`${profileA.label} · ~${profileA.minutes} min`}</Text>
            <View style={styles.chipRow}>
              {profileA.highlights.map((chip) => (
                <Chip key={`a-${chip}`} label={chip} />
              ))}
            </View>
          </View>
          <View style={styles.profileBlock}>
            <Text style={styles.profileTitle}>{`${profileB.label} · ~${profileB.minutes} min`}</Text>
            <View style={styles.chipRow}>
              {profileB.highlights.map((chip) => (
                <Chip key={`b-${chip}`} label={chip} />
              ))}
            </View>
          </View>
        </Card>

        {offer ? (
          <Card>
            <Text style={styles.sectionTitle}>{`Move to ${levelLabel(offer)}?`}</Text>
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
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>{ORTHOTIC.title}</Text>
            <Muted>{orthoticRemaining === 0 ? 'Done this week' : `${orthoticRemaining} left`}</Muted>
          </View>
          <Muted>
            {orthoticRemaining === 0
              ? 'Back next week. Progression stays at your current minute target.'
              : `${orthoticMinutes} minutes this use · 3× / week, +1 min each finish, max 15.`}
          </Muted>
          {orthoticRemaining > 0 ? (
            <Button label="Start orthotic" quiet onPress={() => router.push('/orthotic')} />
          ) : null}
        </Card>

        <Card>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Lower back & hips</Text>
            <Muted>{state.lowerBackDate ? state.lowerBackDate : 'Optional'}</Muted>
          </View>
          <Muted>Couch, frog, pigeon, deep squat, then the strength finishers. Not part of the timed daily session.</Muted>
          <Button label="Start lower back" quiet onPress={() => router.push({ pathname: '/session', params: { track: 'lower' } })} />
        </Card>

        <Muted>Stop if pain, numbness, or symptoms increase, and check with your clinician.</Muted>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { padding: 24, gap: 16, paddingBottom: 40 },
  hero: { gap: 6 },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  stat: {
    flex: 1,
    backgroundColor: theme.card,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 12,
    gap: 4,
    borderWidth: 1,
    borderColor: theme.line,
  },
  statValue: { color: theme.text, fontSize: 20, fontWeight: '600' },
  statLabel: { color: theme.muted, fontSize: 13 },
  sectionTitle: { color: theme.text, fontSize: 18, fontWeight: '500' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  progressTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: theme.line,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.accent,
  },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between' },
  weekCell: { alignItems: 'center', gap: 8, flex: 1 },
  weekLabel: { color: theme.muted, fontSize: 13 },
  weekToday: { color: theme.text, fontWeight: '600' },
  weekDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: theme.line,
    backgroundColor: 'transparent',
  },
  weekDotDone: { backgroundColor: theme.accent, borderColor: theme.accent },
  weekDotToday: { borderColor: theme.text },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#24302C',
    borderWidth: 1,
    borderColor: theme.line,
  },
  chipText: { color: theme.text, fontSize: 13 },
  profileBlock: { gap: 8, paddingTop: 4 },
  profileTitle: { color: theme.text, fontSize: 16, fontWeight: '500' },
});
