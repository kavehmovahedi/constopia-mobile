/**
 * Social login for the mobile app.
 * Uses Laravel Socialite on the web domain and exchanges a one-time code for a Sanctum token.
 */

import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { apiClient, setAuthToken } from '../api';
import { getDeviceName } from './device-name';
import type { LoginResponse } from './types';

WebBrowser.maybeCompleteAuthSession();

export type SocialProvider = 'google' | 'linkedin';

const WEB_BASE_URL = 'https://app.constopia.com';

function getStartUrl(provider: SocialProvider): string {
  return `${WEB_BASE_URL}/mobile/oauth/${provider}`;
}

function getReturnUrl(): string {
  // Matches deep link configured by the app's scheme (app.json: "constopia")
  return Linking.createURL('oauth/callback');
}

export async function exchangeSocialCode(code: string): Promise<LoginResponse> {
  const response = await apiClient.post<LoginResponse>('/auth/social/exchange', {
    code,
    device_name: getDeviceName(),
  });

  await setAuthToken(response.data.token);

  return response.data;
}

export async function loginWithSocial(provider: SocialProvider): Promise<LoginResponse> {
  const startUrl = getStartUrl(provider);
  const returnUrl = getReturnUrl();

  const result = await WebBrowser.openAuthSessionAsync(startUrl, returnUrl);

  if (result.type !== 'success' || !result.url) {
    throw new Error('Social login cancelled');
  }

  const parsed = Linking.parse(result.url);
  const code = typeof parsed.queryParams?.code === 'string' ? parsed.queryParams.code : undefined;
  const error = typeof parsed.queryParams?.error === 'string' ? parsed.queryParams.error : undefined;

  if (error) {
    throw new Error(error);
  }

  if (!code) {
    throw new Error('Missing login code');
  }

  return exchangeSocialCode(code);
}
