/**
 * Register screen.
 * Handles new user registration.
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
import { Link, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useThemeColor } from '../../hooks/use-theme-color';
import { Spacing, Typography } from '../../constants/theme';
import { Button, TextInput } from '../../components/ui';
import { useAuthStore } from '../../stores/auth-store';
import { showErrorToast } from '../../services/api';
import { getErrorMessage } from '../../services/api/error-handler';
import { AxiosError } from 'axios';

interface FormErrors {
  first_name?: string;
  last_name?: string;
  email?: string;
  password?: string;
  password_confirmation?: string;
}

export default function RegisterScreen() {
  const insets = useSafeAreaInsets();
  
  // Theme colors
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSecondary = useThemeColor({}, 'textSecondary');
  const primary = useThemeColor({}, 'primary');
  
  // Auth store
  const { register, isLoading } = useAuthStore();
  
  // Form state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  
  // Validate form
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    
    if (!firstName.trim()) {
      newErrors.first_name = 'First name is required';
    }
    
    if (!lastName.trim()) {
      newErrors.last_name = 'Last name is required';
    }
    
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
    
    if (!passwordConfirmation) {
      newErrors.password_confirmation = 'Please confirm your password';
    } else if (password !== passwordConfirmation) {
      newErrors.password_confirmation = 'Passwords do not match';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  // Handle registration
  const handleRegister = async () => {
    if (!validateForm()) return;
    
    try {
      await register({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        email: email.trim(),
        password,
        password_confirmation: passwordConfirmation,
      });
      router.replace('/(tabs)');
    } catch (error) {
      const axiosError = error as AxiosError<{ errors?: Record<string, string[]> }>;
      
      // Handle validation errors from server
      if (axiosError.response?.status === 422 && axiosError.response.data?.errors) {
        const serverErrors = axiosError.response.data.errors;
        const formErrors: FormErrors = {};
        
        Object.entries(serverErrors).forEach(([field, messages]) => {
          if (messages.length > 0) {
            formErrors[field as keyof FormErrors] = messages[0];
          }
        });
        
        setErrors(formErrors);
      } else {
        const message = getErrorMessage(axiosError);
        showErrorToast(message, 'Registration Failed');
      }
    }
  };
  
  const clearError = (field: keyof FormErrors) => {
    if (errors[field]) {
      setErrors({ ...errors, [field]: undefined });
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
          <Text style={[styles.title, { color: textColor }]}>Create account</Text>
          <Text style={[styles.subtitle, { color: textSecondary }]}>
            Join Constopia to manage your construction projects
          </Text>
        </View>
        
        {/* Registration Form */}
        <View style={styles.form}>
          <View style={styles.nameRow}>
            <View style={styles.nameField}>
              <TextInput
                label="First Name"
                value={firstName}
                onChangeText={(text) => {
                  setFirstName(text);
                  clearError('first_name');
                }}
                error={errors.first_name}
                placeholder="John"
                autoCapitalize="words"
                autoComplete="given-name"
              />
            </View>
            <View style={styles.nameField}>
              <TextInput
                label="Last Name"
                value={lastName}
                onChangeText={(text) => {
                  setLastName(text);
                  clearError('last_name');
                }}
                error={errors.last_name}
                placeholder="Doe"
                autoCapitalize="words"
                autoComplete="family-name"
              />
            </View>
          </View>
          
          <TextInput
            label="Email"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              clearError('email');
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
              clearError('password');
            }}
            error={errors.password}
            placeholder="Create a strong password"
            secureTextEntry={!showPassword}
            autoComplete="new-password"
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
          
          <TextInput
            label="Confirm Password"
            value={passwordConfirmation}
            onChangeText={(text) => {
              setPasswordConfirmation(text);
              clearError('password_confirmation');
            }}
            error={errors.password_confirmation}
            placeholder="Confirm your password"
            secureTextEntry={!showPassword}
            autoComplete="new-password"
          />
          
          <Button
            title="Create Account"
            onPress={handleRegister}
            loading={isLoading}
            fullWidth
            style={styles.registerButton}
          />
        </View>
        
        {/* Terms */}
        <Text style={[styles.terms, { color: textSecondary }]}>
          By creating an account, you agree to our{' '}
          <Text style={{ color: primary }}>Terms of Service</Text> and{' '}
          <Text style={{ color: primary }}>Privacy Policy</Text>
        </Text>
        
        {/* Login Link */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: textSecondary }]}>
            Already have an account?{' '}
          </Text>
          <Link href="/(auth)/login" asChild>
            <TouchableOpacity>
              <Text style={[styles.footerLink, { color: primary }]}>Sign in</Text>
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
