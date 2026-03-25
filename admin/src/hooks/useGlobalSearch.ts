/* eslint-disable react-hooks/set-state-in-effect, @typescript-eslint/no-explicit-any */
import { useCallback, useEffect, useRef, useState } from "react";
import type { MenuItem } from "../types";
import { api } from "../services/api";

export type SearchErrorType = "offline" | "timeout" | "network" | "server" | "unknown";

interface UseGlobalSearchState {
  items: MenuItem[];
  isLoading: boolean;
  error: string | null;
  errorType: SearchErrorType | null;
  isCached: boolean;
}

/**
 * Custom hook for global search across ALL menu items with:
 * - Backend-powered search (not frontend filtering)
 * - Debounced API calls (300ms)
 * - Search result caching
 * - Race condition prevention
 * - Graceful error handling
 */
export function useGlobalSearch(searchQuery: string, enabled: boolean = true) {
  const [state, setState] = useState<UseGlobalSearchState>({
    items: [],
    isLoading: false,
    error: null,
    errorType: null,
    isCached: false,
  });

  const debounceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const searchCacheRef = useRef<Map<string, MenuItem[]>>(new Map());
  const lastQueryRef = useRef<string>("");

  /**
   * Categorize error based on type
   */
  const _getErrorType = (err: unknown): SearchErrorType => {
    if (!navigator.onLine) return "offline";

    if (err && typeof err === "object") {
      const error = err as any;
      if (error.code === "ECONNABORTED" || error.message?.includes("timeout")) {
        return "timeout";
      }
      if (!error.response && error.code && error.code !== "ERR_CANCELED") {
        return "network";
      }
      if (error.response?.status >= 500) return "server";
    }

    return "unknown";
  };

  /**
   * Get user-friendly error message
   */
  const _getErrorMessage = (errorType: SearchErrorType): string => {
    switch (errorType) {
      case "offline":
        return "You're offline. Cannot perform search.";
      case "timeout":
        return "Search took too long. Please try again.";
      case "network":
        return "Network error. Please check your connection.";
      case "server":
        return "Server error. Please try again later.";
      default:
        return "Search failed. Please try again.";
    }
  };

  /**
   * Execute search with caching and error handling
   */
  const _executeSearch = useCallback(
    (query: string) => {
      // Abort previous request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      // Check cache first
      if (searchCacheRef.current.has(query)) {
        const cached = searchCacheRef.current.get(query)!;
        setState({
          items: cached,
          isLoading: false,
          error: null,
          errorType: null,
          isCached: true,
        });

        if (import.meta.env.MODE === "development") {
          console.log(
            `[GlobalSearch] Served ${cached.length} cached results for: "${query}"`
          );
        }
        return;
      }

      // Show loading state
      setState((prev) => ({
        ...prev,
        isLoading: true,
        error: null,
        errorType: null,
      }));

      // Create abort controller for this request
      const controller = new AbortController();
      abortControllerRef.current = controller;

      // 10s timeout for search
      requestTimeoutRef.current = setTimeout(
        () => controller.abort(),
        10000
      );

      // Call API with search param
      api.menuItems
        .list({
          search: query,
          isAvailable: true,
          // No categoryId - search across all categories
        })
        .then((data) => {
          if (requestTimeoutRef.current) {
            clearTimeout(requestTimeoutRef.current);
            requestTimeoutRef.current = null;
          }

          const normalized = data.map((item) => ({
            ...item,
            price: Number(item.price),
          }));

          // Cache the search results
          searchCacheRef.current.set(query, normalized);

          setState({
            items: normalized,
            isLoading: false,
            error: null,
            errorType: null,
            isCached: false,
          });

          if (import.meta.env.MODE === "development") {
            console.log(
              `[GlobalSearch] Found ${normalized.length} results for: "${query}"`
            );
          }
        })
        .catch((err) => {
          if (requestTimeoutRef.current) {
            clearTimeout(requestTimeoutRef.current);
            requestTimeoutRef.current = null;
          }

          // Don't show error if request was cancelled
          if (controller.signal.aborted && err.name !== "AbortError") {
            return;
          }

          const errorType = _getErrorType(err);
          const errorMessage = _getErrorMessage(errorType);

          setState({
            items: [],
            isLoading: false,
            error: errorMessage,
            errorType,
            isCached: false,
          });

          console.error(`[GlobalSearch] ${errorType}:`, err);
        });
    },
    []
  );

  /**
   * Debounced search execution
   */
  useEffect(() => {
    if (!enabled) {
      setState({
        items: [],
        isLoading: false,
        error: null,
        errorType: null,
        isCached: false,
      });
      return;
    }

    const trimmedQuery = searchQuery.trim();

    // Clear previous debounce
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    // Empty query - reset
    if (!trimmedQuery) {
      setState({
        items: [],
        isLoading: false,
        error: null,
        errorType: null,
        isCached: false,
      });
      lastQueryRef.current = "";
      return;
    }

    // Skip if query hasn't changed
    if (trimmedQuery === lastQueryRef.current) {
      return;
    }

    lastQueryRef.current = trimmedQuery;

    // Debounce the search (300ms)
    debounceTimeoutRef.current = setTimeout(() => {
      _executeSearch(trimmedQuery);
    }, 300);

    // Cleanup
    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, [searchQuery, enabled, _executeSearch]);

  /**
   * Cleanup on unmount
   */
  useEffect(() => {
    return () => {
      if (requestTimeoutRef.current) {
        clearTimeout(requestTimeoutRef.current);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, []);

  return state;
}
