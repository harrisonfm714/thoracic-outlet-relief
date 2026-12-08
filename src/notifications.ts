import { Platform } from 'react-native';

import type { ProgressState } from '@/model/types';

export async function syncReminder(state: ProgressState): Promise<string | null> {
  if (Platform.OS === 'web') return null;
  const Notifications = await import('expo-notifications');
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!state.reminderEnabled) return null;
  const permission = await Notifications.getPermissionsAsync();
  const granted =
    permission.granted || (await Notifications.requestPermissionsAsync()).granted;
  if (!granted) return 'Notifications are off in system settings.';
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('session', {
      name: 'Session reminder',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Time for your Thoracic Outlet session',
      body: 'A calm session for your neck, shoulder, and nerve. Start when you are ready.',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: state.reminderHour,
      minute: state.reminderMinute,
      channelId: 'session',
    },
  });
  return null;
}
