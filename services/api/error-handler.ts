/**
 * Global error handler for API responses.
 * Shows toast notifications for common error types.
 */

import { AxiosError, AxiosInstance } from 'axios';
import Toast from 'react-native-toast-message';

export interface ApiErrorResponse {
  message?: string;
  errors?: Record<string, string[]>;
}

/**
 * Extract a user-friendly error message from an API error
 */
export function getErrorMessage(error: AxiosError<ApiErrorResponse>): string {
  // Network error (no response)
  if (!error.response) {
    if (error.code === 'ECONNABORTED') {
      return 'Request timed out. Please check your connection.';
    }
    return 'Network error. Please check your internet connection.';
  }

  const { status, data } = error.response;

  // Server provided a message
  if (data?.message) {
    return data.message;
  }

  // Validation errors - combine first error from each field
  if (data?.errors) {
    const firstError = Object.values(data.errors)[0];
    if (Array.isArray(firstError) && firstError.length > 0) {
      return firstError[0];
    }
  }

  // Default messages based on status code
  switch (status) {
    case 400:
      return 'Invalid request. Please check your input.';
    case 401:
      return 'Session expired. Please log in again.';
    case 403:
      return 'You do not have permission to perform this action.';
    case 404:
      return 'The requested resource was not found.';
    case 422:
      return 'Validation error. Please check your input.';
    case 429:
      return 'Too many requests. Please wait a moment.';
    case 500:
    case 502:
    case 503:
      return 'Server error. Please try again later.';
    default:
      return 'An unexpected error occurred.';
  }
}

/**
 * Show an error toast notification
 */
export function showErrorToast(message: string, title: string = 'Error'): void {
  Toast.show({
    type: 'error',
    text1: title,
    text2: message,
    position: 'top',
    visibilityTime: 4000,
    autoHide: true,
    topOffset: 60,
  });
}

/**
 * Show a success toast notification
 */
export function showSuccessToast(message: string, title: string = 'Success'): void {
  Toast.show({
    type: 'success',
    text1: title,
    text2: message,
    position: 'top',
    visibilityTime: 3000,
    autoHide: true,
    topOffset: 60,
  });
}

/**
 * Show an info toast notification
 */
export function showInfoToast(message: string, title: string = 'Info'): void {
  Toast.show({
    type: 'info',
    text1: title,
    text2: message,
    position: 'top',
    visibilityTime: 3000,
    autoHide: true,
    topOffset: 60,
  });
}

// Endpoints that should not show global error toasts
// (errors are handled locally in the component)
const SILENT_ENDPOINTS = [
  '/auth/token', // Login errors shown in form
  '/auth/register', // Register errors shown in form
];

/**
 * Setup global error handling on an Axios instance
 */
export function setupErrorHandler(client: AxiosInstance): void {
  client.interceptors.response.use(
    (response) => response,
    (error: AxiosError<ApiErrorResponse>) => {
      // Check if this endpoint should be silent
      const requestUrl = error.config?.url || '';
      const isSilent = SILENT_ENDPOINTS.some((endpoint) => 
        requestUrl.includes(endpoint)
      );

      // Don't show toast for 401 (handled by auth flow) or silent endpoints
      if (!isSilent && error.response?.status !== 401) {
        const message = getErrorMessage(error);
        showErrorToast(message);
      }

      return Promise.reject(error);
    }
  );
}
