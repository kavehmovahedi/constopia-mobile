import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View, type ViewStyle } from 'react-native';

import { Spacing, Typography } from '@/constants/theme';
import { useAppLanguage } from '@/hooks/use-app-language';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { SupportedLanguage } from '@/i18n/resources';

export function LanguageToggle({ style }: { style?: ViewStyle }): React.ReactElement {
  const text = useThemeColor({}, 'text');
  const textSecondary = useThemeColor({}, 'textSecondary');
  const border = useThemeColor({}, 'border');
  const surfaceSecondary = useThemeColor({}, 'surfaceSecondary');

  const { language, options, changeLanguage } = useAppLanguage();

  const handlePress = (lng: SupportedLanguage) => {
    changeLanguage(lng).catch(console.warn);
  };

  return (
    <View style={[styles.container, style]}>
      {options.map((opt) => {
        const selected = opt.value === language;
        return (
          <TouchableOpacity
            key={opt.value}
            onPress={() => handlePress(opt.value)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            style={[
              styles.pill,
              {
                borderColor: border,
                backgroundColor: selected ? surfaceSecondary : 'transparent',
              },
            ]}
          >
            <Text style={[styles.pillText, { color: selected ? text : textSecondary }]}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: Spacing.sm,
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  pill: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderRadius: 999,
  },
  pillText: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
  },
});
