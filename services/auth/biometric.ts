/**
 * Biometric authentication service.
 * Handles Face ID, Touch ID, and Fingerprint authentication.
 */

import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { login } from './api';
import type { LoginResponse } from './types';

// Storage keys for biometric credentials
const BIOMETRIC_ENABLED_KEY = 'biometric_enabled';
const BIOMETRIC_EMAIL_KEY = 'biometric_email';
const BIOMETRIC_PASSWORD_KEY = 'biometric_password';

export type BiometricType = 'fingerprint' | 'facial' | 'iris' | 'none';

export interface BiometricAvailability {
  available: boolean;
  biometricType: BiometricType;
  displayName: string;
}

/**
 * Check if biometric authentication is available on this device.
 */
export async function checkBiometricAvailability(): Promise<BiometricAvailability> {
  try {
    // Check if device has biometric hardware
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    if (!hasHardware) {
      return { available: false, biometricType: 'none', displayName: '' };
    }

    // Check if biometrics are enrolled
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    if (!isEnrolled) {
      return { available: false, biometricType: 'none', displayName: '' };
    }

    // Get supported authentication types
    const supportedTypes = await LocalAuthentication.supportedAuthenticationTypesAsync();
    
    let biometricType: BiometricType = 'fingerprint';
    let displayName = 'Fingerprint';

    if (supportedTypes.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
      biometricType = 'facial';
      displayName = Platform.OS === 'ios' ? 'Face ID' : 'Face Recognition';
    } else if (supportedTypes.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
      biometricType = 'fingerprint';
      displayName = Platform.OS === 'ios' ? 'Touch ID' : 'Fingerprint';
    } else if (supportedTypes.includes(LocalAuthentication.AuthenticationType.IRIS)) {
      biometricType = 'iris';
      displayName = 'Iris Scanner';
    }

    return { available: true, biometricType, displayName };
  } catch (error) {
    console.warn('Failed to check biometric availability:', error);
    return { available: false, biometricType: 'none', displayName: '' };
  }
}

/**
 * Prompt the user for biometric authentication.
 * Returns true if authentication was successful.
 */
export async function authenticateWithBiometric(
  promptMessage: string = 'Authenticate to login'
): Promise<boolean> {
  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage,
      fallbackLabel: 'Use password',
      cancelLabel: 'Cancel',
      disableDeviceFallback: false,
    });

    return result.success;
  } catch (error) {
    console.warn('Biometric authentication failed:', error);
    return false;
  }
}

/**
 * Enable biometric login by storing credentials securely.
 * Call this after a successful password login.
 */
export async function enableBiometricLogin(
  email: string,
  password: string
): Promise<void> {
  // First verify biometrics are available
  const { available } = await checkBiometricAvailability();
  if (!available) {
    throw new Error('Biometric authentication is not available on this device');
  }

  // Prompt for biometric verification before storing
  const authenticated = await authenticateWithBiometric(
    'Verify your identity to enable biometric login'
  );
  
  if (!authenticated) {
    throw new Error('Biometric verification failed');
  }

  // Store credentials securely
  await SecureStore.setItemAsync(BIOMETRIC_EMAIL_KEY, email);
  await SecureStore.setItemAsync(BIOMETRIC_PASSWORD_KEY, password);
  await SecureStore.setItemAsync(BIOMETRIC_ENABLED_KEY, 'true');
}

/**
 * Disable biometric login and clear stored credentials.
 */
export async function disableBiometricLogin(): Promise<void> {
  await SecureStore.deleteItemAsync(BIOMETRIC_EMAIL_KEY);
  await SecureStore.deleteItemAsync(BIOMETRIC_PASSWORD_KEY);
  await SecureStore.deleteItemAsync(BIOMETRIC_ENABLED_KEY);
}

/**
 * Check if biometric login is enabled for this device.
 */
export async function isBiometricLoginEnabled(): Promise<boolean> {
  try {
    const enabled = await SecureStore.getItemAsync(BIOMETRIC_ENABLED_KEY);
    return enabled === 'true';
  } catch {
    return false;
  }
}

/**
 * Login using stored biometric credentials.
 * Prompts for biometric verification first.
 */
export async function biometricLogin(): Promise<LoginResponse> {
  // Check if biometric login is enabled
  const enabled = await isBiometricLoginEnabled();
  if (!enabled) {
    throw new Error('Biometric login is not enabled');
  }

  // Prompt for biometric verification
  const authenticated = await authenticateWithBiometric('Login to Constopia');
  if (!authenticated) {
    throw new Error('Biometric authentication failed');
  }

  // Retrieve stored credentials
  const email = await SecureStore.getItemAsync(BIOMETRIC_EMAIL_KEY);
  const password = await SecureStore.getItemAsync(BIOMETRIC_PASSWORD_KEY);

  if (!email || !password) {
    // Credentials are missing - disable biometric login
    await disableBiometricLogin();
    throw new Error('Stored credentials not found. Please login with password.');
  }

  // Login with stored credentials
  return login({ email, password });
}

/**
 * Get the last activity timestamp for biometric re-authentication.
 * Used to determine if we should prompt for biometric on app resume.
 */
const LAST_ACTIVITY_KEY = 'last_activity_timestamp';
const BIOMETRIC_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes

export async function updateLastActivity(): Promise<void> {
  await SecureStore.setItemAsync(LAST_ACTIVITY_KEY, Date.now().toString());
}

export async function shouldPromptBiometric(): Promise<boolean> {
  try {
    // First check if biometric is enabled
    const enabled = await isBiometricLoginEnabled();
    if (!enabled) {
      return false;
    }

    // Check last activity
    const lastActivity = await SecureStore.getItemAsync(LAST_ACTIVITY_KEY);
    if (!lastActivity) {
      return true; // No activity recorded, prompt for safety
    }

    const timeSinceActivity = Date.now() - parseInt(lastActivity, 10);
    return timeSinceActivity > BIOMETRIC_TIMEOUT_MS;
  } catch {
    return false;
  }
}
