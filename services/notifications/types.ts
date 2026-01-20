/**
 * Push notification types.
 */

export interface DeviceToken {
  id?: number;
  token: string;
  device_id: string;
  device_name: string;
  device_type: 'ios' | 'android' | 'web';
}

export interface DeviceInfo {
  device_id: string;
  device_name: string;
  device_type: 'ios' | 'android' | 'web';
  model_name: string | null;
  os_name: string;
  os_version: string;
  app_version: string;
  brand: string | null;
  manufacturer: string | null;
  is_device: boolean;
}

export interface RegisterTokenRequest {
  token: string;
  device_id: string;
  device_name: string;
  device_type: 'ios' | 'android' | 'web';
}

export interface RegisterTokenResponse {
  id: number;
  message: string;
}

export interface NotificationData {
  type?: string;
  id?: string | number;
  action?: string;
  url?: string;
  [key: string]: any;
}
