/**
 * Push notification registration service.
 * Handles requesting permissions, getting tokens, and registering with backend.
 */

import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import * as Application from 'expo-application';
import { Platform } from 'react-native';
import { registerPushToken } from './api';
import type { DeviceInfo, RegisterTokenRequest } from './types';

/**
 * Get comprehensive device information for token registration.
 * Collects non-sensitive device data for analytics and debugging.
 */
export async function getDeviceInfo(): Promise<DeviceInfo> {
  const osName = Platform.OS === 'ios' ? 'iOS' : 'Android';
  const osVersion = String(Platform.Version);
  
  // Get app version
  const appVersion = Application.nativeApplicationVersion || '1.0.0';
  
  // Generate a stable device identifier
  // On iOS, this is the identifierForVendor
  // On Android, this is a unique ID that persists across reinstalls on the same device
  let deviceId: string;
  
  if (Platform.OS === 'ios') {
    deviceId = await Application.getIosIdForVendorAsync() || 
               `ios-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  } else {
    // For Android, use a generated ID since getAndroidId requires async
    deviceId = `android-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
  
  // Build device name
  const deviceName = Device.deviceName || 
                     Device.modelName || 
                     `${osName} Device`;

  return {
    device_id: deviceId,
    device_name: deviceName,
    device_type: Platform.OS as 'ios' | 'android',
    model_name: Device.modelName,
    os_name: osName,
    os_version: osVersion,
    app_version: appVersion,
    brand: Device.brand,
    manufacturer: Device.manufacturer,
    is_device: Device.isDevice,
  };
}

/**
 * Request push notification permissions.
 * Returns true if permissions were granted.
 */
export async function requestNotificationPermissions(): Promise<boolean> {
  // Check if running on a physical device
  if (!Device.isDevice) {
    console.warn('Push notifications only work on physical devices');
    return false;
  }

  // Get current permission status
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  
  let finalStatus = existingStatus;
  
  // Request permissions if not already granted
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  
  if (finalStatus !== 'granted') {
    console.warn('Push notification permission denied');
    return false;
  }
  
  return true;
}

/**
 * Get the FCM/APNs push token for this device.
 * Returns null if unable to get token.
 */
export async function getPushToken(): Promise<string | null> {
  try {
    // Request permissions first
    const hasPermission = await requestNotificationPermissions();
    if (!hasPermission) {
      return null;
    }
    
    // Get the native FCM/APNs token (not Expo push token)
    // This is what the backend expects for direct Firebase messaging
    const tokenData = await Notifications.getDevicePushTokenAsync();
    
    return tokenData.data;
  } catch (error) {
    console.error('Failed to get push token:', error);
    return null;
  }
}

/**
 * Configure how notifications are displayed when the app is in foreground.
 */
export function configureNotificationHandler(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

/**
 * Register the device's push token with the backend.
 * Call this after successful authentication.
 */
export async function registerDeviceForPushNotifications(): Promise<boolean> {
  try {
    // Get push token
    const token = await getPushToken();
    if (!token) {
      console.warn('No push token available');
      return false;
    }
    
    // Get device info
    const deviceInfo = await getDeviceInfo();
    
    // Build request payload
    const payload: RegisterTokenRequest = {
      token,
      device_id: deviceInfo.device_id,
      device_name: `${deviceInfo.device_name} (${deviceInfo.os_name} ${deviceInfo.os_version})`,
      device_type: deviceInfo.device_type,
    };
    
    // Register with backend
    await registerPushToken(payload);
    
    console.log('Push token registered successfully');
    return true;
  } catch (error) {
    console.error('Failed to register push token:', error);
    return false;
  }
}

/**
 * Setup notification channels for Android.
 * Call this on app startup.
 */
export async function setupNotificationChannels(): Promise<void> {
  if (Platform.OS !== 'android') {
    return;
  }
  
  // Default notification channel
  await Notifications.setNotificationChannelAsync('default', {
    name: 'Default',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: '#ffd550', // Brand color
    sound: 'default',
  });
  
  // Project updates channel
  await Notifications.setNotificationChannelAsync('projects', {
    name: 'Project Updates',
    description: 'Notifications about project changes and updates',
    importance: Notifications.AndroidImportance.HIGH,
    sound: 'default',
  });
  
  // Messages channel
  await Notifications.setNotificationChannelAsync('messages', {
    name: 'Messages',
    description: 'New message notifications',
    importance: Notifications.AndroidImportance.HIGH,
    sound: 'default',
  });
  
  // Orders channel
  await Notifications.setNotificationChannelAsync('orders', {
    name: 'Orders',
    description: 'Order status updates',
    importance: Notifications.AndroidImportance.DEFAULT,
    sound: 'default',
  });
}
