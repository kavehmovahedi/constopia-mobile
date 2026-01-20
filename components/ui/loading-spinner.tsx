/**
 * Loading spinner component with brand colors.
 */

import React from 'react';
import { ActivityIndicator, View, Text, StyleSheet, ViewStyle } from 'react-native';
import { useThemeColor } from '../../hooks/use-theme-color';
import { Spacing, Typography } from '../../constants/theme';

type SpinnerSize = 'small' | 'large';

interface LoadingSpinnerProps {
  /** Spinner size */
  size?: SpinnerSize;
  /** Optional loading message */
  message?: string;
  /** Use brand color (default) or custom color */
  color?: string;
  /** Full screen overlay mode */
  fullScreen?: boolean;
  /** Custom container style */
  style?: ViewStyle;
}

export function LoadingSpinner({
  size = 'large',
  message,
  color,
  fullScreen = false,
  style,
}: LoadingSpinnerProps): React.ReactElement {
  const primary = useThemeColor({}, 'primary');
  const textColor = useThemeColor({}, 'text');
  const background = useThemeColor({}, 'background');
  
  const spinnerColor = color || primary;
  
  if (fullScreen) {
    return (
      <View style={[styles.fullScreen, { backgroundColor: background }, style]}>
        <ActivityIndicator size={size} color={spinnerColor} />
        {message && (
          <Text style={[styles.message, { color: textColor }]}>{message}</Text>
        )}
      </View>
    );
  }
  
  return (
    <View style={[styles.container, style]}>
      <ActivityIndicator size={size} color={spinnerColor} />
      {message && (
        <Text style={[styles.message, { color: textColor }]}>{message}</Text>
      )}
    </View>
  );
}

/**
 * Inline loading indicator for buttons or small spaces.
 */
export function InlineSpinner({
  size = 'small',
  color,
}: {
  size?: SpinnerSize;
  color?: string;
}): React.ReactElement {
  const primary = useThemeColor({}, 'primary');
  
  return <ActivityIndicator size={size} color={color || primary} />;
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  fullScreen: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },
  message: {
    marginTop: Spacing.md,
    fontSize: Typography.sizes.md,
    textAlign: 'center',
  },
});
