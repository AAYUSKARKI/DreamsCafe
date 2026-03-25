import { useCallback, useEffect, useRef, useState } from "react";
import {
  clearCachedValue,
  getCachedValue,
  runCachedRequest,
} from "../utils/queryCache";

interface UseCachedQueryOptions<T> {
  cacheKey: string;
  queryFn: () => Promise<T>;
  staleTime?: number;
  enabled?: boolean;
  keepPreviousData?: boolean;
}

interface UseCachedQueryState<T> {
  data: T | null;
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useCachedQuery<T>({
  cacheKey,
  queryFn,
  staleTime = 0,
  enabled = true,
  keepPreviousData = true,
}: UseCachedQueryOptions<T>): UseCachedQueryState<T> {
  const cachedValue = enabled ? getCachedValue<T>(cacheKey, staleTime) : null;
  const [data, setData] = useState<T | null>(cachedValue);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(enabled && !cachedValue);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const mountedRef = useRef(true);
  const dataRef = useRef<T | null>(cachedValue);

  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  const execute = useCallback(
    async (force = false) => {
      if (!enabled) return;

      if (force) {
        clearCachedValue(cacheKey);
      }

      const nextCachedValue = getCachedValue<T>(cacheKey, staleTime);
      if (nextCachedValue && !force) {
        setData(nextCachedValue);
        setIsLoading(false);
        return;
      }

      setError(null);
      setIsRefreshing(keepPreviousData && !!dataRef.current);
      setIsLoading(!keepPreviousData || !dataRef.current);

      try {
        const result = await runCachedRequest(cacheKey, queryFn);
        if (!mountedRef.current) return;
        setData(result);
      } catch (err) {
        if (!mountedRef.current) return;
        setError(err instanceof Error ? err.message : "Failed to load data.");
      } finally {
        if (mountedRef.current) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [cacheKey, enabled, keepPreviousData, queryFn, staleTime]
  );

  useEffect(() => {
    mountedRef.current = true;
    void execute();
    return () => {
      mountedRef.current = false;
    };
  }, [execute]);

  const refresh = useCallback(async () => {
    await execute(true);
  }, [execute]);

  return {
    data,
    isLoading,
    isRefreshing,
    error,
    refresh,
  };
}
