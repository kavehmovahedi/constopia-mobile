/**
 * Auth screens layout.
 * Provides a consistent layout for authentication screens.
 */

import { Stack } from 'expo-router';
import { useThemeColor } from '../../hooks/use-theme-color';

export default function AuthLayout() {
  const backgroundColor = useThemeColor({}, 'background');
  
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen
        name="login"
        options={{
          title: 'Login',
        }}
      />
      <Stack.Screen
        name="register"
        options={{
          title: 'Create Account',
        }}
      />
      <Stack.Screen
        name="forgot-password"
        options={{
          title: 'Reset Password',
        }}
      />
      <Stack.Screen
        name="biometric-prompt"
        options={{
          title: 'Verify Identity',
          presentation: 'modal',
          animation: 'fade',
        }}
      />
    </Stack>
  );
}
