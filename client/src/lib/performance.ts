/**
 * Performance optimization utilities: Debounce, Throttle, and related hooks
 * These help reduce unnecessary re-renders and API calls
 */

/**
 * Creates a debounced version of a function
 * @param fn - The function to debounce
 * @param delay - Delay in milliseconds
 * @returns Debounced function
 * 
 * @example
 * const debouncedSearch = debounce((query: string) => {
 *   console.log('Searching for:', query);
 * }, 300);
 */
export function debounce<T extends (...args: Parameters<T>) => void>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  return (...args: Parameters<T>) => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => {
      fn(...args);
    }, delay);
  };
}

/**
 * Creates a throttled version of a function
 * @param fn - The function to throttle
 * @param limit - Time limit in milliseconds
 * @returns Throttled function
 * 
 * @example
 * const throttledScroll = throttle(() => {
 *   console.log('Scroll position:', window.scrollY);
 * }, 100);
 */
export function throttle<T extends (...args: Parameters<T>) => void>(
  fn: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;

  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  };
}

/**
 * Creates a leading & trailing debounced function
 * @param fn - The function to debounce
 * @param delay - Delay in milliseconds
 * @returns Debounced function with leading & trailing edge
 * 
 * @example
 * const debouncedSave = leadingTrailingDebounce((data: string) => {
 *   saveToServer(data);
 * }, 500);
 */
export function leadingTrailingDebounce<T extends (...args: never[]) => void>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  let lastArgs: Parameters<T> | null = null;

  return (...args: Parameters<T>) => {
    lastArgs = args;

    if (timeoutId) {
      clearTimeout(timeoutId);
    }

    const invokeFn = () => {
      if (lastArgs) {
        fn(...lastArgs);
        lastArgs = null;
      }
    };

    // Execute immediately on leading edge
    if (!timeoutId) {
      fn(...args);
    }

    timeoutId = setTimeout(() => {
      invokeFn();
      timeoutId = null;
    }, delay);
  };
}

/**
 * Creates a throttled function that executes on the leading edge
 * @param fn - The function to throttle
 * @param limit - Time limit in milliseconds
 * @returns Throttled function (leading edge)
 */
export function throttleLeading<T extends (...args: Parameters<T>) => void>(
  fn: T,
  limit: number
): (...args: Parameters<T>) => void {
  let lastCall = 0;

  return (...args: Parameters<T>) => {
    const now = Date.now();
    if (now - lastCall >= limit) {
      lastCall = now;
      fn(...args);
    }
  };
}

/**
 * Creates a throttled function that executes on the trailing edge
 * @param fn - The function to throttle
 * @param limit - Time limit in milliseconds
 * @returns Throttled function (trailing edge)
 */
export function throttleTrailing<T extends (...args: never[]) => void>(
  fn: T,
  limit: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  let lastArgs: Parameters<T> | null = null;

  return (...args: Parameters<T>) => {
    lastArgs = args;

    if (!timeoutId) {
      fn(...args);
      lastArgs = null;

      timeoutId = setTimeout(() => {
        if (lastArgs) {
          fn(...lastArgs);
        }
        timeoutId = null;
      }, limit);
    }
  };
}
