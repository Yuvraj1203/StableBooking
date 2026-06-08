import { StyleSheet, View } from 'react-native';

import { MetricCard } from '@/components/ui/cards';
import { AppShell, Section } from '@/components/ui/app-shell';
import { AppText } from '@/components/ui/text';
import { colors, radius, spacing } from '@/constants/theme';
import { monthStart, parseBookingDateTime, todayKey, weekStart } from '@/lib/date';
import { formatCurrency } from '@/lib/money';
import { useBookings } from '@/providers/booking-provider';

export function RevenueScreen() {
  const { bookings } = useBookings();
  const now = new Date();
  const startOfWeek = weekStart(now).getTime();
  const startOfMonth = monthStart(now).getTime();

  const active = bookings.filter((booking) => booking.status !== 'Cancelled');
  const today = active.filter((booking) => booking.eventDate === todayKey()).reduce((sum, booking) => sum + booking.advancePaid, 0);
  const week = active.filter((booking) => parseBookingDateTime(booking).getTime() >= startOfWeek).reduce((sum, booking) => sum + booking.advancePaid, 0);
  const month = active.filter((booking) => parseBookingDateTime(booking).getTime() >= startOfMonth).reduce((sum, booking) => sum + booking.advancePaid, 0);
  const pending = active.reduce((sum, booking) => sum + booking.remainingBalance, 0);
  const max = Math.max(today, week, month, pending, 1);

  return (
    <AppShell>
      <View>
        <AppText variant="hero">Revenue</AppText>
        <AppText color={colors.muted}>Collections and pending balances.</AppText>
      </View>
      <View style={styles.metrics}>
        <MetricCard label="Today" value={formatCurrency(today)} tone="gold" />
        <MetricCard label="This Week" value={formatCurrency(week)} />
        <MetricCard label="This Month" value={formatCurrency(month)} />
        <MetricCard label="Pending Collection" value={formatCurrency(pending)} />
      </View>
      <Section title="Simple Chart">
        <View style={styles.chart}>
          <Bar label="Today" value={today} max={max} />
          <Bar label="Week" value={week} max={max} />
          <Bar label="Month" value={month} max={max} />
          <Bar label="Pending" value={pending} max={max} />
        </View>
      </Section>
    </AppShell>
  );
}

function Bar({ label, value, max }: { label: string; value: number; max: number }) {
  return (
    <View style={styles.barRow}>
      <AppText variant="small" style={styles.barLabel}>
        {label}
      </AppText>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${Math.max((value / max) * 100, 4)}%` }]} />
      </View>
      <AppText variant="small" color={colors.muted} style={styles.barAmount}>
        {formatCurrency(value)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  metrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chart: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.md,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  barLabel: {
    width: 62,
  },
  track: {
    flex: 1,
    height: 14,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 7,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: colors.gold,
  },
  barAmount: {
    width: 88,
    textAlign: 'right',
  },
});
