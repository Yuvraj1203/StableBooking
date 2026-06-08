import { router } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/ui/button';
import { BookingCard, EmptyState, MetricCard } from '@/components/ui/cards';
import { AppShell, Section } from '@/components/ui/app-shell';
import { AppText } from '@/components/ui/text';
import { colors, spacing } from '@/constants/theme';
import { isToday, isUpcoming, isWithinNextDays, sameMonth } from '@/lib/date';
import { formatCurrency } from '@/lib/money';
import { useBookings } from '@/providers/booking-provider';

export function DashboardScreen() {
  const { bookings, isReady } = useBookings();

  if (!isReady) {
    return (
      <AppShell scroll={false}>
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      </AppShell>
    );
  }

  const today = bookings.filter((booking) => isToday(booking.eventDate));
  const nextBooking = bookings.filter(isUpcoming).sort((a, b) => `${a.eventDate}${a.eventTime}`.localeCompare(`${b.eventDate}${b.eventTime}`))[0];
  const upcomingSeven = bookings.filter((booking) => isWithinNextDays(booking.eventDate, 7));
  const monthBookings = bookings.filter((booking) => sameMonth(booking.eventDate));
  const totalRevenue = bookings.filter((booking) => booking.status !== 'Cancelled').reduce((sum, booking) => sum + booking.advancePaid, 0);
  const pendingPayments = bookings.reduce((sum, booking) => sum + booking.remainingBalance, 0);

  return (
    <AppShell>
      <View style={styles.hero}>
        <View style={styles.heroText}>
          <AppText variant="label" color={colors.gold}>
            Horse Booking Manager
          </AppText>
          <AppText variant="hero">Today&apos;s stable diary</AppText>
          <AppText color={colors.muted}>Bookings, payments, reminders, and receipts in one simple place.</AppText>
        </View>
        <AppButton title="Add Booking" icon="add-circle-outline" onPress={() => router.push('/booking/new' as never)} />
      </View>

      <View style={styles.metrics}>
        <MetricCard label="Today" value={`${today.length} bookings`} tone="gold" />
        <MetricCard label="This Month" value={`${monthBookings.length}`} />
        <MetricCard label="Revenue" value={formatCurrency(totalRevenue)} />
        <MetricCard label="Pending" value={formatCurrency(pendingPayments)} />
      </View>

      <Section title="Next Booking">
        {nextBooking ? (
          <BookingCard booking={nextBooking} onPress={() => router.push(`/booking/${nextBooking.id}` as never)} />
        ) : (
          <EmptyState title="No upcoming booking" message="Add the next event when the customer calls." />
        )}
      </Section>

      <Section title="Today's Bookings">
        {today.length ? (
          <View style={styles.list}>
            {today.map((booking) => (
              <BookingCard key={booking.id} booking={booking} onPress={() => router.push(`/booking/${booking.id}` as never)} />
            ))}
          </View>
        ) : (
          <EmptyState title="Nothing booked today" message="The day is clear." />
        )}
      </Section>

      <Section title="Upcoming 7 Days">
        {upcomingSeven.length ? (
          <View style={styles.list}>
            {upcomingSeven.slice(0, 5).map((booking) => (
              <BookingCard key={booking.id} booking={booking} onPress={() => router.push(`/booking/${booking.id}` as never)} />
            ))}
          </View>
        ) : (
          <EmptyState title="No events this week" message="Upcoming bookings will appear here automatically." />
        )}
      </Section>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hero: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    padding: spacing.lg,
    gap: spacing.md,
  },
  heroText: {
    gap: spacing.xs,
  },
  metrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  list: {
    gap: spacing.sm,
  },
});
