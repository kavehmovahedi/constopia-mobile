/**
 * API service barrel export
 */

export { apiClient, setAuthToken, clearAuthToken, getAuthToken, AUTH_TOKEN_KEY } from './client';
export { 
  getErrorMessage, 
  showErrorToast, 
  showSuccessToast, 
  showInfoToast,
  type ApiErrorResponse,
} from './error-handler';
export { 
  addToOfflineQueue, 
  processOfflineQueue, 
  getOfflineQueueCount, 
  clearOfflineQueue 
} from './offline-queue';
