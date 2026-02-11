/**
 * Authentication store using Zustand.
 * Manages global auth state, user data, and permissions.
 */

import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { AUTH_TOKEN_KEY } from '../services/api/client';
import {
  login as apiLogin,
  loginWithSocial as apiLoginWithSocial,
  logout as apiLogout,
  register as apiRegister,
  fetchUser,
  type User,
  type BusinessAccount,
  type AppPermissions,
  type BusinessAccountPermissions,
  type LoginRequest,
  type RegisterRequest,
  type SocialProvider,
} from '../services/auth';
import {
  isBiometricLoginEnabled,
  disableBiometricLogin,
  updateLastActivity,
} from '../services/auth/biometric';
import { registerDeviceForPushNotifications } from '../services/notifications';

interface AuthState {
    // Auth status
    isAuthenticated: boolean;
    isLoading: boolean;
    isHydrated: boolean;
    
    // User data
    user: User | null;
    businessAccount: BusinessAccount | null;
    permissions: AppPermissions | null;
    businessAccountPermissions: BusinessAccountPermissions | null;
    
    // Biometric
    biometricEnabled: boolean;
    
    // Actions
    login: (credentials: LoginRequest) => Promise<void>;
    loginWithSocial: (provider: SocialProvider) => Promise<void>;
    register: (data: RegisterRequest) => Promise<void>;
    logout: () => Promise<void>;
    refreshUser: () => Promise<void>;
    hydrate: () => Promise<void>;
    setBiometricEnabled: (enabled: boolean) => void;
    setBusinessAccount: (account: BusinessAccount | null) => void;
    clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
    // Initial state
    isAuthenticated: false,
    isLoading: false,
    isHydrated: false,
    user: null,
    businessAccount: null,
    permissions: null,
    businessAccountPermissions: null,
    biometricEnabled: false,

    /**
     * Login with email and password
     */
    login: async (credentials: LoginRequest) => {
        set({ isLoading: true });
        
        try {
        // Call login API (stores token automatically)
        await apiLogin(credentials);
        
        // Fetch user data
        const { user } = await fetchUser();
        
        // Check biometric status
        const biometricEnabled = await isBiometricLoginEnabled();
        
        set({
            isAuthenticated: true,
            isLoading: false,
            user,
            businessAccount: user.business_account,
            permissions: user.app_permissions,
            businessAccountPermissions: user.permissions,
            biometricEnabled,
        });
        
        // Update last activity for biometric timeout
        await updateLastActivity();
        
        // Register for push notifications (fire and forget)
        registerDeviceForPushNotifications().catch(console.warn);
        
        } catch (error) {
        set({ isLoading: false });
        throw error;
        }
    },

    /**
     * Login via social providers (Google / LinkedIn).
     */
    loginWithSocial: async (provider: SocialProvider) => {
        set({ isLoading: true });

        try {
        // Starts browser OAuth flow + stores token automatically on success
        await apiLoginWithSocial(provider);

        const { user } = await fetchUser();
        const biometricEnabled = await isBiometricLoginEnabled();

        set({
            isAuthenticated: true,
            isLoading: false,
            user,
            businessAccount: user.business_account,
            permissions: user.app_permissions,
            businessAccountPermissions: user.permissions,
            biometricEnabled,
        });

        await updateLastActivity();
        registerDeviceForPushNotifications().catch(console.warn);
        } catch (error) {
        set({ isLoading: false });
        throw error;
        }
    },

    /**
     * Register a new account
     */
    register: async (data: RegisterRequest) => {
        set({ isLoading: true });
        
        try {
        // Register and login
        await apiRegister(data);
        
        // Fetch user data
        const { user } = await fetchUser();
        
        set({
            isAuthenticated: true,
            isLoading: false,
            user,
            businessAccount: user.business_account,
            permissions: user.app_permissions,
            businessAccountPermissions: user.permissions,
            biometricEnabled: false,
        });
        
        // Update last activity
        await updateLastActivity();
        
        // Register for push notifications
        registerDeviceForPushNotifications().catch(console.warn);
        
        } catch (error) {
        set({ isLoading: false });
        throw error;
        }
    },

    /**
     * Logout the current user
     */
    logout: async () => {
        set({ isLoading: true });
        
        try {
        await apiLogout();
        } catch (error) {
        console.warn('Logout error:', error);
        } finally {
        // Disable biometric login on logout
        await disableBiometricLogin();
        
        set({
            isAuthenticated: false,
            isLoading: false,
            user: null,
            businessAccount: null,
            permissions: null,
            businessAccountPermissions: null,
            biometricEnabled: false,
        });
        }
    },

    /**
     * Refresh user data from the server
     */
    refreshUser: async () => {
        if (!get().isAuthenticated) {
        return;
        }
        
        try {
        const { user } = await fetchUser();
        
        set({
            user,
            businessAccount: user.business_account,
            permissions: user.app_permissions,
            businessAccountPermissions: user.permissions,
        });
        
        // Update last activity
        await updateLastActivity();
        
        } catch (error) {
        // If we get a 401, the token is invalid
        // The API interceptor will handle clearing the token
        console.warn('Failed to refresh user:', error);
        get().clearAuth();
        }
    },

    /**
     * Hydrate auth state from secure storage on app start
     */
    hydrate: async () => {
        set({ isLoading: true });
        
        try {
        // Check if we have a stored token
        const token = await SecureStore.getItemAsync(AUTH_TOKEN_KEY);
        
        if (!token) {
            set({ isLoading: false, isHydrated: true });
            return;
        }
        
        // Try to fetch user data to validate token
        const { user } = await fetchUser();
        
        // Check biometric status
        const biometricEnabled = await isBiometricLoginEnabled();
        
        set({
            isAuthenticated: true,
            isLoading: false,
            isHydrated: true,
            user,
            businessAccount: user.business_account,
            permissions: user.app_permissions,
            businessAccountPermissions: user.permissions,
            biometricEnabled,
        });
        
        // Update last activity
        await updateLastActivity();
        
        } catch (error) {
        console.warn('Failed to hydrate auth state:', error);
        
        // Clear invalid token
        await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY);
        
        set({
            isAuthenticated: false,
            isLoading: false,
            isHydrated: true,
            user: null,
            businessAccount: null,
            permissions: null,
            businessAccountPermissions: null,
            biometricEnabled: false,
        });
        }
    },

    /**
     * Set biometric enabled state
     */
    setBiometricEnabled: (enabled: boolean) => {
        set({ biometricEnabled: enabled });
    },

    /**
     * Switch active business account
     */
    setBusinessAccount: (account: BusinessAccount | null) => {
        set({ businessAccount: account });
    },

    /**
     * Clear all auth state (used when token expires)
     */
    clearAuth: () => {
        set({
        isAuthenticated: false,
        user: null,
        businessAccount: null,
        permissions: null,
        businessAccountPermissions: null,
        biometricEnabled: false,
        });
    },
}));

// Setup global auth token expired handler
if (typeof global !== 'undefined') {
    (global as any).authTokenExpired = () => {
        useAuthStore.getState().clearAuth();
    };
}

// Export selector hooks for common use cases
export const useUser = () => useAuthStore((state) => state.user);
export const usePermissions = () => useAuthStore((state) => state.permissions);
export const useBusinessAccount = () => useAuthStore((state) => state.businessAccount);
export const useIsAuthenticated = () => useAuthStore((state) => state.isAuthenticated);
export const useAuthLoading = () => useAuthStore((state) => state.isLoading);
