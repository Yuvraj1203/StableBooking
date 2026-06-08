import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/text';
import { colors, radius, spacing } from '@/constants/theme';
import { formatDate, formatTime } from '@/lib/date';
import { formatCurrency } from '@/lib/money';
import { Booking, BookingStatus } from '@/types/booking';

const statusColor: Record<BookingStatus, string> = {
  Pending: colors.warning,
  Confirmed: colors.success,
  Completed: colors.primary,
  Cancelled: colors.danger,
};

export function MetricCard({ label, value, tone = 'neutral' }: { label: string; value: string; tone?: 'neutral' | 'gold' }) {
  return (
    <View style={[styles.metric, tone === 'gold' && styles.metricGold]}>
      <AppText variant="label" color={colors.muted}>
        {label}
      </AppText>
      <AppText variant="title">{value}</AppText>
    </View>
  );
}

export function BookingCard({ booking, onPress }: { booking: Booking; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.booking, pressed && styles.pressed]}>
      <View style={styles.bookingTop}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={20} color={colors.primary} />
        </View>
        <View style={styles.bookingMain}>
          <AppText variant="subtitle" numberOfLines={1}>
            {booking.clientName}
          </AppText>
          <AppText variant="small" color={colors.muted} numberOfLines={1}>
            {formatDate(booking.eventDate)} at {formatTime(booking.eventTime)} · {booking.venue}
          </AppText>
        </View>
        <View style={[styles.status, { backgroundColor: statusColor[booking.status] }]}>
          <AppText variant="small" color={colors.white}>
            {booking.status}
          </AppText>
        </View>
      </View>
      <View style={styles.bookingMeta}>
        <AppText variant="small" color={colors.muted}>
          {booking.numberOfHorses} horse{booking.numberOfHorses > 1 ? 's' : ''} · {booking.services.join(', ')}
        </AppText>
        <AppText variant="subtitle">{formatCurrency(booking.remainingBalance)} due</AppText>
      </View>
    </Pressable>
  );
}

export function EmptyState({ title, message }: { title: string; message: string }) {
  return (
    <View style={styles.empty}>
      <Ionicons name="calendar-outline" size={30} color={colors.gold} />
      <AppText variant="subtitle">{title}</AppText>
      <AppText variant="small" color={colors.muted} style={styles.emptyText}>
        {message}
      </AppText>
    </View>
  );
}

export function ReceiptThumb({ uri, onRemove }: { uri: string; onRemove: () => void }) {
  return (
    <View style={styles.receipt}>
      <Image source={{ uri }} style={styles.receiptImage} />
      <Pressable onPress={onRemove} style={styles.remove}>
        <Ionicons name="close" size={16} color={colors.white} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  metric: {
    flex: 1,
    minWidth: 150,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.xs,
  },
  metricGold: {
    backgroundColor: colors.goldSoft,
    borderColor: colors.gold,
  },
  booking: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  pressed: {
    opacity: 0.76,
  },
  bookingTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.goldSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookingMain: {
    flex: 1,
    minWidth: 0,
  },
  status: {
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
  },
  bookingMeta: {
    gap: spacing.xs,
  },
  empty: {
    minHeight: 150,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  emptyText: {
    textAlign: 'center',
  },
  receipt: {
    width: 96,
    height: 96,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.border,
  },
  receiptImage: {
    width: '100%',
    height: '100%',
  },
  remove: {
    position: 'absolute',
    right: 6,
    top: 6,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
