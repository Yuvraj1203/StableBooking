import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppButton } from '@/components/ui/button';
import { BookingCard, EmptyState } from '@/components/ui/cards';
import { AppShell, Section } from '@/components/ui/app-shell';
import { AppText } from '@/components/ui/text';
import { colors, radius, spacing } from '@/constants/theme';
import { isToday, isUpcoming } from '@/lib/date';
import { useBookings } from '@/providers/booking-provider';
import { BookingFilter, BookingSort } from '@/types/booking';

const filters: BookingFilter[] = ['All', 'Today', 'Upcoming', 'Completed', 'Cancelled', 'Pending Payment'];
const sorts: BookingSort[] = ['Date', 'Amount', 'Client Name'];

export function BookingsScreen() {
  const { bookings } = useBookings();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<BookingFilter>('All');
  const [sort, setSort] = useState<BookingSort>('Date');

  const visibleBookings = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return bookings
      .filter((booking) => {
        const matchesQuery =
          !normalized ||
          booking.clientName.toLowerCase().includes(normalized) ||
          booking.phoneNumber.toLowerCase().includes(normalized) ||
          booking.venue.toLowerCase().includes(normalized);
        if (!matchesQuery) {
          return false;
        }
        if (filter === 'Today') return isToday(booking.eventDate);
        if (filter === 'Upcoming') return isUpcoming(booking);
        if (filter === 'Completed') return booking.status === 'Completed';
        if (filter === 'Cancelled') return booking.status === 'Cancelled';
        if (filter === 'Pending Payment') return booking.remainingBalance > 0 && booking.status !== 'Cancelled';
        return true;
      })
      .sort((a, b) => {
        if (sort === 'Amount') return b.totalAmount - a.totalAmount;
        if (sort === 'Client Name') return a.clientName.localeCompare(b.clientName);
        return `${a.eventDate}${a.eventTime}`.localeCompare(`${b.eventDate}${b.eventTime}`);
      });
  }, [bookings, filter, query, sort]);

  return (
    <AppShell>
      <View style={styles.header}>
        <View>
          <AppText variant="hero">Bookings</AppText>
          <AppText color={colors.muted}>Search, filter, and open any event quickly.</AppText>
        </View>
        <AppButton title="Add" icon="add-outline" onPress={() => router.push('/booking/new' as never)} />
      </View>

      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search client, phone, or venue"
        placeholderTextColor={colors.muted}
        style={styles.search}
      />

      <Section title="Filters">
        <View style={styles.chips}>
          {filters.map((item) => (
            <Chip key={item} label={item} active={filter === item} onPress={() => setFilter(item)} />
          ))}
        </View>
      </Section>

      <Section title="Sort">
        <View style={styles.chips}>
          {sorts.map((item) => (
            <Chip key={item} label={item} active={sort === item} onPress={() => setSort(item)} />
          ))}
        </View>
      </Section>

      <Section title={`${visibleBookings.length} Bookings`}>
        {visibleBookings.length ? (
          <View style={styles.list}>
            {visibleBookings.map((booking) => (
              <BookingCard key={booking.id} booking={booking} onPress={() => router.push(`/booking/${booking.id}` as never)} />
            ))}
          </View>
        ) : (
          <EmptyState title="No matching booking" message="Try a different search or filter." />
        )}
      </Section>
    </AppShell>
  );
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      <AppText variant="small" color={active ? colors.white : colors.primary}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
  },
  search: {
    minHeight: 54,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  chip: {
    minHeight: 42,
    justifyContent: 'center',
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  list: {
    gap: spacing.sm,
  },
});
