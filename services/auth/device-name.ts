/**
 * Helper to generate a descriptive device name for API tokens.
 */

import * as Device from 'expo-device';
import { Platform } from 'react-native';

export function getDeviceName(): string {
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
