/**
 * Push notification API service.
 * Handles FCM token registration with the backend.
 */

import { apiClient } from '../api';
import type {
  RegisterTokenRequest,
  RegisterTokenResponse,
  DeviceToken,
} from './types';

/**
 * Register an FCM push token with the backend.
 */
export async function registerPushToken(
  data: RegisterTokenRequest
): Promise<RegisterTokenResponse> {
  const response = await apiClient.post<RegisterTokenResponse>(
    '/fcm/tokens',
    data
  );
  return response.data;
}

/**
 * Get all registered FCM tokens for the current user.
 */
export async function getRegisteredTokens(): Promise<DeviceToken[]> {
  const response = await apiClient.get<DeviceToken[]>('/fcm/tokens');
  return response.data;
}

/**
 * Remove an FCM token by the token string.
 */
export async function removeTokenByString(token: string): Promise<void> {
  await apiClient.delete(`/fcm/tokens/${encodeURIComponent(token)}`);
}

/**
 * Remove an FCM token by its database ID.
 */
export async function removeTokenById(id: number): Promise<void> {
  await apiClient.delete(`/fcm/tokens/id/${id}`);
}
