interface CachedData<T> {
  data: T;
  timestamp: number;
}

const DEFAULT_TTL = 3 * 60 * 60 * 1000; // 3 hours
const TIDE_TTL = 24 * 60 * 60 * 1000; // 24 hours

export function writeCache<T>(key: string, data: T): void {
  const cached: CachedData<T> = {
    data,
    timestamp: Date.now(),
  };
  localStorage.setItem(key, JSON.stringify(cached));
}

export function readCache<T>(key: string, ttl?: number): T | null {
  const raw = localStorage.getItem(key);
  if (!raw) return null;

  try {
    const cached: CachedData<T> = JSON.parse(raw);
    const maxAge = ttl ?? DEFAULT_TTL;
    if (Date.now() - cached.timestamp > maxAge) {
      return null; // expired
    }
    return cached.data;
  } catch {
    return null;
  }
}

export function readCacheWithTimestamp<T>(
  key: string
): { data: T; timestamp: number } | null {
  const raw = localStorage.getItem(key);
  if (!raw) return null;

  try {
    const cached: CachedData<T> = JSON.parse(raw);
    return { data: cached.data, timestamp: cached.timestamp };
  } catch {
    return null;
  }
}

export function clearCache(key: string): void {
  localStorage.removeItem(key);
}

export const CACHE_KEYS = {
  FORECAST: 'weather_forecast',
  TIDE: 'tide_data',
  SETTINGS: 'app_settings',
} as const;

export { DEFAULT_TTL, TIDE_TTL };
