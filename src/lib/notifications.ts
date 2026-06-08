import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { formatTime, parseBookingDateTime } from '@/lib/date';
import { Booking, Settings } from '@/types/booking';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function ensureNotificationPermissions() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('booking-reminders', {
      name: 'Booking reminders',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#C59D5F',
    });
  }

  const existing = await Notifications.getPermissionsAsync();
  if (existing.granted) {
    return true;
  }
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export async function cancelBookingNotifications(ids: string[]) {
  await Promise.all(ids.map((id) => Notifications.cancelScheduledNotificationAsync(id)));
}

export async function scheduleBookingNotifications(booking: Booking, settings: Settings) {
  if (booking.status === 'Cancelled' || booking.status === 'Completed') {
    return [];
  }

  const allowed = await ensureNotificationPermissions();
  if (!allowed) {
    return [];
  }

  const eventAt = parseBookingDateTime(booking);
  const notificationIds: string[] = [];
  const service = booking.services[0] ?? 'booking';
  const time = formatTime(booking.eventTime);

  const schedules = [
    {
      enabled: settings.notificationOneDay,
      date: new Date(eventAt.getTime() - 24 * 60 * 60 * 1000),
      body: `Reminder: ${service} for ${booking.clientName} tomorrow at ${time}.`,
    },
    {
      enabled: settings.notificationTwoHours,
      date: new Date(eventAt.getTime() - 2 * 60 * 60 * 1000),
      body: `Reminder: ${service} for ${booking.clientName} starts in 2 hours.`,
    },
  ];

  for (const item of schedules) {
    if (!item.enabled || item.date.getTime() <= Date.now()) {
      continue;
    }

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Horse booking reminder',
        body: item.body,
        data: { bookingId: booking.id, url: `/booking/${booking.id}` },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: item.date,
        channelId: Platform.OS === 'android' ? 'booking-reminders' : undefined,
      },
    });
    notificationIds.push(id);
  }

  return notificationIds;
}
