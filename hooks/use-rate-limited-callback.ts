/**
 * Custom hook for rate-limited callbacks using TanStack Pacer.
 * Useful for preventing spam clicks, limiting API calls, and form submissions.
 */

import { useCallback, useRef } from 'react';

interface UseRateLimitedCallbackOptions {
  /**
   * Maximum number of calls allowed within the window.
   * @default 1
   */
  limit?: number;
  
  /**
   * Time window in milliseconds.
   * @default 1000
   */
  window?: number;
  
  /**
   * Callback when rate limit is exceeded.
   * Useful for showing feedback to the user.
   */
  onRateLimitExceeded?: () => void;
}

interface RateLimitedCallbackResult<TArgs extends unknown[]> {
  /** The rate-limited function. Returns true if executed, false if rate limited. */
  call: (...args: TArgs) => boolean;
  /** Check if a call would be rate limited without actually calling */
  canCall: () => boolean;
  /** Get remaining calls in current window */
  getRemainingCalls: () => number;
  /** Reset the rate limiter */
  reset: () => void;
}

/**
 * Creates a rate-limited version of the provided callback.
 * Prevents the callback from being called more than `limit` times
 * within the specified time `window`.
 * 
 * @example
 * ```tsx
 * // Prevent button spam - max 1 click per second
 * const { call: handleSubmit } = useRateLimitedCallback(
 *   () => submitForm(),
 *   { limit: 1, window: 1000 }
 * );
 * 
 * <Button onPress={() => handleSubmit()} />
 * ```
 * 
 * @example
 * ```tsx
 * // Limit API calls - max 5 per 10 seconds with feedback
 * const { call: searchApi, getRemainingCalls } = useRateLimitedCallback(
 *   (query: string) => fetchResults(query),
 *   {
 *     limit: 5,
 *     window: 10000,
 *     onRateLimitExceeded: () => showToast('Too many requests, please wait'),
 *   }
 * );
 * ```
 */
export function useRateLimitedCallback<TArgs extends unknown[]>(
  callback: (...args: TArgs) => void,
  options: UseRateLimitedCallbackOptions = {}
): RateLimitedCallbackResult<TArgs> {
  const { limit = 1, window: windowMs = 1000, onRateLimitExceeded } = options;
  
  // Keep a stable reference to the latest callback
  const callbackRef = useRef(callback);
  callbackRef.current = callback;
  
  // Keep reference to onRateLimitExceeded
  const onExceededRef = useRef(onRateLimitExceeded);
  onExceededRef.current = onRateLimitExceeded;
  
  // Track call timestamps
  const callTimestampsRef = useRef<number[]>([]);
  
  // Clean up old timestamps outside the window
  const cleanupTimestamps = useCallback(() => {
    const now = Date.now();
    callTimestampsRef.current = callTimestampsRef.current.filter(
      (timestamp) => now - timestamp < windowMs
    );
  }, [windowMs]);
  
  const getRemainingCalls = useCallback((): number => {
    cleanupTimestamps();
    return Math.max(0, limit - callTimestampsRef.current.length);
  }, [limit, cleanupTimestamps]);
  
  const canCall = useCallback((): boolean => {
    return getRemainingCalls() > 0;
  }, [getRemainingCalls]);
  
  const call = useCallback((...args: TArgs): boolean => {
    cleanupTimestamps();
    
    if (callTimestampsRef.current.length >= limit) {
      onExceededRef.current?.();
      return false;
    }
    
    callTimestampsRef.current.push(Date.now());
    callbackRef.current(...args);
    return true;
  }, [limit, cleanupTimestamps]);
  
  const reset = useCallback(() => {
    callTimestampsRef.current = [];
  }, []);
  
  return { call, canCall, getRemainingCalls, reset };
}

/**
 * Simple hook for preventing double-taps/clicks on buttons.
 * Commonly used for form submissions.
 * 
 * @example
 * ```tsx
 * const { call: submit, isBlocked } = usePreventDoubleClick(handleSubmit);
 * 
 * <Button
 *   onPress={submit}
 *   disabled={isBlocked}
 *   title={isBlocked ? 'Please wait...' : 'Submit'}
 * />
 * ```
 */
export function usePreventDoubleClick(
  callback: () => void,
  cooldownMs: number = 1000
): {
  call: () => boolean;
  isBlocked: boolean;
} {
  const { call, canCall } = useRateLimitedCallback(callback, {
    limit: 1,
    window: cooldownMs,
  });
  
  return {
    call: () => call(),
    isBlocked: !canCall(),
  };
}
