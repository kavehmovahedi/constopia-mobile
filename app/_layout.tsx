import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, router, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import 'react-native-reanimated';
import Toast from 'react-native-toast-message';

import { ErrorBoundary } from '@/components/error-boundary';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { OfflineBanner } from '@/components/ui/offline-banner';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { initI18n } from '@/i18n';
import {
    configureNotificationHandler,
    getInitialNotification,
    setOnNotificationPress,
    setupExpoNotificationListeners,
    setupNotifeeForgroundHandler,
    setupNotificationChannels,
} from '@/services/notifications';
import { registerDeviceForPushNotifications } from '@/services/notifications/register';
import { useAuthStore } from '@/stores/auth-store';
import { useNetworkStore } from '@/stores/network-store';

// Keep splash screen visible while we check auth
SplashScreen.preventAutoHideAsync();

export const unstable_settings = {
  anchor: '(tabs)',
};

// Custom navigation theme with brand colors
function useNavigationTheme() {
  const colorScheme = useColorScheme();
  
  const customLightTheme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      primary: Colors.brand.primary,
      background: Colors.light.background,
      card: Colors.light.surface,
      text: Colors.light.text,
      border: Colors.light.border,
    },
  };
  
  const customDarkTheme = {
    ...DarkTheme,
    colors: {
      ...DarkTheme.colors,
      primary: Colors.brand.primary,
      background: Colors.dark.background,
      card: Colors.dark.surface,
      text: Colors.dark.text,
      border: Colors.dark.border,
    },
  };
  
  return colorScheme === 'dark' ? customDarkTheme : customLightTheme;
}

// Auth guard component
function AuthGuard({ children }: { children: React.ReactNode }) {
  const segments = useSegments();
  const { isAuthenticated, isHydrated } = useAuthStore();
  
  useEffect(() => {
    if (!isHydrated) return;
    
    const inAuthGroup = segments[0] === '(auth)';
    
    if (!isAuthenticated && !inAuthGroup) {
      // Redirect to login if not authenticated
      router.replace('/(auth)/login');
    } else if (isAuthenticated && inAuthGroup) {
      // Redirect to home if authenticated and in auth group
      router.replace('/(tabs)');
    }
  }, [isAuthenticated, isHydrated, segments]);
  
  return <>{children}</>;
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const navigationTheme = useNavigationTheme();
  const { t } = useTranslation('common');
  
  // Auth state
  const { hydrate, isHydrated, isAuthenticated } = useAuthStore();
  
  // Network state
  const { startNetworkListener } = useNetworkStore();
  
  // Loading state
  const [appIsReady, setAppIsReady] = useState(false);
  
  // Initialize app
  useEffect(() => {
    async function prepare() {
      try {
        await initI18n();

        // Hydrate auth state from secure storage
        await hydrate();
        
        // Setup notification handlers
        configureNotificationHandler();
        await setupNotificationChannels();
        
        // Check for initial notification (app opened from notification)
        const initialNotification = await getInitialNotification();
        if (initialNotification) {
          // Handle navigation based on notification data
          console.log('App opened from notification:', initialNotification);
          // TODO: Navigate based on notification type
        }
      } catch (error) {
        console.warn('Error during app preparation:', error);
      } finally {
        setAppIsReady(true);
      }
    }
    
    prepare();
  }, []);
  
  // Start network listener
  useEffect(() => {
    const unsubscribe = startNetworkListener();
    return () => unsubscribe();
  }, []);
  
  // Setup notification listeners
  useEffect(() => {
    // Setup notification press handler
    setOnNotificationPress((data) => {
      console.log('Notification pressed:', data);
      // TODO: Navigate based on notification type
      // Example:
      // if (data.type === 'project') {
      //   router.push(`/projects/${data.id}`);
      // }
    });
    
    // Setup expo-notifications listeners
    const { removeReceivedListener, removeResponseListener } = setupExpoNotificationListeners();
    
    // Setup notifee foreground handler
    const unsubscribeNotifee = setupNotifeeForgroundHandler();
    
    return () => {
      removeReceivedListener();
      removeResponseListener();
      unsubscribeNotifee();
    };
  }, []);
  
  // Register for push notifications when authenticated
  useEffect(() => {
    if (isAuthenticated && isHydrated) {
      registerDeviceForPushNotifications().catch(console.warn);
    }
  }, [isAuthenticated, isHydrated]);
  
  // Hide splash screen when ready
  useEffect(() => {
    if (appIsReady && isHydrated) {
      SplashScreen.hideAsync();
    }
  }, [appIsReady, isHydrated]);
  
  // Show loading spinner while preparing
  if (!appIsReady || !isHydrated) {
    return (
      <LoadingSpinner
        fullScreen
        message={t('loading')}
      />
    );
  }
  
  return (
    <ErrorBoundary>
      <ThemeProvider value={navigationTheme}>
        <AuthGuard>
          <Stack>
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
          </Stack>
        </AuthGuard>
        <OfflineBanner />
        <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
        <Toast />
      </ThemeProvider>
    </ErrorBoundary>
  );
}
