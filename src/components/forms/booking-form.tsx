import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { KeyboardTypeOptions, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppButton } from '@/components/ui/button';
import { AppText } from '@/components/ui/text';
import { colors, radius, spacing } from '@/constants/theme';
import { bookingSchema, BookingFormInput, BookingFormValues, statusOptions } from '@/lib/schema';
import { Booking, BookingDraft, BookingStatus } from '@/types/booking';

function valuesFromBooking(booking?: Booking): BookingFormValues {
  return {
    clientName: booking?.clientName ?? '',
    phoneNumber: booking?.phoneNumber ?? '',
    eventDate: booking?.eventDate ?? new Date().toISOString().slice(0, 10),
    eventTime: booking?.eventTime ?? '19:00',
    durationHours: booking?.durationHours ?? 3,
    venue: booking?.venue ?? '',
    numberOfHorses: booking?.numberOfHorses ?? 1,
    servicesText: booking?.services.join(', ') ?? 'Wedding entry',
    totalAmount: booking?.totalAmount ?? 0,
    advancePaid: booking?.advancePaid ?? 0,
    notes: booking?.notes ?? '',
    status: booking?.status ?? 'Pending',
  };
}

function toDraft(values: BookingFormValues): BookingDraft {
  return {
    clientName: values.clientName.trim(),
    phoneNumber: values.phoneNumber.trim(),
    eventDate: values.eventDate,
    eventTime: values.eventTime,
    durationHours: Number(values.durationHours),
    venue: values.venue.trim(),
    numberOfHorses: Number(values.numberOfHorses),
    services: values.servicesText
      .split(',')
      .map((service) => service.trim())
      .filter(Boolean),
    totalAmount: Number(values.totalAmount),
    advancePaid: Number(values.advancePaid),
    notes: values.notes?.trim() ?? '',
    status: values.status,
  };
}

type Props = {
  booking?: Booking;
  onSubmit: (draft: BookingDraft) => Promise<void>;
  submitTitle: string;
};

export function BookingForm({ booking, onSubmit, submitTitle }: Props) {
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
  } = useForm<BookingFormInput, unknown, BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: valuesFromBooking(booking),
  });
  const status = useWatch({ control, name: 'status' });

  return (
    <View style={styles.form}>
      <Field name="clientName" label="Client Name" control={control} error={errors.clientName?.message} />
      <Field name="phoneNumber" label="Phone Number" control={control} error={errors.phoneNumber?.message} keyboardType="phone-pad" />
      <View style={styles.row}>
        <Field name="eventDate" label="Event Date" control={control} error={errors.eventDate?.message} placeholder="YYYY-MM-DD" />
        <Field name="eventTime" label="Time" control={control} error={errors.eventTime?.message} placeholder="HH:MM" />
      </View>
      <View style={styles.row}>
        <Field name="durationHours" label="Duration" control={control} error={errors.durationHours?.message} keyboardType="numeric" />
        <Field name="numberOfHorses" label="Horses" control={control} error={errors.numberOfHorses?.message} keyboardType="numeric" />
      </View>
      <Field name="venue" label="Venue" control={control} error={errors.venue?.message} />
      <Field name="servicesText" label="Services/Add-ons" control={control} error={errors.servicesText?.message} placeholder="Wedding entry, Handler" />
      <View style={styles.row}>
        <Field name="totalAmount" label="Total Amount" control={control} error={errors.totalAmount?.message} keyboardType="numeric" />
        <Field name="advancePaid" label="Advance Paid" control={control} error={errors.advancePaid?.message} keyboardType="numeric" />
      </View>

      <View style={styles.group}>
        <AppText variant="label" color={colors.muted}>
          Booking Status
        </AppText>
        <View style={styles.segmentWrap}>
          {statusOptions.map((option) => (
            <Pressable
              key={option}
              onPress={() => setValue('status', option as BookingStatus, { shouldValidate: true })}
              style={[styles.segment, status === option && styles.segmentActive]}>
              <AppText variant="small" color={status === option ? colors.white : colors.primary}>
                {option}
              </AppText>
            </Pressable>
          ))}
        </View>
      </View>

      <Field name="notes" label="Notes" control={control} error={errors.notes?.message} multiline />
      <AppButton
        title={isSubmitting ? 'Saving...' : submitTitle}
        icon="save-outline"
        disabled={isSubmitting}
        onPress={handleSubmit(async (values) => onSubmit(toDraft(values)))}
      />
    </View>
  );
}

function Field({
  control,
  name,
  label,
  error,
  keyboardType,
  placeholder,
  multiline,
}: {
  control: any;
  name: keyof BookingFormInput;
  label: string;
  error?: string;
  keyboardType?: KeyboardTypeOptions;
  placeholder?: string;
  multiline?: boolean;
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange, onBlur } }) => (
        <View style={styles.group}>
          <AppText variant="label" color={colors.muted}>
            {label}
          </AppText>
          <TextInput
            value={String(value ?? '')}
            onChangeText={onChange}
            onBlur={onBlur}
            placeholder={placeholder}
            keyboardType={keyboardType}
            multiline={multiline}
            style={[styles.input, multiline && styles.textArea]}
            placeholderTextColor={colors.muted}
          />
          {error ? (
            <AppText variant="small" color={colors.danger}>
              {error}
            </AppText>
          ) : null}
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  group: {
    flex: 1,
    gap: spacing.xs,
  },
  input: {
    minHeight: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  textArea: {
    minHeight: 96,
    paddingTop: spacing.sm,
    textAlignVertical: 'top',
  },
  segmentWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  segment: {
    minHeight: 42,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  segmentActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
});
