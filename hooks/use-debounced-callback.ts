/**
 * Custom hook for debounced callbacks using TanStack Pacer.
 * Useful for search inputs, autocomplete, and any input that shouldn't
 * trigger an action on every keystroke.
 */

import { useCallback, useRef, useEffect, useState } from 'react';
import { debounce } from '@tanstack/pacer';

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
  
  /**
   * If true, the callback will be executed at the end of the wait period.
   * @default true
   */
  trailing?: boolean;
}

interface DebouncedFunction<TArgs extends unknown[]> {
  (...args: TArgs): void;
  cancel: () => void;
  flush: () => void;
}

/**
 * Creates a debounced version of the provided callback.
 * 
 * @example
 * ```tsx
 * const { call: searchApi } = useDebouncedCallback(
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
  const { wait = 300, leading = false, trailing = true } = options;
  
  // Keep a stable reference to the latest callback
  const callbackRef = useRef(callback);
  callbackRef.current = callback;
  
  // Create the debounced function
  const debouncedFnRef = useRef<DebouncedFunction<TArgs> | null>(null);
  
  // Initialize/update debounced function when options change
  useEffect(() => {
    debouncedFnRef.current = debounce(
      (...args: TArgs) => callbackRef.current(...args),
      {
        wait,
        leading,
        trailing,
      }
    ) as DebouncedFunction<TArgs>;
    
    return () => {
      debouncedFnRef.current?.cancel();
    };
  }, [wait, leading, trailing]);
  
  const call = useCallback((...args: TArgs) => {
    debouncedFnRef.current?.(...args);
  }, []);
  
  const cancel = useCallback(() => {
    debouncedFnRef.current?.cancel();
  }, []);
  
  const flush = useCallback(() => {
    debouncedFnRef.current?.flush();
  }, []);
  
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
