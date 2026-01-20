/**
 * Authentication API service.
 * Handles login, register, logout, and user data fetching.
 */

import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { apiClient, setAuthToken, clearAuthToken } from '../api';
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  ForgotPasswordRequest,
  ForgotPasswordResponse,
  UserResponse,
} from './types';

/**
 * Get a descriptive device name for the token
 */
function getDeviceName(): string {
  const deviceName = Device.deviceName;
  const modelName = Device.modelName;
  const osName = Platform.OS === 'ios' ? 'iOS' : 'Android';
  const osVersion = Platform.Version;
  
  if (deviceName) {
    return `${deviceName} (${osName} ${osVersion})`;
  }
  
  if (modelName) {
    return `${modelName} (${osName} ${osVersion})`;
  }
  
  return `Mobile ${osName} ${osVersion}`;
}

/**
 * Login with email and password.
 * Returns the auth token on success.
 */
export async function login(credentials: LoginRequest): Promise<LoginResponse> {
  const response = await apiClient.post<LoginResponse>('/auth/token', {
    ...credentials,
    device_name: credentials.device_name || getDeviceName(),
  });
  
  // Store the token securely
  await setAuthToken(response.data.token);
  
  return response.data;
}

/**
 * Register a new user account.
 * Returns auth token and automatically logs in the user.
 */
export async function register(data: RegisterRequest): Promise<LoginResponse> {
  const response = await apiClient.post<LoginResponse>('/auth/register', {
    ...data,
    device_name: getDeviceName(),
  });
  
  // Store the token securely
  await setAuthToken(response.data.token);
  
  return response.data;
}

/**
 * Logout the current user.
 * Revokes the current token on the server.
 */
export async function logout(): Promise<void> {
  try {
    await apiClient.post('/auth/logout');
  } catch (error) {
    // Even if the server request fails, clear local token
    console.warn('Logout request failed:', error);
  } finally {
    await clearAuthToken();
  }
}

/**
 * Fetch the currently authenticated user's data.
 * Includes user, business account, permissions, and wallet.
 */
export async function fetchUser(): Promise<UserResponse> {
  const response = await apiClient.get<UserResponse>('/auth/user');
  return response.data;
}

/**
 * Request a password reset email.
 */
export async function forgotPassword(
  data: ForgotPasswordRequest
): Promise<ForgotPasswordResponse> {
  const response = await apiClient.post<ForgotPasswordResponse>(
    '/auth/forgot-password',
    data
  );
  return response.data;
}

/**
 * Refresh the current user's data.
 * Useful after profile updates or permission changes.
 */
export async function refreshUser(): Promise<UserResponse> {
  return fetchUser();
}

/**
 * Check if there's a valid stored token.
 * Does not validate with the server - use fetchUser() for that.
 */
export async function hasStoredToken(): Promise<boolean> {
  try {
    const { getAuthToken } = await import('../api');
    const token = await getAuthToken();
    return token !== null;
  } catch {
    return false;
  }
}
