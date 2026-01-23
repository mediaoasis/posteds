/**
 * Cache Service - Manages localStorage caching for static data
 * Reduces API calls and improves performance
 */

interface CacheItem<T> {
  data: T;
  timestamp: number;
  expiresIn: number; // milliseconds
}

class CacheService {
  private prefix = 'bp_cache_';

  /**
   * Set data in cache with expiration time
   * @param key - Cache key
   * @param data - Data to cache
   * @param expiresInMinutes - Expiration time in minutes (default: 10)
   */
  set<T>(key: string, data: T, expiresInMinutes: number = 10): void {
    try {
      const cacheItem: CacheItem<T> = {
        data,
        timestamp: Date.now(),
        expiresIn: expiresInMinutes * 60 * 1000
      };
      localStorage.setItem(this.prefix + key, JSON.stringify(cacheItem));
    } catch (error) {
      console.warn('Cache set error:', error);
    }
  }

  /**
   * Get data from cache if not expired
   * @param key - Cache key
   * @returns Cached data or null if expired/not found
   */
  get<T>(key: string): T | null {
    try {
      const cached = localStorage.getItem(this.prefix + key);
      if (!cached) return null;

      const cacheItem: CacheItem<T> = JSON.parse(cached);
      const now = Date.now();
      const age = now - cacheItem.timestamp;

      // Check if expired
      if (age > cacheItem.expiresIn) {
        this.delete(key);
        return null;
      }

      return cacheItem.data;
    } catch (error) {
      console.warn('Cache get error:', error);
      return null;
    }
  }

  /**
   * Delete specific cache entry
   * @param key - Cache key
   */
  delete(key: string): void {
    try {
      localStorage.removeItem(this.prefix + key);
    } catch (error) {
      console.warn('Cache delete error:', error);
    }
  }

  /**
   * Clear all cache entries
   */
  clearAll(): void {
    try {
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.startsWith(this.prefix)) {
          localStorage.removeItem(key);
        }
      });
    } catch (error) {
      console.warn('Cache clear error:', error);
    }
  }

  /**
   * Check if cache entry exists and is valid
   * @param key - Cache key
   * @returns true if valid cache exists
   */
  has(key: string): boolean {
    return this.get(key) !== null;
  }

  /**
   * Get cache age in seconds
   * @param key - Cache key
   * @returns Age in seconds or -1 if not found
   */
  getAge(key: string): number {
    try {
      const cached = localStorage.getItem(this.prefix + key);
      if (!cached) return -1;

      const cacheItem: CacheItem<any> = JSON.parse(cached);
      return Math.floor((Date.now() - cacheItem.timestamp) / 1000);
    } catch (error) {
      return -1;
    }
  }
}

export const cacheService = new CacheService();

// Cache keys
export const CACHE_KEYS = {
  USER_PROFILE: 'user_profile',
  BRAND_DNA: 'brand_dna',
  PLATFORM_CONNECTIONS: 'platform_connections',
  USER_PLAN: 'user_plan',
  DASHBOARD_STATS: 'dashboard_stats'
};

// Cache expiration times (in minutes)
export const CACHE_EXPIRATION = {
  USER_PROFILE: 10,
  BRAND_DNA: 30,
  PLATFORM_CONNECTIONS: 5,
  USER_PLAN: 5,
  DASHBOARD_STATS: 2
};
