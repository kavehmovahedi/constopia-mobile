/**
 * Push notification event handlers using Notifee.
 * Handles foreground notifications, background events, and notification actions.
 */

import notifee, {
  AndroidImportance,
  AndroidStyle,
  EventType,
  Event as NotifeeEvent,
} from '@notifee/react-native';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { NotificationData } from './types';

// Callback types for notification interactions
type NotificationPressCallback = (data: NotificationData) => void;
type NotificationReceivedCallback = (
  title: string,
  body: string,
  data: NotificationData
) => void;

let onNotificationPressCallback: NotificationPressCallback | null = null;
let onNotificationReceivedCallback: NotificationReceivedCallback | null = null;

/**
 * Set the callback for when a notification is pressed.
 * Use this to navigate to the appropriate screen.
 */
export function setOnNotificationPress(callback: NotificationPressCallback): void {
  onNotificationPressCallback = callback;
}

/**
 * Set the callback for when a notification is received in foreground.
 */
export function setOnNotificationReceived(callback: NotificationReceivedCallback): void {
  onNotificationReceivedCallback = callback;
}

/**
 * Display a local notification using Notifee.
 * Provides more control over notification appearance than expo-notifications.
 */
export async function displayLocalNotification(
  title: string,
  body: string,
  data?: NotificationData,
  channelId: string = 'default'
): Promise<string> {
  // Create the channel on Android if it doesn't exist
  if (Platform.OS === 'android') {
    await notifee.createChannel({
      id: channelId,
      name: 'Default',
      importance: AndroidImportance.HIGH,
    });
  }

  // Display the notification
  const notificationId = await notifee.displayNotification({
    title,
    body,
    data: data as Record<string, string>,
    android: {
      channelId,
      importance: AndroidImportance.HIGH,
      pressAction: {
        id: 'default',
      },
      style: body.length > 100
        ? {
            type: AndroidStyle.BIGTEXT,
            text: body,
          }
        : undefined,
    },
    ios: {
      sound: 'default',
    },
  });

  return notificationId;
}

/**
 * Handle Notifee background events.
 * Must be registered at the app entry point.
 */
export function handleNotifeeBackgroundEvent(): void {
  notifee.onBackgroundEvent(async ({ type, detail }: NotifeeEvent) => {
    const { notification } = detail;

    if (type === EventType.PRESS || type === EventType.ACTION_PRESS) {
      // User pressed the notification
      if (notification?.data && onNotificationPressCallback) {
        onNotificationPressCallback(notification.data as NotificationData);
      }
    }

    // Dismiss the notification after handling
    if (notification?.id) {
      await notifee.cancelNotification(notification.id);
    }
  });
}

/**
 * Setup Notifee foreground event handler.
 * Returns an unsubscribe function.
 */
export function setupNotifeeForgroundHandler(): () => void {
  return notifee.onForegroundEvent(({ type, detail }: NotifeeEvent) => {
    const { notification } = detail;

    switch (type) {
      case EventType.PRESS:
        // User pressed the notification
        if (notification?.data && onNotificationPressCallback) {
          onNotificationPressCallback(notification.data as NotificationData);
        }
        break;
        
      case EventType.DISMISSED:
        // User dismissed the notification
        console.log('Notification dismissed:', notification?.id);
        break;
    }
  });
}

/**
 * Setup expo-notifications listeners for received notifications.
 * Returns an object with cleanup functions.
 */
export function setupExpoNotificationListeners(): {
  removeReceivedListener: () => void;
  removeResponseListener: () => void;
} {
  // Handle notifications received while app is foregrounded
  const receivedSubscription = Notifications.addNotificationReceivedListener(
    (notification) => {
      const { title, body, data } = notification.request.content;
      
      if (onNotificationReceivedCallback && title) {
        onNotificationReceivedCallback(
          title,
          body || '',
          (data as NotificationData) || {}
        );
      }
      
      // Optionally display via Notifee for more control
      // displayLocalNotification(title || '', body || '', data as NotificationData);
    }
  );

  // Handle notification responses (user tapped on notification)
  const responseSubscription = Notifications.addNotificationResponseReceivedListener(
    (response) => {
      const { data } = response.notification.request.content;
      
      if (onNotificationPressCallback) {
        onNotificationPressCallback((data as NotificationData) || {});
      }
    }
  );

  return {
    removeReceivedListener: () => receivedSubscription.remove(),
    removeResponseListener: () => responseSubscription.remove(),
  };
}

/**
 * Get the initial notification that opened the app.
 * Call this on app startup to handle notification deep links.
 */
export async function getInitialNotification(): Promise<NotificationData | null> {
  // Check Notifee first
  const notifeeInitial = await notifee.getInitialNotification();
  if (notifeeInitial?.notification?.data) {
    return notifeeInitial.notification.data as NotificationData;
  }

  // Check expo-notifications
  const expoInitial = await Notifications.getLastNotificationResponseAsync();
  if (expoInitial?.notification?.request?.content?.data) {
    return expoInitial.notification.request.content.data as NotificationData;
  }

  return null;
}

/**
 * Clear all notifications from the notification center.
 */
export async function clearAllNotifications(): Promise<void> {
  await notifee.cancelAllNotifications();
  await Notifications.dismissAllNotificationsAsync();
}

/**
 * Set the app badge count.
 */
export async function setBadgeCount(count: number): Promise<void> {
  await notifee.setBadgeCount(count);
}

/**
 * Get the current app badge count.
 */
export async function getBadgeCount(): Promise<number> {
  return notifee.getBadgeCount();
}
