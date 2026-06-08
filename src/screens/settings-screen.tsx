import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppButton } from '@/components/ui/button';
import { AppShell, Section } from '@/components/ui/app-shell';
import { AppText } from '@/components/ui/text';
import { colors, radius, spacing } from '@/constants/theme';
import { settingsSchema, SettingsFormValues } from '@/lib/schema';
import { useBookings } from '@/providers/booking-provider';

export function SettingsScreen() {
  const { settings, updateSettings } = useBookings();
  const { control, handleSubmit, setValue, formState } = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    values: settings ?? {
      businessName: '',
      businessPhone: '',
      invoicePrefix: 'HBM',
      notificationOneDay: true,
      notificationTwoHours: true,
    },
  });
  const notificationOneDay = useWatch({ control, name: 'notificationOneDay' });
  const notificationTwoHours = useWatch({ control, name: 'notificationTwoHours' });

  return (
    <AppShell>
      <View>
        <AppText variant="hero">Settings</AppText>
        <AppText color={colors.muted}>Business details, invoices, and reminders.</AppText>
      </View>
      <Section title="Business">
        <View style={styles.form}>
          <Field control={control} name="businessName" label="Business Name" />
          <Field control={control} name="businessPhone" label="Business Phone Number" />
          <Field control={control} name="invoicePrefix" label="Invoice Prefix" />
        </View>
      </Section>
      <Section title="Notification Preferences">
        <Toggle
          label="1 day before booking"
          active={notificationOneDay}
          onPress={() => setValue('notificationOneDay', !notificationOneDay)}
        />
        <Toggle
          label="2 hours before booking"
          active={notificationTwoHours}
          onPress={() => setValue('notificationTwoHours', !notificationTwoHours)}
        />
      </Section>
      <AppButton
        title={formState.isSubmitting ? 'Saving...' : 'Save Settings'}
        icon="save-outline"
        disabled={formState.isSubmitting}
        onPress={handleSubmit(updateSettings)}
      />
    </AppShell>
  );
}

function Field({ control, name, label }: { control: any; name: keyof SettingsFormValues; label: string }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange, onBlur }, fieldState }) => (
        <View style={styles.group}>
          <AppText variant="label" color={colors.muted}>
            {label}
          </AppText>
          <TextInput value={String(value)} onChangeText={onChange} onBlur={onBlur} style={styles.input} />
          {fieldState.error ? (
            <AppText variant="small" color={colors.danger}>
              {fieldState.error.message}
            </AppText>
          ) : null}
        </View>
      )}
    />
  );
}

function Toggle({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.toggle}>
      <AppText>{label}</AppText>
      <View style={[styles.switch, active && styles.switchOn]}>
        <View style={[styles.knob, active && styles.knobOn]} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.md,
  },
  group: {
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
  toggle: {
    minHeight: 56,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  switch: {
    width: 48,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.border,
    padding: 3,
  },
  switchOn: {
    backgroundColor: colors.primary,
  },
  knob: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.white,
  },
  knobOn: {
    transform: [{ translateX: 20 }],
  },
});
