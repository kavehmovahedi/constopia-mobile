/**
 * Biometric prompt screen.
 * Shown when the app resumes and biometric re-authentication is required.
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useThemeColor } from '../../hooks/use-theme-color';
import { Colors, Spacing, BorderRadius, Typography } from '../../constants/theme';
import { Button } from '../../components/ui';
import {
  checkBiometricAvailability,
  authenticateWithBiometric,
  updateLastActivity,
} from '../../services/auth/biometric';
import { useAuthStore } from '../../stores/auth-store';

export default function BiometricPromptScreen() {
  const insets = useSafeAreaInsets();
  
  // Theme colors
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const textSecondary = useThemeColor({}, 'textSecondary');
  const primary = useThemeColor({}, 'primary');
  const errorColor = useThemeColor({}, 'error');
  
  // State
  const [biometricType, setBiometricType] = useState('Biometric');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [error, setError] = useState('');
  
  // Auth store
  const { logout } = useAuthStore();
  
  // Check biometric type on mount
  useEffect(() => {
    async function checkBiometric() {
      const availability = await checkBiometricAvailability();
      setBiometricType(availability.displayName || 'Biometric');
      
      // Automatically prompt on mount
      handleAuthenticate();
    }
    checkBiometric();
  }, []);
  
  // Handle biometric authentication
  const handleAuthenticate = async () => {
    setIsAuthenticating(true);
    setError('');
    
    try {
      const success = await authenticateWithBiometric('Verify your identity to continue');
      
      if (success) {
        await updateLastActivity();
        router.back();
      } else {
        setError('Authentication failed. Please try again.');
      }
    } catch {
      setError('An error occurred. Please try again.');
    } finally {
      setIsAuthenticating(false);
    }
  };
  
  // Handle use password instead
  const handleUsePassword = async () => {
    await logout();
    router.replace('/(auth)/login');
  };
  
  const getIcon = () => {
    if (biometricType.includes('Face')) {
      return 'scan';
    }
    return 'finger-print';
  };
  
  return (
    <View
      style={[
        styles.container,
        { backgroundColor, paddingTop: insets.top, paddingBottom: insets.bottom },
      ]}
    >
      <View style={styles.content}>
        {/* Icon */}
        <View style={[styles.iconContainer, { backgroundColor: primary + '20' }]}>
          <Ionicons name={getIcon()} size={64} color={primary} />
        </View>
        
        {/* Title */}
        <Text style={[styles.title, { color: textColor }]}>
          Verify your identity
        </Text>
        <Text style={[styles.subtitle, { color: textSecondary }]}>
          Use {biometricType} to continue using Constopia
        </Text>
        
        {/* Error message */}
        {error && (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={16} color={errorColor} />
            <Text style={[styles.errorText, { color: errorColor }]}>{error}</Text>
          </View>
        )}
        
        {/* Authenticate button */}
        <Button
          title={`Use ${biometricType}`}
          onPress={handleAuthenticate}
          loading={isAuthenticating}
          fullWidth
          leftIcon={
            <Ionicons
              name={getIcon()}
              size={20}
              color={Colors.brand.secondary}
            />
          }
          style={styles.authButton}
        />
        
        {/* Use password instead */}
        <TouchableOpacity
          style={styles.passwordButton}
          onPress={handleUsePassword}
        >
          <Text style={[styles.passwordButtonText, { color: textSecondary }]}>
            Use password instead
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  title: {
    fontSize: Typography.sizes.xxl,
    fontWeight: Typography.weights.bold,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: Typography.sizes.md,
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.light.errorBackground,
    borderRadius: BorderRadius.sm,
  },
  errorText: {
    fontSize: Typography.sizes.sm,
    marginLeft: Spacing.xs,
  },
  authButton: {
    marginBottom: Spacing.lg,
  },
  passwordButton: {
    padding: Spacing.sm,
  },
  passwordButtonText: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.medium,
  },
});
