/**
 * Custom hook for debounced callbacks.
 * Useful for search inputs, autocomplete, and any input that shouldn't
 * trigger an action on every keystroke.
 */

import { useCallback, useRef, useEffect, useState } from 'react';

interface UseDebouncedCallbackOptions {
  /**
   * Delay in milliseconds before the callback is executed.
   * @default 300
   */
  wait?: number;
  
  /**
   * If true, the callback will be executed immediately on the first call,
   * then debounced for subsequent calls.
   * @default false
   */
  leading?: boolean;
}

/**
 * Creates a debounced version of the provided callback.
 * 
 * @example
 * ```tsx
 * const { call: searchApi, cancel } = useDebouncedCallback(
 *   (query: string) => fetchSearchResults(query),
 *   { wait: 300 }
 * );
 * 
 * <TextInput onChangeText={searchApi} />
 * ```
 */
export function useDebouncedCallback<TArgs extends unknown[]>(
  callback: (...args: TArgs) => void,
  options: UseDebouncedCallbackOptions = {}
): {
  /** The debounced function */
  call: (...args: TArgs) => void;
  /** Cancel any pending invocation */
  cancel: () => void;
  /** Flush and execute the pending invocation immediately */
  flush: () => void;
} {
  const { wait = 300, leading = false } = options;
  
  // Keep a stable reference to the latest callback
  const callbackRef = useRef(callback);
  callbackRef.current = callback;
  
  // Track the timeout and pending args
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingArgsRef = useRef<TArgs | null>(null);
  const hasLeadingCalledRef = useRef(false);
  
  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);
  
  const cancel = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    pendingArgsRef.current = null;
    hasLeadingCalledRef.current = false;
  }, []);
  
  const flush = useCallback(() => {
    if (timeoutRef.current && pendingArgsRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
      callbackRef.current(...pendingArgsRef.current);
      pendingArgsRef.current = null;
      hasLeadingCalledRef.current = false;
    }
  }, []);
  
  const call = useCallback((...args: TArgs) => {
    pendingArgsRef.current = args;
    
    // Handle leading edge
    if (leading && !hasLeadingCalledRef.current) {
      hasLeadingCalledRef.current = true;
      callbackRef.current(...args);
      return;
    }
    
    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    // Set new timeout for trailing edge
    timeoutRef.current = setTimeout(() => {
      if (pendingArgsRef.current) {
        callbackRef.current(...pendingArgsRef.current);
        pendingArgsRef.current = null;
      }
      hasLeadingCalledRef.current = false;
      timeoutRef.current = null;
    }, wait);
  }, [wait, leading]);
  
  return { call, cancel, flush };
}

/**
 * Creates a debounced value that updates after the specified delay.
 * Useful for syncing input state with debounced API calls.
 * 
 * @example
 * ```tsx
 * const [searchQuery, setSearchQuery] = useState('');
 * const debouncedQuery = useDebouncedValue(searchQuery, 300);
 * 
 * useEffect(() => {
 *   if (debouncedQuery) {
 *     fetchSearchResults(debouncedQuery);
 *   }
 * }, [debouncedQuery]);
 * ```
 */
export function useDebouncedValue<T>(
  value: T,
  wait: number = 300
): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  
  const { call } = useDebouncedCallback(
    (newValue: T) => setDebouncedValue(newValue),
    { wait }
  );
  
  useEffect(() => {
    call(value);
  }, [value, call]);
  
  return debouncedValue;
}
