import { Ionicons } from '@expo/vector-icons';
import { Link, router } from 'expo-router';
import React, { useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { TextInput as RNTextInput } from 'react-native';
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
import { useLoginScreen } from '../hooks/useLoginScreen';
import { AuthLanguageToggle } from './AuthLanguageToggle';

export function LoginScreen(): React.ReactElement {
  const insets = useSafeAreaInsets();
  const passwordRef = useRef<RNTextInput | null>(null);

  const { t } = useTranslation('auth');

  const model = useLoginScreen({ t });

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSecondary = useThemeColor({}, 'textSecondary');
  const primary = useThemeColor({}, 'primary');
  const primaryForeground = useThemeColor({}, 'primaryForeground');
  const surfaceSecondary = useThemeColor({}, 'surfaceSecondary');

  const submitLogin = useCallback(async () => {
    try {
      await model.handleLogin();
      router.replace('/(tabs)');
    } catch {
      // Toast handled in hook.
    }
  }, [model]);

  const submitSocial = useCallback(
    async (provider: 'google' | 'linkedin') => {
      try {
        await model.handleSocialLogin(provider);
        router.replace('/(tabs)');
      } catch {
        // Toast handled in hook.
      }
    },
    [model]
  );

  const submitBiometric = useCallback(async () => {
    try {
      await model.handleBiometricLogin();
      router.replace('/(tabs)');
    } catch {
      // Toast handled in hook.
    }
  }, [model]);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor }]}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + Spacing.xl, paddingBottom: insets.bottom + Spacing.xl },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <AuthLanguageToggle />

        <View style={styles.header}>
          <View style={[styles.logoContainer, { backgroundColor: primary }]}>
            <Text style={[styles.logoText, { color: primaryForeground }]}>C</Text>
          </View>
          <Text style={[styles.title, { color: textColor }]}>{t('login.title')}</Text>
          <Text style={[styles.subtitle, { color: textSecondary }]}>{t('login.subtitle')}</Text>
        </View>

        <View style={styles.form}>
          <TextInput
            label={t('login.emailLabel')}
            value={model.email}
            onChangeText={(text) => {
              model.setEmail(text);
              model.clearError('email');
            }}
            error={model.errors.email}
            placeholder={t('login.emailPlaceholder')}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
            textContentType="emailAddress"
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
          />

          <TextInput
            ref={passwordRef}
            label={t('login.passwordLabel')}
            value={model.password}
            onChangeText={(text) => {
              model.setPassword(text);
              model.clearError('password');
            }}
            error={model.errors.password}
            placeholder={t('login.passwordPlaceholder')}
            secureTextEntry={!model.showPassword}
            autoComplete="password"
            textContentType="password"
            returnKeyType="done"
            onSubmitEditing={submitLogin}
            rightElement={
              <TouchableOpacity
                onPress={model.toggleShowPassword}
                accessibilityRole="button"
                accessibilityLabel={model.showPassword ? t('login.hidePassword') : t('login.showPassword')}
              >
                <Ionicons name={model.showPassword ? 'eye-off' : 'eye'} size={20} color={textSecondary} />
              </TouchableOpacity>
            }
          />

          <Link href="/(auth)/forgot-password" asChild>
            <TouchableOpacity style={styles.forgotPassword}>
              <Text style={[styles.forgotPasswordText, { color: primary }]}>{t('login.forgotPassword')}</Text>
            </TouchableOpacity>
          </Link>

          <Button
            title={t('login.signIn')}
            onPress={submitLogin}
            loading={model.isLoading}
            fullWidth
            style={styles.loginButton}
          />

          <View style={styles.socialButtons}>
            <Button
              title={t('login.continueWithGoogle')}
              variant="outline"
              fullWidth
              loading={model.isLoading}
              onPress={() => submitSocial('google')}
              leftIcon={<Ionicons name="logo-google" size={18} color={textColor} />}
              style={styles.socialButton}
            />
            <Button
              title={t('login.continueWithLinkedIn')}
              variant="outline"
              fullWidth
              loading={model.isLoading}
              onPress={() => submitSocial('linkedin')}
              leftIcon={<Ionicons name="logo-linkedin" size={18} color={textColor} />}
              style={styles.socialButton}
            />
          </View>

          {model.biometricAvailable && model.biometricEnabled && (
            <TouchableOpacity
              style={[styles.biometricButton, { backgroundColor: surfaceSecondary }]}
              onPress={submitBiometric}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={t('login.signInWithBiometric', { type: model.biometricType })}
            >
              <Ionicons name={model.biometricIconName as any} size={24} color={primary} />
              <Text style={[styles.biometricText, { color: textColor }]}>
                {t('login.signInWithBiometric', { type: model.biometricType })}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: textSecondary }]}>{t('login.noAccount')} </Text>
          <Link href="/(auth)/register" asChild>
            <TouchableOpacity>
              <Text style={[styles.footerLink, { color: primary }]}>{t('login.signUp')}</Text>
            </TouchableOpacity>
          </Link>
        </View>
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
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xxxl,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.xl,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  logoText: {
    fontSize: 40,
    fontWeight: Typography.weights.bold,
  },
  title: {
    fontSize: Typography.sizes.xxl,
    fontWeight: Typography.weights.bold,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: Typography.sizes.md,
    textAlign: 'center',
  },
  form: {
    marginBottom: Spacing.xl,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginTop: -Spacing.sm,
    marginBottom: Spacing.lg,
  },
  forgotPasswordText: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
  },
  loginButton: {
    marginTop: Spacing.sm,
  },
  socialButtons: {
    marginTop: Spacing.lg,
    gap: Spacing.sm,
  },
  socialButton: {
    backgroundColor: 'transparent',
  },
  biometricButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.lg,
  },
  biometricText: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.medium,
    marginLeft: Spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 'auto',
  },
  footerText: {
    fontSize: Typography.sizes.md,
  },
  footerLink: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.semibold,
  },
});
