/**
 * Offline banner component.
 * Displays a dismissible banner when the device is offline.
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useIsOnline, usePendingRequestsCount } from '../../stores/network-store';
import { Colors, Spacing, Typography } from '../../constants/theme';

interface OfflineBannerProps {
  /** Allow dismissing the banner */
  dismissible?: boolean;
}

export function OfflineBanner({
  dismissible = true,
}: OfflineBannerProps): React.ReactElement | null {
  const isOnline = useIsOnline();
  const pendingCount = usePendingRequestsCount();
  const insets = useSafeAreaInsets();
  
  const [isDismissed, setIsDismissed] = useState(false);
  const [slideAnim] = useState(new Animated.Value(0));
  
  // Show banner when offline
  const shouldShow = !isOnline && !isDismissed;
  
  // Reset dismissed state when coming back online
  useEffect(() => {
    if (isOnline) {
      setIsDismissed(false);
    }
  }, [isOnline]);
  
  // Animate banner
  useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: shouldShow ? 1 : 0,
      useNativeDriver: true,
      tension: 50,
      friction: 10,
    }).start();
  }, [shouldShow, slideAnim]);
  
  // Don't render at all when online
  if (isOnline && !shouldShow) {
    return null;
  }
  
  // Calculate the total height to slide off-screen
  const bannerHeight = insets.top + Spacing.sm + 44 + Spacing.sm; // top inset + padding + content + bottom padding
  
  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{
            translateY: slideAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [-bannerHeight, 0],
            }),
          }],
          paddingTop: insets.top + Spacing.sm,
        },
      ]}
    >
      <View style={styles.content}>
        <Ionicons name="cloud-offline" size={20} color="#fff" />
        <View style={styles.textContainer}>
          <Text style={styles.title}>You&apos;re offline</Text>
          {pendingCount > 0 && (
            <Text style={styles.subtitle}>
              {pendingCount} request{pendingCount > 1 ? 's' : ''} pending
            </Text>
          )}
        </View>
      </View>
      
      {dismissible && (
        <TouchableOpacity
          onPress={() => setIsDismissed(true)}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          style={styles.dismissButton}
        >
          <Ionicons name="close" size={20} color="#fff" />
        </TouchableOpacity>
      )}
    </Animated.View>
  );
}

/**
 * Compact offline indicator for use in headers or toolbars.
 */
export function OfflineIndicator(): React.ReactElement | null {
  const isOnline = useIsOnline();
  
  if (isOnline) {
    return null;
  }
  
  return (
    <View style={styles.indicator}>
      <Ionicons name="cloud-offline" size={16} color={Colors.light.warning} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.light.error,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.sm,
    zIndex: 1000,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  textContainer: {
    marginLeft: Spacing.sm,
    flex: 1,
  },
  title: {
    color: '#fff',
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.semibold,
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: Typography.sizes.xs,
    marginTop: 2,
  },
  dismissButton: {
    padding: Spacing.xs,
  },
  indicator: {
    padding: Spacing.xs,
  },
});
