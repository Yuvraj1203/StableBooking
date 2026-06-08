import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { BookingCard, EmptyState } from '@/components/ui/cards';
import { AppShell, Section } from '@/components/ui/app-shell';
import { AppText } from '@/components/ui/text';
import { colors, radius, spacing } from '@/constants/theme';
import { formatDate, monthGrid, toDateKey, todayKey } from '@/lib/date';
import { useBookings } from '@/providers/booking-provider';

export function CalendarScreen() {
  const { bookings } = useBookings();
  const [activeMonth, setActiveMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(todayKey());
  const days = useMemo(() => monthGrid(activeMonth), [activeMonth]);
  const dayBookings = bookings
    .filter((booking) => booking.eventDate === selectedDate)
    .sort((a, b) => a.eventTime.localeCompare(b.eventTime));

  const changeMonth = (direction: -1 | 1) => {
    setActiveMonth(new Date(activeMonth.getFullYear(), activeMonth.getMonth() + direction, 1));
  };

  return (
    <AppShell>
      <View style={styles.header}>
        <View>
          <AppText variant="hero">Calendar</AppText>
          <AppText color={colors.muted}>Month view and day bookings.</AppText>
        </View>
      </View>

      <View style={styles.monthHeader}>
        <Pressable style={styles.arrow} onPress={() => changeMonth(-1)}>
          <AppText variant="title">‹</AppText>
        </Pressable>
        <AppText variant="title">
          {new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(activeMonth)}
        </AppText>
        <Pressable style={styles.arrow} onPress={() => changeMonth(1)}>
          <AppText variant="title">›</AppText>
        </Pressable>
      </View>

      <View style={styles.weekdays}>
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <AppText key={day} variant="label" color={colors.muted} style={styles.weekday}>
            {day}
          </AppText>
        ))}
      </View>

      <View style={styles.grid}>
        {days.map((date) => {
          const key = toDateKey(date);
          const count = bookings.filter((booking) => booking.eventDate === key).length;
          const active = key === selectedDate;
          const dim = date.getMonth() !== activeMonth.getMonth();
          return (
            <Pressable key={key} onPress={() => setSelectedDate(key)} style={[styles.day, active && styles.dayActive]}>
              <AppText color={active ? colors.white : dim ? colors.muted : colors.text}>{date.getDate()}</AppText>
              {count ? (
                <View style={[styles.dot, active && styles.dotActive]}>
                  <AppText variant="small" color={active ? colors.primary : colors.white}>
                    {count}
                  </AppText>
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      <Section title={formatDate(selectedDate)}>
        {dayBookings.length ? (
          <View style={styles.list}>
            {dayBookings.map((booking) => (
              <BookingCard key={booking.id} booking={booking} onPress={() => router.push(`/booking/${booking.id}` as never)} />
            ))}
          </View>
        ) : (
          <EmptyState title="No bookings" message="Bookings for the selected date will show here." />
        )}
      </Section>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.xs,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  arrow: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  weekdays: {
    flexDirection: 'row',
  },
  weekday: {
    flex: 1,
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  day: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    borderWidth: 0.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  dayActive: {
    backgroundColor: colors.primary,
  },
  dot: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotActive: {
    backgroundColor: colors.white,
  },
  list: {
    gap: spacing.sm,
  },
});
