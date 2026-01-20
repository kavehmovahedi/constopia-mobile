/**
 * Login screen.
 * Handles email/password login and biometric authentication.
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Link, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useThemeColor } from '../../hooks/use-theme-color';
import { Spacing, BorderRadius, Typography } from '../../constants/theme';
import { Button, TextInput } from '../../components/ui';
import { useAuthStore } from '../../stores/auth-store';
import {
  checkBiometricAvailability,
  biometricLogin,
  isBiometricLoginEnabled,
} from '../../services/auth/biometric';
import { showErrorToast, ApiErrorResponse } from '../../services/api';
import { getErrorMessage } from '../../services/api/error-handler';
import type { AxiosError } from 'axios';

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  
  // Theme colors
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSecondary = useThemeColor({}, 'textSecondary');
  const primary = useThemeColor({}, 'primary');
  const surfaceSecondary = useThemeColor({}, 'surfaceSecondary');
  
  // Auth store
  const { login, isLoading } = useAuthStore();
  
  // Form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  
  // Biometric state
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [biometricType, setBiometricType] = useState('');
  
  // Check biometric availability on mount
  useEffect(() => {
    async function checkBiometric() {
      const availability = await checkBiometricAvailability();
      setBiometricAvailable(availability.available);
      setBiometricType(availability.displayName);
      
      const enabled = await isBiometricLoginEnabled();
      setBiometricEnabled(enabled);
    }
    checkBiometric();
  }, []);
  
  // Validate form
  const validateForm = (): boolean => {
    const newErrors: { email?: string; password?: string } = {};
    
    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Please enter a valid email';
    }
    
    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  // Handle login
  const handleLogin = async () => {
    if (!validateForm()) return;
    
    try {
      await login({ email: email.trim(), password });
      router.replace('/(tabs)');
    } catch (error) {
      const message = getErrorMessage(error as AxiosError<ApiErrorResponse>);
      showErrorToast(message, 'Login Failed');
    }
  };
  
  // Handle biometric login
  const handleBiometricLogin = async () => {
    try {
      await biometricLogin();
      router.replace('/(tabs)');
    } catch (error) {
      showErrorToast(
        error instanceof Error ? error.message : 'Biometric login failed',
        'Authentication Failed'
      );
    }
  };
  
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
        {/* Logo and Header */}
        <View style={styles.header}>
          <View style={[styles.logoContainer, { backgroundColor: primary }]}>
            <Text style={styles.logoText}>C</Text>
          </View>
          <Text style={[styles.title, { color: textColor }]}>Welcome back</Text>
          <Text style={[styles.subtitle, { color: textSecondary }]}>
            Sign in to your Constopia account
          </Text>
        </View>
        
        {/* Login Form */}
        <View style={styles.form}>
          <TextInput
            label="Email"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              if (errors.email) setErrors({ ...errors, email: undefined });
            }}
            error={errors.email}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
          />
          
          <TextInput
            label="Password"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (errors.password) setErrors({ ...errors, password: undefined });
            }}
            error={errors.password}
            placeholder="Enter your password"
            secureTextEntry={!showPassword}
            autoComplete="password"
            rightElement={
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Ionicons
                  name={showPassword ? 'eye-off' : 'eye'}
                  size={20}
                  color={textSecondary}
                />
              </TouchableOpacity>
            }
          />
          
          <Link href="/(auth)/forgot-password" asChild>
            <TouchableOpacity style={styles.forgotPassword}>
              <Text style={[styles.forgotPasswordText, { color: primary }]}>
                Forgot password?
              </Text>
            </TouchableOpacity>
          </Link>
          
          <Button
            title="Sign In"
            onPress={handleLogin}
            loading={isLoading}
            fullWidth
            style={styles.loginButton}
          />
          
          {/* Biometric Login */}
          {biometricAvailable && biometricEnabled && (
            <TouchableOpacity
              style={[styles.biometricButton, { backgroundColor: surfaceSecondary }]}
              onPress={handleBiometricLogin}
              activeOpacity={0.7}
            >
              <Ionicons
                name={biometricType.includes('Face') ? 'scan' : 'finger-print'}
                size={24}
                color={primary}
              />
              <Text style={[styles.biometricText, { color: textColor }]}>
                Sign in with {biometricType}
              </Text>
            </TouchableOpacity>
          )}
        </View>
        
        {/* Register Link */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: textSecondary }]}>
            Don&apos;t have an account?{' '}
          </Text>
          <Link href="/(auth)/register" asChild>
            <TouchableOpacity>
              <Text style={[styles.footerLink, { color: primary }]}>Sign up</Text>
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
    color: '#1a1a1a',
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
