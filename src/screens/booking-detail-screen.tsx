import { router, useLocalSearchParams } from 'expo-router';
import { Alert, Linking, Platform, StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/ui/button';
import { ReceiptThumb } from '@/components/ui/cards';
import { AppShell, Section } from '@/components/ui/app-shell';
import { AppText } from '@/components/ui/text';
import { colors, radius, spacing } from '@/constants/theme';
import { formatDate, formatTime } from '@/lib/date';
import { previewInvoice, saveInvoice, shareInvoice } from '@/lib/invoice';
import { formatCurrency } from '@/lib/money';
import { useBookings } from '@/providers/booking-provider';

export function BookingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { bookings, settings, deleteBooking, addReceiptImage, removeReceiptImage } = useBookings();
  const booking = bookings.find((item) => item.id === id);

  if (!booking || !settings) {
    return (
      <AppShell>
        <AppText variant="title">Booking not found</AppText>
        <AppButton title="Back" icon="arrow-back-outline" onPress={() => router.back()} />
      </AppShell>
    );
  }

  const callClient = () => Linking.openURL(`tel:${booking.phoneNumber}`);
  const whatsApp = () => {
    const phone = booking.phoneNumber.replace(/[^\d]/g, '');
    Linking.openURL(`https://wa.me/${phone}`);
  };
  const confirmDelete = () => {
    const remove = async () => {
      await deleteBooking(booking.id);
      router.replace('/bookings' as never);
    };
    if (Platform.OS === 'web') {
      remove();
      return;
    }
    Alert.alert('Delete booking?', 'This removes the booking from this device.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: remove },
    ]);
  };

  return (
    <AppShell>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <AppText variant="hero">{booking.clientName}</AppText>
          <AppText color={colors.muted}>
            {formatDate(booking.eventDate)} at {formatTime(booking.eventTime)}
          </AppText>
        </View>
        <View style={styles.status}>
          <AppText variant="small" color={colors.white}>
            {booking.status}
          </AppText>
        </View>
      </View>

      <View style={styles.actions}>
        <AppButton title="Call" icon="call-outline" variant="secondary" onPress={callClient} style={styles.actionButton} />
        <AppButton title="WhatsApp" icon="logo-whatsapp" variant="secondary" onPress={whatsApp} style={styles.actionButton} />
      </View>

      <Section title="Booking Details">
        <View style={styles.panel}>
          <Row label="Phone" value={booking.phoneNumber} />
          <Row label="Venue" value={booking.venue} />
          <Row label="Duration" value={`${booking.durationHours} hours`} />
          <Row label="Horses" value={`${booking.numberOfHorses}`} />
          <Row label="Services" value={booking.services.join(', ')} />
          <Row label="Notes" value={booking.notes || 'No notes'} />
        </View>
      </Section>

      <Section title="Payments">
        <View style={styles.panel}>
          <Row label="Total Amount" value={formatCurrency(booking.totalAmount)} />
          <Row label="Advance Paid" value={formatCurrency(booking.advancePaid)} />
          <Row label="Remaining Balance" value={formatCurrency(booking.remainingBalance)} strong />
        </View>
      </Section>

      <Section title="Receipt Images">
        <View style={styles.actions}>
          <AppButton title="Camera" icon="camera-outline" variant="ghost" onPress={() => addReceiptImage(booking.id, 'camera')} style={styles.actionButton} />
          <AppButton title="Gallery" icon="images-outline" variant="ghost" onPress={() => addReceiptImage(booking.id, 'gallery')} style={styles.actionButton} />
        </View>
        {booking.receiptImages.length ? (
          <View style={styles.receipts}>
            {booking.receiptImages.map((image) => (
              <ReceiptThumb key={image.id} uri={image.uri} onRemove={() => removeReceiptImage(booking.id, image.id)} />
            ))}
          </View>
        ) : (
          <View style={styles.panel}>
            <AppText color={colors.muted}>No receipt images added.</AppText>
          </View>
        )}
      </Section>

      <Section title="Invoice">
        <View style={styles.actions}>
          <AppButton title="Preview" icon="eye-outline" variant="secondary" onPress={() => previewInvoice(booking, settings)} style={styles.actionButton} />
          <AppButton title="Share" icon="share-outline" variant="secondary" onPress={() => shareInvoice(booking, settings)} style={styles.actionButton} />
          <AppButton title="Save" icon="download-outline" variant="secondary" onPress={() => saveInvoice(booking, settings)} style={styles.actionButton} />
        </View>
      </Section>

      <View style={styles.actions}>
        <AppButton title="Edit" icon="create-outline" onPress={() => router.push(`/booking/${booking.id}/edit` as never)} style={styles.actionButton} />
        <AppButton title="Delete" icon="trash-outline" variant="danger" onPress={confirmDelete} style={styles.actionButton} />
      </View>
    </AppShell>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <View style={styles.row}>
      <AppText color={colors.muted}>{label}</AppText>
      <AppText variant={strong ? 'subtitle' : 'body'} style={styles.rowValue}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  headerText: {
    flex: 1,
  },
  status: {
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.primary,
  },
  panel: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.md,
    gap: spacing.sm,
  },
  row: {
    gap: 2,
  },
  rowValue: {
    flexShrink: 1,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  actionButton: {
    flexGrow: 1,
  },
  receipts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
