import type { MenuItem } from "../types";

const CACHE_PREFIX = "pos_cache_";
const CACHE_EXPIRY_MS = 30 * 60 * 1000; // 30 minutes

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

/**
 * Hybrid caching strategy: in-memory for speed + localStorage for persistence
 * Immediate serve from cache, refresh in background
 */
export class CacheManager {
  private memoryCache = new Map<string, CacheEntry<MenuItem[]>>();

  /**
   * Get cached menu items for a category
   * Returns cached data if available and not expired
   */
  getMenuItems(categoryId: string): MenuItem[] | null {
    // Try memory cache first (fastest)
    const memEntry = this.memoryCache.get(categoryId);
    if (memEntry && !this._isExpired(memEntry.timestamp)) {
      return memEntry.data;
    }

    // Fall back to localStorage
    try {
      const key = `${CACHE_PREFIX}${categoryId}`;
      const stored = localStorage.getItem(key);
      if (!stored) return null;

      const entry: CacheEntry<MenuItem[]> = JSON.parse(stored);
      if (this._isExpired(entry.timestamp)) {
        localStorage.removeItem(key);
        return null;
      }

      // Restore to memory cache for next access
      this.memoryCache.set(categoryId, entry);
      return entry.data;
    } catch {
      return null;
    }
  }

  /**
   * Set menu items in cache (both memory and localStorage)
   */
  setMenuItems(categoryId: string, items: MenuItem[]): void {
    const entry: CacheEntry<MenuItem[]> = {
      data: items,
      timestamp: Date.now(),
    };

    // Cache in memory
    this.memoryCache.set(categoryId, entry);

    // Persist to localStorage
    try {
      const key = `${CACHE_PREFIX}${categoryId}`;
      localStorage.setItem(key, JSON.stringify(entry));
    } catch {
      // localStorage quota exceeded - continue with memory cache
      console.warn("localStorage quota exceeded, using memory cache only");
    }
  }

  /**
   * Clear cache for a specific category or all categories
   */
  clearCache(categoryId?: string): void {
    if (categoryId) {
      this.memoryCache.delete(categoryId);
      try {
        localStorage.removeItem(`${CACHE_PREFIX}${categoryId}`);
      } catch {
        // Ignore deletion errors
      }
    } else {
      this.memoryCache.clear();
      try {
        const keys = Object.keys(localStorage);
        keys.forEach((key) => {
          if (key.startsWith(CACHE_PREFIX)) {
            localStorage.removeItem(key);
          }
        });
      } catch {
        // Ignore deletion errors
      }
    }
  }

  /**
   * Check if entry is expired
   */
  private _isExpired(timestamp: number): boolean {
    return Date.now() - timestamp > CACHE_EXPIRY_MS;
  }

  /**
   * Get cache age in seconds
   */
  getCacheAge(categoryId: string): number | null {
    const entry = this.memoryCache.get(categoryId);
    if (!entry) return null;
    return Math.round((Date.now() - entry.timestamp) / 1000);
  }

  /**
   * Check if cache needs refresh (older than 5 minutes)
   */
  needsRefresh(categoryId: string): boolean {
    const age = this.getCacheAge(categoryId);
    return age === null || age > 5 * 60;
  }
}

export const cacheManager = new CacheManager();
