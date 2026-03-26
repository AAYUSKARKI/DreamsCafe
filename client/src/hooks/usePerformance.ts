import { useCallback, useEffect, useRef, useState } from 'react';
import { debounce, throttle } from '../lib/performance';

/**
 * useDebounce - Hook to debounce a value
 * @param value - The value to debounce
 * @param delay - Delay in milliseconds (default: 300ms)
 * @returns Debounced value
 * 
 * @example
 * const debouncedSearch = useDebounce(searchQuery, 300);
 * 
 * useEffect(() => {
 *   // API call with debounced value
 *   fetchResults(debouncedSearch);
 * }, [debouncedSearch]);
 */
export function useDebounce<T>(value: T, delay: number = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

/**
 * useDebouncedCallback - Hook to debounce a callback function
 * @param callback - The callback to debounce
 * @param delay - Delay in milliseconds (default: 300ms)
 * @returns Debounced callback
 * 
 * @example
 * const debouncedSearch = useDebouncedCallback((query: string) => {
 *   console.log('Searching:', query);
 * }, 300);
 * 
 * <input onChange={(e) => debouncedSearch(e.target.value)} />
 */
export function useDebouncedCallback<T extends (...args: Parameters<T>) => void>(
  callback: T,
  delay: number = 300
): T {
  const callbackRef = useRef(callback);
  
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useCallback(
    debounce((...args: Parameters<T>) => {
      callbackRef.current(...args);
    }, delay),
    [delay]
  ) as T;
}

/**
 * useThrottle - Hook to throttle a value
 * @param value - The value to throttle
 * @param limit - Time limit in milliseconds (default: 100ms)
 * @returns Throttled value
 * 
 * @example
 * const throttledScrollY = useThrottle(window.scrollY, 100);
 */
export function useThrottle<T>(value: T, limit: number = 100): T {
  const [throttledValue, setThrottledValue] = useState<T>(value);
  const lastRan = useRef(Date.now());

  useEffect(() => {
    const handler = setTimeout(() => {
      if (Date.now() - lastRan.current >= limit) {
        setThrottledValue(value);
        lastRan.current = Date.now();
      }
    }, limit - (Date.now() - lastRan.current));

    return () => {
      clearTimeout(handler);
    };
  }, [value, limit]);

  return throttledValue;
}

/**
 * useThrottledCallback - Hook to throttle a callback function
 * @param callback - The callback to throttle
 * @param limit - Time limit in milliseconds (default: 100ms)
 * @returns Throttled callback
 * 
 * @example
 * const throttledScrollHandler = useThrottledCallback(() => {
 *   console.log('Scroll:', window.scrollY);
 * }, 100);
 */
export function useThrottledCallback<T extends (...args: Parameters<T>) => void>(
  callback: T,
  limit: number = 100
): T {
  const callbackRef = useRef(callback);
  
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useCallback(
    throttle((...args: Parameters<T>) => {
      callbackRef.current(...args);
    }, limit),
    [limit]
  ) as T;
}

/**
 * useIntersectionObserver - Hook to detect when an element is in viewport
 * @param options - IntersectionObserver options
 * @returns [ref, isIntersecting]
 * 
 * @example
 * const [ref, isIntersecting] = useIntersectionObserver({ threshold: 0.1 });
 * 
 * <div ref={ref}>
 *   {isIntersecting && <HeavyComponent />}
 * </div>
 */
export function useIntersectionObserver(
  options: IntersectionObserverInit = {}
): [React.RefObject<HTMLDivElement | null>, boolean] {
  const [isIntersecting, setIsIntersecting] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    observerRef.current = new IntersectionObserver(([entry]) => {
      setIsIntersecting(entry.isIntersecting);
    }, options);

    observerRef.current.observe(element);

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [options.threshold, options.root, options.rootMargin]);

  return [ref, isIntersecting];
}

/**
 * useLazyLoad - Hook for lazy loading content when in viewport
 * @param options - IntersectionObserver options
 * @returns [ref, shouldLoad]
 * 
 * @example
 * const [ref, shouldLoad] = useLazyLoad();
 * 
 * <div ref={ref}>
 *   {shouldLoad ? <ExpensiveContent /> : <Placeholder />}
 * </div>
 */
export function useLazyLoad(
  options: IntersectionObserverInit = { rootMargin: '100px' }
): [React.RefObject<HTMLDivElement | null>, boolean] {
  return useIntersectionObserver(options);
}

/**
 * usePrefetchOnHover - Hook to prefetch data when user hovers over an element
 * @param prefetchFn - Function to call for prefetching
 * @param delay - Delay before prefetching (default: 100ms)
 * @returns Mouse event handlers
 * 
 * @example
 * const prefetchFn = () => queryClient.prefetchQuery({...});
 * const handlers = usePrefetchOnHover(prefetchFn);
 * 
 * <Link to="/menu" onMouseEnter={handlers.onMouseEnter} onMouseLeave={handlers.onMouseLeave}>
 *   Menu
 * </Link>
 */
export function usePrefetchOnHover(
  prefetchFn: () => void,
  delay: number = 100
) {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const onMouseEnter = useCallback(() => {
    timeoutRef.current = setTimeout(() => {
      prefetchFn();
    }, delay);
  }, [prefetchFn, delay]);

  const onMouseLeave = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  return { onMouseEnter, onMouseLeave };
}
