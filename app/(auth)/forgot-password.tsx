/**
 * Forgot Password screen.
 * Handles password reset requests.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useThemeColor } from '../../hooks/use-theme-color';
import { Spacing, BorderRadius, Typography } from '../../constants/theme';
import { Button, TextInput } from '../../components/ui';
import { forgotPassword } from '../../services/auth';
import { showSuccessToast, showErrorToast, ApiErrorResponse } from '../../services/api';
import { getErrorMessage } from '../../services/api/error-handler';
import type { AxiosError } from 'axios';

export default function ForgotPasswordScreen() {
  const insets = useSafeAreaInsets();
  
  // Theme colors
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSecondary = useThemeColor({}, 'textSecondary');
  const primary = useThemeColor({}, 'primary');
  const successBackground = useThemeColor({}, 'successBackground');
  const success = useThemeColor({}, 'success');
  
  // Form state
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  
  // Validate email
  const validateEmail = (): boolean => {
    if (!email.trim()) {
      setError('Email is required');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email');
      return false;
    }
    setError('');
    return true;
  };
  
  // Handle submit
  const handleSubmit = async () => {
    if (!validateEmail()) return;
    
    setIsLoading(true);
    
    try {
      await forgotPassword({ email: email.trim() });
      setIsSuccess(true);
      showSuccessToast('Password reset email sent', 'Check your inbox');
    } catch (err) {
      const message = getErrorMessage(err as AxiosError<ApiErrorResponse>);
      showErrorToast(message, 'Request Failed');
    } finally {
      setIsLoading(false);
    }
  };
  
  // Success state
  if (isSuccess) {
    return (
      <View style={[styles.container, { backgroundColor }]}>
        <View
          style={[
            styles.successContent,
            { paddingTop: insets.top + Spacing.xxxl, paddingBottom: insets.bottom + Spacing.xl },
          ]}
        >
          <View style={[styles.successIcon, { backgroundColor: successBackground }]}>
            <Ionicons name="mail" size={48} color={success} />
          </View>
          
          <Text style={[styles.successTitle, { color: textColor }]}>
            Check your email
          </Text>
          <Text style={[styles.successMessage, { color: textSecondary }]}>
            We&apos;ve sent a password reset link to{'\n'}
            <Text style={{ fontWeight: Typography.weights.semibold }}>{email}</Text>
          </Text>
          
          <Button
            title="Back to Login"
            onPress={() => router.replace('/(auth)/login')}
            fullWidth
            style={styles.successButton}
          />
          
          <TouchableOpacity
            onPress={() => {
              setIsSuccess(false);
              setEmail('');
            }}
            style={styles.resendButton}
          >
            <Text style={[styles.resendText, { color: primary }]}>
              Didn&apos;t receive the email? Try again
            </Text>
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
        {/* Back Button */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color={textColor} />
        </TouchableOpacity>
        
        {/* Header */}
        <View style={styles.header}>
          <View style={[styles.iconContainer, { backgroundColor: primary + '20' }]}>
            <Ionicons name="lock-closed" size={32} color={primary} />
          </View>
          <Text style={[styles.title, { color: textColor }]}>Forgot password?</Text>
          <Text style={[styles.subtitle, { color: textSecondary }]}>
            No worries! Enter your email address and we&apos;ll send you a link to reset your password.
          </Text>
        </View>
        
        {/* Form */}
        <View style={styles.form}>
          <TextInput
            label="Email"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              if (error) setError('');
            }}
            error={error}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
            autoFocus
          />
          
          <Button
            title="Send Reset Link"
            onPress={handleSubmit}
            loading={isLoading}
            fullWidth
          />
        </View>
        
        {/* Back to login */}
        <TouchableOpacity
          style={styles.backToLogin}
          onPress={() => router.replace('/(auth)/login')}
        >
          <Ionicons name="arrow-back" size={16} color={textSecondary} />
          <Text style={[styles.backToLoginText, { color: textSecondary }]}>
            Back to login
          </Text>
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
  // Success state styles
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
