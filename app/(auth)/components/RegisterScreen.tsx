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
import { Spacing, Typography } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useRegisterScreen } from '../hooks/useRegisterScreen';
import { AuthLanguageToggle } from './AuthLanguageToggle';

export function RegisterScreen(): React.ReactElement {
  const insets = useSafeAreaInsets();

  const firstNameRef = useRef<RNTextInput | null>(null);
  const lastNameRef = useRef<RNTextInput | null>(null);
  const emailRef = useRef<RNTextInput | null>(null);
  const passwordRef = useRef<RNTextInput | null>(null);
  const passwordConfirmationRef = useRef<RNTextInput | null>(null);

  const { t } = useTranslation('auth');
  const model = useRegisterScreen({ t });

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSecondary = useThemeColor({}, 'textSecondary');
  const primary = useThemeColor({}, 'primary');

  const submitRegister = useCallback(async () => {
    try {
      await model.handleRegister();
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
          <Text style={[styles.title, { color: textColor }]}>{t('register.title')}</Text>
          <Text style={[styles.subtitle, { color: textSecondary }]}>{t('register.subtitle')}</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.nameRow}>
            <View style={styles.nameField}>
              <TextInput
                ref={firstNameRef}
                label={t('register.firstNameLabel')}
                value={model.firstName}
                onChangeText={(text) => {
                  model.setFirstName(text);
                  model.clearError('first_name');
                }}
                error={model.errors.first_name}
                placeholder={t('register.firstNamePlaceholder')}
                autoCapitalize="words"
                autoComplete="given-name"
                returnKeyType="next"
                onSubmitEditing={() => lastNameRef.current?.focus()}
              />
            </View>
            <View style={styles.nameField}>
              <TextInput
                ref={lastNameRef}
                label={t('register.lastNameLabel')}
                value={model.lastName}
                onChangeText={(text) => {
                  model.setLastName(text);
                  model.clearError('last_name');
                }}
                error={model.errors.last_name}
                placeholder={t('register.lastNamePlaceholder')}
                autoCapitalize="words"
                autoComplete="family-name"
                returnKeyType="next"
                onSubmitEditing={() => emailRef.current?.focus()}
              />
            </View>
          </View>

          <TextInput
            ref={emailRef}
            label={t('register.emailLabel')}
            value={model.email}
            onChangeText={(text) => {
              model.setEmail(text);
              model.clearError('email');
            }}
            error={model.errors.email}
            placeholder={t('register.emailPlaceholder')}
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
            label={t('register.passwordLabel')}
            value={model.password}
            onChangeText={(text) => {
              model.setPassword(text);
              model.clearError('password');
            }}
            error={model.errors.password}
            placeholder={t('register.passwordPlaceholder')}
            secureTextEntry={!model.showPassword}
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="next"
            onSubmitEditing={() => passwordConfirmationRef.current?.focus()}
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

          <TextInput
            ref={passwordConfirmationRef}
            label={t('register.confirmPasswordLabel')}
            value={model.passwordConfirmation}
            onChangeText={(text) => {
              model.setPasswordConfirmation(text);
              model.clearError('password_confirmation');
            }}
            error={model.errors.password_confirmation}
            placeholder={t('register.confirmPasswordPlaceholder')}
            secureTextEntry={!model.showPassword}
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="done"
            onSubmitEditing={submitRegister}
          />

          <Button
            title={t('register.createAccount')}
            onPress={submitRegister}
            loading={model.isLoading}
            fullWidth
            style={styles.registerButton}
          />
        </View>

        <Text style={[styles.terms, { color: textSecondary }]}
        >
          {t('register.termsPrefix')}{' '}
          <Text style={{ color: primary }}>{t('register.terms')}</Text>{' '}
          {t('register.and')}{' '}
          <Text style={{ color: primary }}>{t('register.privacy')}</Text>
        </Text>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: textSecondary }]}>{t('register.alreadyHaveAccount')} </Text>
          <Link href="/(auth)/login" asChild>
            <TouchableOpacity>
              <Text style={[styles.footerLink, { color: primary }]}>{t('register.signIn')}</Text>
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
  backButton: {
    marginBottom: Spacing.lg,
    padding: Spacing.xs,
    marginLeft: -Spacing.xs,
    alignSelf: 'flex-start',
  },
  header: {
    marginBottom: Spacing.xl,
  },
  title: {
    fontSize: Typography.sizes.xxl,
    fontWeight: Typography.weights.bold,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: Typography.sizes.md,
  },
  form: {
    marginBottom: Spacing.lg,
  },
  nameRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  nameField: {
    flex: 1,
  },
  registerButton: {
    marginTop: Spacing.sm,
  },
  terms: {
    fontSize: Typography.sizes.sm,
    textAlign: 'center',
    lineHeight: Typography.sizes.sm * Typography.lineHeights.relaxed,
    marginBottom: Spacing.xl,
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
