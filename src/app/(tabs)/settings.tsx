import { useState } from 'react';
import { ScrollView, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Muted, Title } from '@/components/ui';
import { LEVELS, levelLabel } from '@/model/progress';
import { syncReminder } from '@/notifications';
import { useProgress } from '@/progress/store';
import { theme } from '@/theme';

export default function SettingsScreen() {
  const { state, setLevel, setAutoAdvance, setReminder, resetProgress } = useProgress();
  const [confirm, setConfirm] = useState(false);
  const [note, setNote] = useState('Lock-screen alerts wait for a native iPhone install. The time is saved here.');

  function changeTime(hourDelta: number, minuteDelta: number) {
    const hour = (state.reminderHour + hourDelta + 24) % 24;
    const minute = (state.reminderMinute + minuteDelta + 60) % 60;
    setReminder(state.reminderEnabled, hour, minute);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <ScrollView contentContainerStyle={{ padding: 24, gap: 16 }}>
        <Title>Settings</Title>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Muted>Session reminder</Muted>
          <Switch
            value={state.reminderEnabled}
            onValueChange={(enabled) => {
              setReminder(enabled, state.reminderHour, state.reminderMinute);
              void syncReminder({ ...state, reminderEnabled: enabled }).then((message) => {
                if (message) setNote(message);
              });
            }}
          />
        </View>
        <Muted>{`${String(state.reminderHour).padStart(2, '0')}:${String(state.reminderMinute).padStart(2, '0')}`}</Muted>
        <Button label="Hour +" quiet onPress={() => changeTime(1, 0)} />
        <Button label="Minute +" quiet onPress={() => changeTime(0, 5)} />
        <Muted>{note}</Muted>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Muted>Auto-advance</Muted>
          <Switch value={state.autoAdvance} onValueChange={setAutoAdvance} />
        </View>
        <Muted>Level</Muted>
        {LEVELS.map((level) => (
          <Button key={level} label={levelLabel(level)} quiet={state.activeLevel !== level} onPress={() => setLevel(level)} />
        ))}
        {confirm ? (
          <Button label="Confirm reset" onPress={() => { resetProgress(); setConfirm(false); }} />
        ) : (
          <Button label="Reset progress" quiet onPress={() => setConfirm(true)} />
        )}
        <Text style={{ color: theme.danger }}>Reset clears streak, ratings, orthotic uses, and optional session dates.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
