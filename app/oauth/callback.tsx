/**
 * Deep link callback for mobile social login.
 *
 * This allows the app to complete login even if the OS opens the deep link
 * (instead of returning control to openAuthSessionAsync).
 */

import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';

import { useThemeColor } from '../../hooks/use-theme-color';
import { exchangeSocialCode } from '../../services/auth/social';
import { useAuthStore } from '../../stores/auth-store';
import { Spacing, Typography } from '../../constants/theme';

export default function OAuthCallbackScreen() {
  const params = useLocalSearchParams<{ code?: string; error?: string }>();

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');

  const { hydrate } = useAuthStore();

  useEffect(() => {
    async function complete() {
      if (params.error) {
        return;
      }

      if (!params.code) {
        return;
      }

      await exchangeSocialCode(params.code);
      await hydrate();
      router.replace('/(tabs)');
    }

    complete().catch(() => {
      // Keep the fallback UI; user can back out.
    });
  }, [params.code, params.error, hydrate]);

  return (
    <View style={[styles.container, { backgroundColor }]}
    >
      {params.error ? (
        <Text style={[styles.text, { color: textColor }]}>{params.error}</Text>
      ) : (
        <>
          <ActivityIndicator size="large" color={textColor} />
          <Text style={[styles.text, { color: textColor }]}>Signing you in…</Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
    gap: Spacing.lg,
  },
  text: {
    fontSize: Typography.sizes.md,
    textAlign: 'center',
  },
});
