import { ReactNode } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/text';
import { colors, radius, spacing } from '@/constants/theme';

type AppShellProps = {
  children: ReactNode;
  scroll?: boolean;
};

export function AppShell({ children, scroll = true }: AppShellProps) {
  const insets = useSafeAreaInsets();
  const content = <View style={styles.content}>{children}</View>;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      {scroll ? (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, spacing.lg) + 88 },
          ]}>
          {content}
        </ScrollView>
      ) : (
        content
      )}
    </SafeAreaView>
  );
}

export function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <TextTitle>{title}</TextTitle>
        {action}
      </View>
      {children}
    </View>
  );
}

export function TextTitle({ children }: { children: ReactNode }) {
  return (
    <View style={styles.titleWrap}>
      <AppText variant="title">{children}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
  },
  content: {
    width: '100%',
    maxWidth: 820,
    paddingHorizontal: spacing.md,
    paddingTop: Platform.OS === 'web' ? spacing.lg : spacing.sm,
    gap: spacing.md,
  },
  section: {
    gap: spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  titleWrap: {
    borderRadius: radius.sm,
  },
});
