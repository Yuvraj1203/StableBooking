import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { cancelBookingNotifications, scheduleBookingNotifications } from '@/lib/notifications';
import { loadBookings, loadSettings, saveBookings, saveSettings } from '@/lib/storage';
import { Booking, BookingDraft, ReceiptImage, Settings } from '@/types/booking';

type BookingContextValue = {
  bookings: Booking[];
  settings: Settings | null;
  isReady: boolean;
  createBooking: (draft: BookingDraft) => Promise<Booking>;
  updateBooking: (id: string, draft: BookingDraft) => Promise<Booking>;
  deleteBooking: (id: string) => Promise<void>;
  addReceiptImage: (bookingId: string, source: 'camera' | 'gallery') => Promise<void>;
  removeReceiptImage: (bookingId: string, imageId: string) => Promise<void>;
  updateSettings: (settings: Settings) => Promise<void>;
};

const BookingContext = createContext<BookingContextValue | null>(null);

function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeBooking(draft: BookingDraft, existing?: Booking): Booking {
  const now = new Date().toISOString();
  const totalAmount = Number(draft.totalAmount) || 0;
  const advancePaid = Number(draft.advancePaid) || 0;
  return {
    ...draft,
    totalAmount,
    advancePaid,
    durationHours: Number(draft.durationHours) || 0,
    numberOfHorses: Number(draft.numberOfHorses) || 1,
    remainingBalance: Math.max(totalAmount - advancePaid, 0),
    id: existing?.id ?? createId('booking'),
    receiptImages: existing?.receiptImages ?? [],
    notificationIds: existing?.notificationIds ?? [],
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    syncState: 'local',
    ownerId: existing?.ownerId ?? 'local-owner',
  };
}

async function copyReceiptImage(uri: string) {
  const directory = `${FileSystem.documentDirectory ?? ''}receipts/`;
  await FileSystem.makeDirectoryAsync(directory, { intermediates: true });
  const extension = uri.split('.').pop()?.split('?')[0] || 'jpg';
  const target = `${directory}${createId('receipt')}.${extension}`;
  await FileSystem.copyAsync({ from: uri, to: target });
  return target;
}

export function BookingProvider({ children }: PropsWithChildren) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    Promise.all([loadBookings(), loadSettings()])
      .then(([storedBookings, storedSettings]) => {
        if (!mounted) {
          return;
        }
        setBookings(storedBookings);
        setSettings(storedSettings);
      })
      .finally(() => mounted && setIsReady(true));

    return () => {
      mounted = false;
    };
  }, []);

  const persistBookings = useCallback(async (nextBookings: Booking[]) => {
    setBookings(nextBookings);
    await saveBookings(nextBookings);
  }, []);

  const createBooking = useCallback(
    async (draft: BookingDraft) => {
      if (!settings) {
        throw new Error('Settings are still loading');
      }
      const booking = normalizeBooking(draft);
      const notificationIds = await scheduleBookingNotifications(booking, settings);
      const nextBooking = { ...booking, notificationIds };
      await persistBookings([nextBooking, ...bookings]);
      return nextBooking;
    },
    [bookings, persistBookings, settings],
  );

  const updateBooking = useCallback(
    async (id: string, draft: BookingDraft) => {
      if (!settings) {
        throw new Error('Settings are still loading');
      }
      const existing = bookings.find((booking) => booking.id === id);
      if (!existing) {
        throw new Error('Booking not found');
      }
      await cancelBookingNotifications(existing.notificationIds);
      const updated = normalizeBooking(draft, existing);
      const notificationIds = await scheduleBookingNotifications(updated, settings);
      const nextBooking = { ...updated, notificationIds };
      await persistBookings(bookings.map((booking) => (booking.id === id ? nextBooking : booking)));
      return nextBooking;
    },
    [bookings, persistBookings, settings],
  );

  const deleteBooking = useCallback(
    async (id: string) => {
      const existing = bookings.find((booking) => booking.id === id);
      if (existing) {
        await cancelBookingNotifications(existing.notificationIds);
      }
      await persistBookings(bookings.filter((booking) => booking.id !== id));
    },
    [bookings, persistBookings],
  );

  const addReceiptImage = useCallback(
    async (bookingId: string, source: 'camera' | 'gallery') => {
      const permission =
        source === 'camera'
          ? await ImagePicker.requestCameraPermissionsAsync()
          : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        return;
      }

      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync({ quality: 0.7 })
          : await ImagePicker.launchImageLibraryAsync({
              quality: 0.7,
              allowsMultipleSelection: true,
              mediaTypes: ImagePicker.MediaTypeOptions.Images,
            });

      if (result.canceled) {
        return;
      }

      const copiedImages: ReceiptImage[] = [];
      for (const asset of result.assets) {
        copiedImages.push({
          id: createId('image'),
          uri: await copyReceiptImage(asset.uri),
          source,
          createdAt: new Date().toISOString(),
        });
      }

      const next = bookings.map((booking) =>
        booking.id === bookingId
          ? { ...booking, receiptImages: [...booking.receiptImages, ...copiedImages], updatedAt: new Date().toISOString() }
          : booking,
      );
      await persistBookings(next);
    },
    [bookings, persistBookings],
  );

  const removeReceiptImage = useCallback(
    async (bookingId: string, imageId: string) => {
      const next = bookings.map((booking) =>
        booking.id === bookingId
          ? {
              ...booking,
              receiptImages: booking.receiptImages.filter((image) => image.id !== imageId),
              updatedAt: new Date().toISOString(),
            }
          : booking,
      );
      await persistBookings(next);
    },
    [bookings, persistBookings],
  );

  const updateSettings = useCallback(async (nextSettings: Settings) => {
    setSettings(nextSettings);
    await saveSettings(nextSettings);
  }, []);

  const value = useMemo(
    () => ({
      bookings,
      settings,
      isReady,
      createBooking,
      updateBooking,
      deleteBooking,
      addReceiptImage,
      removeReceiptImage,
      updateSettings,
    }),
    [
      addReceiptImage,
      bookings,
      createBooking,
      deleteBooking,
      isReady,
      removeReceiptImage,
      settings,
      updateBooking,
      updateSettings,
    ],
  );

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBookings() {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBookings must be used within BookingProvider');
  }
  return context;
}
