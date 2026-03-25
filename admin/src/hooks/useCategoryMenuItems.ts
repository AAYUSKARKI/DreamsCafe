/* eslint-disable react-hooks/set-state-in-effect, @typescript-eslint/no-explicit-any */
import { useCallback, useEffect, useRef, useState } from "react";
import type { MenuItem } from "../types";
import { api } from "../services/api";
import { cacheManager } from "../utils/cacheManager";

export type ErrorType = "offline" | "timeout" | "network" | "server" | "unknown";

interface UseCategoryMenuItemsState {
  items: MenuItem[];
  isLoading: boolean;
  error: string | null;
  errorType: ErrorType | null;
  isCached: boolean;
  isRefreshing: boolean;
}

/**
 * Custom hook for managing category-based menu item loading with:
 * - Immediate cache serving (stale-while-revalidate)
 * - Automatic background refresh
 * - Offline detection
 * - Error differentiation (timeout vs network vs server)
 * - Race condition prevention
 */
export function useCategoryMenuItems(categoryId: string) {
  const [state, setState] = useState<UseCategoryMenuItemsState>({
    items: [],
    isLoading: false,
    error: null,
    errorType: null,
    isCached: false,
    isRefreshing: false,
  });

  const requestTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const activeRequestRef = useRef<Promise<MenuItem[]> | null>(null);

  /**
   * Categorize error based on type and axios error code
   */
  const _getErrorType = (err: unknown): ErrorType => {
    if (!navigator.onLine) return "offline";

    if (err && typeof err === "object") {
      const error = err as any;
      // Timeout errors
      if (error.code === "ECONNABORTED" || error.message?.includes("timeout")) {
        return "timeout";
      }
      // Network errors (no response received)
      if (!error.response && error.code && error.code !== "ERR_CANCELED") {
        return "network";
      }
      // Server errors (response received with error status)
      if (error.response?.status >= 500) return "server";
    }

    return "unknown";
  };

  /**
   * Get user-friendly error message
   */
  const _getErrorMessage = (errorType: ErrorType): string => {
    switch (errorType) {
      case "offline":
        return "You're offline. Showing cached menu items.";
      case "timeout":
        return "Menu loading took too long. Using cached data.";
      case "network":
        return "Network error. Please check your connection.";
      case "server":
        return "Server error. Please try again later.";
      default:
        return "Unable to load menu items. Please try again.";
    }
  };

  /**
   * Fetch menu items with timeout protection and race condition prevention
   */
  const _fetchMenuItems = useCallback(
    (isBackground = false): Promise<MenuItem[]> => {
      // Prevent duplicate requests for same category
      if (
        activeRequestRef.current &&
        !isBackground
      ) {
        return activeRequestRef.current;
      }

      const controller = new AbortController();
      abortControllerRef.current = controller;

      // 10 second timeout for API calls
      const timeoutDuration = isBackground ? 15000 : 10000;
      requestTimeoutRef.current = setTimeout(
        () => controller.abort(),
        timeoutDuration
      );

      if (!isBackground) {
        setState((prev) => ({ ...prev, isLoading: true, error: null }));
      } else {
        setState((prev) => ({ ...prev, isRefreshing: true }));
      }

      const promise = api.menuItems
        .list({
          categoryId,
          isAvailable: true,
        })
        .then((data) => {
          // Clear abort timeout
          if (requestTimeoutRef.current) {
            clearTimeout(requestTimeoutRef.current);
            requestTimeoutRef.current = null;
          }

          // Normalize prices
          const normalized = data.map((item) => ({
            ...item,
            price: Number(item.price),
          }));

          // Cache the fetched data
          cacheManager.setMenuItems(categoryId, normalized);

          // Update state
          setState((prev) => ({
            ...prev,
            items: normalized,
            isLoading: false,
            isRefreshing: false,
            error: null,
            errorType: null,
            isCached: false, // Fresh from API
          }));

          if (import.meta.env.MODE === "development") {
            console.log(
              `[MenuItems Cache] Loaded ${normalized.length} items for category ${categoryId}`
            );
          }

          return normalized;
        })
        .catch((err) => {
          // Clear abort timeout
          if (requestTimeoutRef.current) {
            clearTimeout(requestTimeoutRef.current);
            requestTimeoutRef.current = null;
          }

          // Check if request was cancelled (component unmounted)
          if (controller.signal.aborted && err.name !== "AbortError") {
            return [];
          }

          const errorType = _getErrorType(err);
          const errorMessage = _getErrorMessage(errorType);

          // Try to serve from cache on error
          const cached = cacheManager.getMenuItems(categoryId);
          if (cached) {
            setState((prev) => ({
              ...prev,
              items: cached,
              isLoading: false,
              isRefreshing: false,
              isCached: true,
              error:
                errorType === "offline"
                  ? errorMessage
                  : `${errorMessage} (showing cached)`,
              errorType,
            }));

            if (import.meta.env.MODE === "development") {
              console.warn(
                `[MenuItems Cache] Using cached data due to ${errorType}:`,
                err
              );
            }

            return cached;
          }

          // No cache available - show error
          setState((prev) => ({
            ...prev,
            isLoading: false,
            isRefreshing: false,
            items: [],
            error: errorMessage,
            errorType,
          }));

          console.error(`[MenuItems Error] ${errorType}:`, err);
          return [];
        });

      if (!isBackground) {
        activeRequestRef.current = promise;
        promise.finally(() => {
          activeRequestRef.current = null;
        });
      }

      return promise;
    },
    [categoryId]
  );

  /**
   * Load menu items for category with stale-while-revalidate pattern
   */
  useEffect(() => {
    if (!categoryId) return;

    // 1. Try to serve from cache immediately (stale-while-revalidate)
    const cached = cacheManager.getMenuItems(categoryId);
    if (cached) {
      setState((prev) => ({
        ...prev,
        items: cached,
        isCached: true,
        error: null,
        isLoading: false,
      }));

      if (import.meta.env.MODE === "development") {
        console.log(`[MenuItems Cache] Served ${cached.length} cached items`);
      }
    }

    // 2. Check if cache needs refresh
    const shouldFetch = !cached || cacheManager.needsRefresh(categoryId);

    if (shouldFetch) {
      // 3. Fetch fresh data in background
      _fetchMenuItems(!!cached); // true = background refresh if cache exists
    }

    // 4. Cleanup on unmount
    return () => {
      if (requestTimeoutRef.current) {
        clearTimeout(requestTimeoutRef.current);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [categoryId, _fetchMenuItems]);

  /**
   * Manual refresh trigger (e.g., pull-to-refresh)
   */
  const refresh = useCallback(() => {
    cacheManager.clearCache(categoryId);
    return _fetchMenuItems(false);
  }, [categoryId, _fetchMenuItems]);

  return { ...state, refresh };
}
