/**
 * Offline request queue.
 * Stores failed requests and retries them when back online.
 */

import * as SecureStore from 'expo-secure-store';
import { apiClient } from './client';
import { showInfoToast, showSuccessToast, showErrorToast } from './error-handler';

const OFFLINE_QUEUE_KEY = 'offline_request_queue';

interface QueuedRequest {
  id: string;
  method: 'post' | 'put' | 'patch' | 'delete';
  url: string;
  data?: unknown;
  timestamp: number;
  retryCount: number;
}

// Maximum retry attempts per request
const MAX_RETRIES = 3;

// Track if we're currently processing
let isProcessing = false;

/**
 * Generate a unique ID for a queued request
 */
function generateRequestId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Load queued requests from persistent storage
 */
async function loadQueueFromStorage(): Promise<QueuedRequest[]> {
  try {
    const stored = await SecureStore.getItemAsync(OFFLINE_QUEUE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.warn('Failed to load offline queue:', error);
  }
  return [];
}

/**
 * Save queued requests to persistent storage
 */
async function saveQueueToStorage(requests: QueuedRequest[]): Promise<void> {
  try {
    await SecureStore.setItemAsync(OFFLINE_QUEUE_KEY, JSON.stringify(requests));
  } catch (error) {
    console.warn('Failed to save offline queue:', error);
  }
}

/**
 * Add a request to the offline queue
 * Call this when a request fails due to network issues
 */
export async function addToOfflineQueue(
  method: 'post' | 'put' | 'patch' | 'delete',
  url: string,
  data?: any
): Promise<void> {
  const request: QueuedRequest = {
    id: generateRequestId(),
    method,
    url,
    data,
    timestamp: Date.now(),
    retryCount: 0,
  };

  // Load existing queue
  const existingRequests = await loadQueueFromStorage();
  
  // Add new request
  existingRequests.push(request);
  
  // Save updated queue
  await saveQueueToStorage(existingRequests);
  
  showInfoToast(
    'Your request has been queued and will be sent when you\'re back online.',
    'Saved Offline'
  );
}

/**
 * Process a single queued request
 */
async function processRequest(request: QueuedRequest): Promise<boolean> {
  try {
    switch (request.method) {
      case 'post':
        await apiClient.post(request.url, request.data);
        break;
      case 'put':
        await apiClient.put(request.url, request.data);
        break;
      case 'patch':
        await apiClient.patch(request.url, request.data);
        break;
      case 'delete':
        await apiClient.delete(request.url, { data: request.data });
        break;
    }
    return true;
  } catch (error) {
    console.warn(`Failed to process queued request ${request.id}:`, error);
    return false;
  }
}

/**
 * Process all queued requests
 * Called when the device comes back online
 */
export async function processOfflineQueue(): Promise<void> {
  if (isProcessing) {
    return;
  }
  
  isProcessing = true;
  
  try {
    const requests = await loadQueueFromStorage();
    
    if (requests.length === 0) {
      isProcessing = false;
      return;
    }
    
    showInfoToast(
      `Processing ${requests.length} queued request(s)...`,
      'Syncing'
    );
    
    const remainingRequests: QueuedRequest[] = [];
    let successCount = 0;
    let failCount = 0;
    
    for (const request of requests) {
      const success = await processRequest(request);
      
      if (success) {
        successCount++;
      } else {
        request.retryCount++;
        
        if (request.retryCount < MAX_RETRIES) {
          remainingRequests.push(request);
        } else {
          failCount++;
          console.warn(`Request ${request.id} failed after ${MAX_RETRIES} attempts`);
        }
      }
    }
    
    // Save remaining requests
    await saveQueueToStorage(remainingRequests);
    
    // Show result
    if (successCount > 0) {
      showSuccessToast(
        `${successCount} request(s) synced successfully.`,
        'Sync Complete'
      );
    }
    
    if (failCount > 0) {
      showErrorToast(
        `${failCount} request(s) failed permanently.`,
        'Sync Error'
      );
    }
  } finally {
    isProcessing = false;
  }
}

/**
 * Get the number of pending requests in the queue
 */
export async function getOfflineQueueCount(): Promise<number> {
  const requests = await loadQueueFromStorage();
  return requests.length;
}

/**
 * Clear all pending requests from the queue
 */
export async function clearOfflineQueue(): Promise<void> {
  await SecureStore.deleteItemAsync(OFFLINE_QUEUE_KEY);
}
