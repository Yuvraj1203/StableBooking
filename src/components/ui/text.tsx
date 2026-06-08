import { ReactNode } from 'react';
import { StyleSheet, Text, TextProps } from 'react-native';

import { colors } from '@/constants/theme';

type AppTextProps = TextProps & {
  variant?: 'hero' | 'title' | 'subtitle' | 'body' | 'small' | 'label';
  color?: string;
  children: ReactNode;
};

export function AppText({ variant = 'body', color = colors.text, style, children, ...props }: AppTextProps) {
  return (
    <Text {...props} style={[styles.base, styles[variant], { color }, style]}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    fontFamily: 'System',
    letterSpacing: 0,
  },
  hero: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '800',
  },
  title: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 17,
    lineHeight: 23,
    fontWeight: '700',
  },
  body: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '500',
  },
  small: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
});
