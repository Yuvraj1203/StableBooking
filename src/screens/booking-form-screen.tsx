import { router, useLocalSearchParams } from 'expo-router';

import { BookingForm } from '@/components/forms/booking-form';
import { AppShell } from '@/components/ui/app-shell';
import { AppText } from '@/components/ui/text';
import { colors } from '@/constants/theme';
import { useBookings } from '@/providers/booking-provider';
import { BookingDraft } from '@/types/booking';

export function BookingFormScreen({ mode }: { mode: 'create' | 'edit' }) {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { bookings, createBooking, updateBooking } = useBookings();
  const booking = id ? bookings.find((item) => item.id === id) : undefined;
  const title = mode === 'create' ? 'Add Booking' : 'Edit Booking';

  const submit = async (draft: BookingDraft) => {
    const saved = mode === 'create' ? await createBooking(draft) : await updateBooking(id ?? '', draft);
    router.replace(`/booking/${saved.id}` as never);
  };

  return (
    <AppShell>
      <AppText variant="hero">{title}</AppText>
      <AppText color={colors.muted}>Keep it quick. You can add receipt photos after saving.</AppText>
      <BookingForm booking={booking} onSubmit={submit} submitTitle={mode === 'create' ? 'Save Booking' : 'Update Booking'} />
    </AppShell>
  );
}
