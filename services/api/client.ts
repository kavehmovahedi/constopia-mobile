/**
 * Base Axios client with authentication interceptors.
 * This file only contains the client configuration - no route definitions.
 */

import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import * as SecureStore from 'expo-secure-store';
import { setupErrorHandler } from './error-handler';

// Storage keys
export const AUTH_TOKEN_KEY = 'auth_token';

// API base URL - configure based on environment
const API_BASE_URL = __DEV__ 
  ? 'http://localhost:8000/api' 
  : 'https://api.constopia.com/api';

// Create axios instance
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      const token = await SecureStore.getItemAsync(AUTH_TOKEN_KEY);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.warn('Failed to retrieve auth token:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    // Handle 401 Unauthorized - token expired or invalid
    if (error.response?.status === 401) {
      // Clear stored token
      try {
        await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY);
      } catch (e) {
        console.warn('Failed to clear auth token:', e);
      }
      
      // The auth store will handle redirecting to login
      // We emit a custom event that the store can listen to
      if (typeof global !== 'undefined') {
        (global as any).authTokenExpired?.();
      }
    }
    
    return Promise.reject(error);
  }
);

// Setup global error handling (toasts)
setupErrorHandler(apiClient);

// Helper to set auth token
export async function setAuthToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(AUTH_TOKEN_KEY, token);
}

// Helper to clear auth token
export async function clearAuthToken(): Promise<void> {
  await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY);
}

// Helper to get auth token
export async function getAuthToken(): Promise<string | null> {
  return SecureStore.getItemAsync(AUTH_TOKEN_KEY);
}

export default apiClient;
