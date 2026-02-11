import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, TextInput } from '@/components/ui';
import { BorderRadius, Spacing, Typography } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useForgotPasswordScreen } from '../hooks/useForgotPasswordScreen';
import { AuthLanguageToggle } from './AuthLanguageToggle';

export function ForgotPasswordScreen(): React.ReactElement {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation('auth');

  const model = useForgotPasswordScreen({ t });

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSecondary = useThemeColor({}, 'textSecondary');
  const primary = useThemeColor({}, 'primary');
  const successBackground = useThemeColor({}, 'successBackground');
  const success = useThemeColor({}, 'success');

  const submit = useCallback(async () => {
    try {
      await model.handleSubmit();
    } catch {
      // Toast handled in hook.
    }
  }, [model]);

  if (model.isSuccess) {
    return (
      <View style={[styles.container, { backgroundColor }]}>
        <View
          style={[
            styles.successContent,
            { paddingTop: insets.top + Spacing.xxxl, paddingBottom: insets.bottom + Spacing.xl },
          ]}
        >
          <AuthLanguageToggle />

          <View style={[styles.successIcon, { backgroundColor: successBackground }]}
          >
            <Ionicons name="mail" size={48} color={success} />
          </View>

          <Text style={[styles.successTitle, { color: textColor }]}>{t('forgotPassword.success.title')}</Text>
          <Text style={[styles.successMessage, { color: textSecondary }]}>
            {t('forgotPassword.success.messagePrefix')}{'\n'}
            <Text style={{ fontWeight: Typography.weights.semibold }}>{model.email}</Text>
          </Text>

          <Button
            title={t('forgotPassword.success.backToLogin')}
            onPress={() => router.replace('/(auth)/login')}
            fullWidth
            style={styles.successButton}
          />

          <TouchableOpacity onPress={model.handleRetry} style={styles.resendButton} accessibilityRole="button">
            <Text style={[styles.resendText, { color: primary }]}>{t('forgotPassword.success.retry')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor }]}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + Spacing.lg, paddingBottom: insets.bottom + Spacing.xl },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <AuthLanguageToggle />

        <TouchableOpacity style={styles.backButton} onPress={() => router.back()} accessibilityRole="button">
          <Ionicons name="arrow-back" size={24} color={textColor} />
        </TouchableOpacity>

        <View style={styles.header}>
          <View style={[styles.iconContainer, { backgroundColor: `${primary}20` }]}>
            <Ionicons name="lock-closed" size={32} color={primary} />
          </View>
          <Text style={[styles.title, { color: textColor }]}>{t('forgotPassword.title')}</Text>
          <Text style={[styles.subtitle, { color: textSecondary }]}>{t('forgotPassword.subtitle')}</Text>
        </View>

        <View style={styles.form}>
          <TextInput
            label={t('forgotPassword.emailLabel')}
            value={model.email}
            onChangeText={(text) => {
              model.setEmail(text);
              if (model.error) model.clearError();
            }}
            error={model.error}
            placeholder={t('forgotPassword.emailPlaceholder')}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
            autoFocus
            textContentType="emailAddress"
            returnKeyType="done"
            onSubmitEditing={submit}
          />

          <Button title={t('forgotPassword.sendResetLink')} onPress={submit} loading={model.isLoading} fullWidth />
        </View>

        <TouchableOpacity
          style={styles.backToLogin}
          onPress={() => router.replace('/(auth)/login')}
          accessibilityRole="button"
        >
          <Ionicons name="arrow-back" size={16} color={textSecondary} />
          <Text style={[styles.backToLoginText, { color: textSecondary }]}>{t('forgotPassword.backToLogin')}</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.xl,
  },
  backButton: {
    marginBottom: Spacing.lg,
    padding: Spacing.xs,
    marginLeft: -Spacing.xs,
    alignSelf: 'flex-start',
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xxxl,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  title: {
    fontSize: Typography.sizes.xxl,
    fontWeight: Typography.weights.bold,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: Typography.sizes.md,
    textAlign: 'center',
    lineHeight: Typography.sizes.md * Typography.lineHeights.relaxed,
    paddingHorizontal: Spacing.lg,
  },
  form: {
    marginBottom: Spacing.xl,
  },
  backToLogin: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 'auto',
  },
  backToLoginText: {
    fontSize: Typography.sizes.md,
    marginLeft: Spacing.xs,
  },
  successContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  successIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  successTitle: {
    fontSize: Typography.sizes.xxl,
    fontWeight: Typography.weights.bold,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  successMessage: {
    fontSize: Typography.sizes.md,
    textAlign: 'center',
    lineHeight: Typography.sizes.md * Typography.lineHeights.relaxed,
    marginBottom: Spacing.xxxl,
  },
  successButton: {
    marginBottom: Spacing.lg,
  },
  resendButton: {
    padding: Spacing.sm,
  },
  resendText: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
  },
});
