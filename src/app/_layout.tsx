import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useColorScheme } from 'react-native';

import { BookingProvider } from '@/providers/booking-provider';

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <BookingProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="booking/new" options={{ presentation: 'modal' }} />
          <Stack.Screen name="booking/[id]/index" />
          <Stack.Screen name="booking/[id]/edit" options={{ presentation: 'modal' }} />
        </Stack>
      </BookingProvider>
    </ThemeProvider>
  );
}
