import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { LanguageToggle } from '@/components/language-toggle';
import { Spacing, Typography } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';

export function SettingsScreen(): React.ReactElement {
  const { t } = useTranslation('common');
  const text = useThemeColor({}, 'text');
  const textSecondary = useThemeColor({}, 'textSecondary');

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: text }]}>{t('settings.title')}</Text>
      <Text style={[styles.subtitle, { color: textSecondary }]}>
        {t('settings.languageDescription')}
      </Text>
      <Text style={[styles.sectionTitle, { color: text }]}>{t('settings.languageTitle')}</Text>
      <LanguageToggle style={styles.languageToggle} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Spacing.lg,
    paddingTop: Spacing.xl,
  },
  title: {
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.bold,
    marginBottom: Spacing.lg,
  },
  subtitle: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.medium,
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.bold,
    marginBottom: Spacing.sm,
  },
  languageToggle: {
    justifyContent: 'flex-start',
    marginBottom: 0,
  },
});
