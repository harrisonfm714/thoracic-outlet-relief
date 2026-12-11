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
import type { DayTrack } from '@/model/types';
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
import { dayColor, daySoft, levelColor, levelSoft, theme } from '@/theme';

function Chip({ label, tint }: { label: string; tint?: string }) {
  return (
    <View style={[styles.chip, tint ? { borderColor: tint, backgroundColor: `${tint}22` } : null]}>
      <Text style={styles.chipText}>{label}</Text>
    </View>
  );
}

function Stat({ value, label, tint, soft }: { value: string; label: string; tint?: string; soft?: string }) {
  return (
    <View style={[styles.stat, tint ? { borderColor: tint, backgroundColor: soft ?? theme.card } : null]}>
      <Text style={[styles.statValue, tint ? { color: tint } : null]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function TrackBlock({
  track,
  title,
  highlights,
}: {
  track: DayTrack;
  title: string;
  highlights: string[];
}) {
  const tint = dayColor(track);
  return (
    <View style={[styles.profileBlock, { borderLeftColor: tint, backgroundColor: daySoft(track) }]}>
      <Text style={[styles.profileTitle, { color: tint }]}>{title}</Text>
      <View style={styles.chipRow}>
        {highlights.map((chip) => (
          <Chip key={`${track}-${chip}`} label={chip} tint={tint} />
        ))}
      </View>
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
  const levelTint = levelColor(state.activeLevel);
  const levelWash = levelSoft(state.activeLevel);
  const trackTint = dayColor(current.track);
  const trackWash = daySoft(current.track);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <ScrollView contentContainerStyle={styles.page}>
        <View style={styles.hero}>
          <Muted>{doneToday ? 'Session done for today' : 'Ready when you are'}</Muted>
          <Title>{days === 1 ? '1 day streak' : `${days} day streak`}</Title>
          <View style={styles.heroMeta}>
            <View style={[styles.metaPill, { backgroundColor: levelWash, borderColor: levelTint }]}>
              <Text style={[styles.metaPillText, { color: levelTint }]}>{levelLabel(state.activeLevel)}</Text>
            </View>
            <View style={[styles.metaPill, { backgroundColor: trackWash, borderColor: trackTint }]}>
              <Text style={[styles.metaPillText, { color: trackTint }]}>{current.label}</Text>
            </View>
          </View>
        </View>

        <View style={styles.statsRow}>
          <Stat value={String(sessions)} label="Days done" />
          <Stat
            value={levelLabel(state.activeLevel)}
            label="Level"
            tint={levelTint}
            soft={levelWash}
          />
          <Stat value={days === 0 ? '—' : String(days)} label="Streak" />
        </View>

        <Card style={{ borderColor: levelTint, borderWidth: 1, backgroundColor: levelWash }}>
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
            <View
              style={[
                styles.progressFill,
                { width: `${Math.round(progress * 100)}%`, backgroundColor: levelTint },
              ]}
            />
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
                <View
                  style={[
                    styles.weekDot,
                    day.done ? { backgroundColor: trackTint, borderColor: trackTint } : null,
                    day.isToday ? styles.weekDotToday : null,
                  ]}
                />
              </View>
            ))}
          </View>
        </Card>

        <Card style={{ borderLeftWidth: 3, borderLeftColor: trackTint, backgroundColor: trackWash }}>
          <View style={styles.rowBetween}>
            <Text style={[styles.sectionTitle, { color: trackTint }]}>Today · {current.label}</Text>
            <Muted>{`~${current.minutes} min`}</Muted>
          </View>
          <View style={styles.chipRow}>
            {current.chips.map((chip) => (
              <Chip key={chip} label={chip} tint={trackTint} />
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
          <Muted>Pec and chin nods daily. Neck, thoracic twists, low back, wall work, and strength alternate.</Muted>
          <TrackBlock
            track="a"
            title={`${profileA.label} · ~${profileA.minutes} min`}
            highlights={profileA.highlights}
          />
          <TrackBlock
            track="b"
            title={`${profileB.label} · ~${profileB.minutes} min`}
            highlights={profileB.highlights}
          />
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
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Neck isometrics</Text>
            <Muted>{state.neckCareDate ? state.neckCareDate : 'Optional'}</Muted>
          </View>
          <Muted>Extension, lateral, and flexion from the Intermediate flyer. Also in Intermediate+ daily sessions; use here with the orthotic anytime.</Muted>
          <Button
            label="Start neck care"
            quiet
            onPress={() => router.push({ pathname: '/session', params: { track: 'neck' } })}
          />
        </Card>

        <Card>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Lower back & hips</Text>
            <Muted>{state.lowerBackDate ? state.lowerBackDate : 'Optional'}</Muted>
          </View>
          <Muted>Hips, hamstrings, lats, and forearms, then the strength finishers. Not part of the timed daily session.</Muted>
          <Button label="Start lower back" quiet onPress={() => router.push({ pathname: '/session', params: { track: 'lower' } })} />
        </Card>

        <Muted>Stop if pain, numbness, or symptoms increase, and check with your clinician.</Muted>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { padding: 24, gap: 16, paddingBottom: 40 },
  hero: { gap: 8 },
  heroMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  metaPill: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  metaPillText: { fontSize: 13, fontWeight: '600' },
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
  statValue: { color: theme.text, fontSize: 18, fontWeight: '600' },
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
  profileBlock: {
    gap: 8,
    paddingTop: 10,
    paddingBottom: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderLeftWidth: 3,
  },
  profileTitle: { fontSize: 16, fontWeight: '600' },
});
