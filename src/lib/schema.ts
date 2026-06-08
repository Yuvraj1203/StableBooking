import { z } from 'zod';

export const statusOptions = ['Pending', 'Confirmed', 'Completed', 'Cancelled'] as const;

export const bookingSchema = z.object({
  clientName: z.string().trim().min(1, 'Client name is required'),
  phoneNumber: z.string().trim().min(8, 'Phone number is required'),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD'),
  eventTime: z.string().regex(/^\d{2}:\d{2}$/, 'Use HH:MM'),
  durationHours: z.coerce.number().positive('Duration must be more than 0'),
  venue: z.string().trim().min(1, 'Venue is required'),
  numberOfHorses: z.coerce.number().int().positive('Add at least one horse'),
  servicesText: z.string().trim().min(1, 'Add at least one service'),
  totalAmount: z.coerce.number().min(0, 'Amount cannot be negative'),
  advancePaid: z.coerce.number().min(0, 'Advance cannot be negative'),
  notes: z.string().optional().default(''),
  status: z.enum(statusOptions),
});

export const settingsSchema = z.object({
  businessName: z.string().trim().min(1, 'Business name is required'),
  businessPhone: z.string().trim().min(1, 'Phone is required'),
  invoicePrefix: z.string().trim().min(1, 'Invoice prefix is required'),
  notificationOneDay: z.boolean(),
  notificationTwoHours: z.boolean(),
});

export type BookingFormInput = z.input<typeof bookingSchema>;
export type BookingFormValues = z.output<typeof bookingSchema>;
export type SettingsFormValues = z.infer<typeof settingsSchema>;
