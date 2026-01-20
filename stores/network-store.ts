/**
 * Network status store using Zustand.
 * Tracks online/offline state and manages offline queue processing.
 */

import { create } from 'zustand';
import * as Network from 'expo-network';
import { processOfflineQueue, getOfflineQueueCount } from '../services/api';

interface NetworkState {
  // Connection status
  isOnline: boolean;
  isInternetReachable: boolean | null;
  connectionType: Network.NetworkStateType | null;
  
  // Offline queue
  pendingRequestsCount: number;
  
  // Actions
  updateNetworkState: () => Promise<void>;
  startNetworkListener: () => () => void;
  refreshPendingCount: () => Promise<void>;
}

export const useNetworkStore = create<NetworkState>((set, get) => ({
  // Initial state (assume online until we check)
  isOnline: true,
  isInternetReachable: null,
  connectionType: null,
  pendingRequestsCount: 0,

  /**
   * Update network state from current connection info
   */
  updateNetworkState: async () => {
    try {
      const networkState = await Network.getNetworkStateAsync();
      
      const wasOffline = !get().isOnline;
      const isNowOnline = networkState.isConnected ?? false;
      
      set({
        isOnline: isNowOnline,
        isInternetReachable: networkState.isInternetReachable,
        connectionType: networkState.type,
      });
      
      // If we just came back online, process the offline queue
      if (wasOffline && isNowOnline) {
        console.log('Back online, processing offline queue...');
        await processOfflineQueue();
        await get().refreshPendingCount();
      }
    } catch (error) {
      console.warn('Failed to get network state:', error);
    }
  },

  /**
   * Start listening for network state changes.
   * Returns an unsubscribe function.
   */
  startNetworkListener: () => {
    // Get initial state
    get().updateNetworkState();
    get().refreshPendingCount();
    
    // Subscribe to network state changes
    // Note: expo-network doesn't have a built-in listener,
    // so we poll periodically as a fallback
    const interval = setInterval(() => {
      get().updateNetworkState();
    }, 10000); // Check every 10 seconds
    
    // Return cleanup function
    return () => {
      clearInterval(interval);
    };
  },

  /**
   * Refresh the pending requests count
   */
  refreshPendingCount: async () => {
    try {
      const count = await getOfflineQueueCount();
      set({ pendingRequestsCount: count });
    } catch (error) {
      console.warn('Failed to get pending count:', error);
    }
  },
}));

// Export selector hooks
export const useIsOnline = () => useNetworkStore((state) => state.isOnline);
export const useIsInternetReachable = () => useNetworkStore((state) => state.isInternetReachable);
export const usePendingRequestsCount = () => useNetworkStore((state) => state.pendingRequestsCount);
