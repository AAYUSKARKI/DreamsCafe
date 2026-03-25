interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

const cache = new Map<string, CacheEntry<unknown>>();
const inFlight = new Map<string, Promise<unknown>>();

export const getCachedValue = <T>(key: string, staleTime = 0): T | null => {
  const entry = cache.get(key);
  if (!entry) return null;

  if (staleTime > 0 && Date.now() - entry.timestamp > staleTime) {
    cache.delete(key);
    return null;
  }

  return entry.data as T;
};

export const setCachedValue = <T>(key: string, value: T) => {
  cache.set(key, {
    data: value,
    timestamp: Date.now(),
  });
};

export const clearCachedValue = (key: string) => {
  cache.delete(key);
};

export const runCachedRequest = async <T>(
  key: string,
  request: () => Promise<T>
) => {
  const pending = inFlight.get(key);
  if (pending) {
    return pending as Promise<T>;
  }

  const nextRequest = request()
    .then((result) => {
      setCachedValue(key, result);
      return result;
    })
    .finally(() => {
      inFlight.delete(key);
    });

  inFlight.set(key, nextRequest);
  return nextRequest;
};
