import { create } from 'zustand';
import {
  AppState,
  AppStatus,
  DayForecast,
  Settings,
  TideData,
} from './types';
import { fetchWeatherForecast } from './services/weatherApi';
import { fetchTideData } from './services/tideApi';
import {
  CACHE_KEYS,
  readCache,
  readCacheWithTimestamp,
  writeCache,
  TIDE_TTL,
} from './services/cache';

const DEFAULT_SETTINGS: Settings = {
  latitude: null,
  longitude: null,
  locationName: 'Detecting...',
  temperatureUnit: 'celsius',
  windUnit: 'kmh',
  activities: ['beach', 'hiking'],
  stormglassApiKey: '',
};

interface AppStore extends AppState {
  fetchForecast: () => Promise<void>;
  fetchTides: () => Promise<void>;
  updateSettings: (partial: Partial<Settings>) => void;
  loadFromCache: () => void;
  detectLocation: () => Promise<void>;
  setStatus: (status: AppStatus) => void;
}

export const useStore = create<AppStore>((set, get) => ({
  forecast: [],
  tideData: null,
  settings: (() => {
    const cached = readCache<Settings>(CACHE_KEYS.SETTINGS);
    return cached ?? DEFAULT_SETTINGS;
  })(),
  status: 'loading',
  lastUpdated: null,
  error: null,

  loadFromCache: () => {
    const forecastCache = readCacheWithTimestamp<DayForecast[]>(
      CACHE_KEYS.FORECAST
    );
    const tideCache = readCacheWithTimestamp<TideData[]>(CACHE_KEYS.TIDE);

    if (forecastCache) {
      set({
        forecast: forecastCache.data,
        lastUpdated: new Date(forecastCache.timestamp).toISOString(),
        status: 'offline',
      });
    }
    if (tideCache) {
      set({ tideData: tideCache.data });
    }
  },

  fetchForecast: async () => {
    const { settings } = get();
    if (settings.latitude === null || settings.longitude === null) return;

    try {
      set({ status: 'loading' });
      const forecast = await fetchWeatherForecast(
        settings.latitude,
        settings.longitude
      );
      writeCache(CACHE_KEYS.FORECAST, forecast);
      set({
        forecast,
        status: 'ready',
        lastUpdated: new Date().toISOString(),
        error: null,
      });
    } catch (err) {
      const { forecast } = get();
      set({
        status: forecast.length > 0 ? 'offline' : 'error',
        error: err instanceof Error ? err.message : 'Failed to fetch forecast',
      });
    }
  },

  fetchTides: async () => {
    const { settings } = get();
    console.log('fetchTides called, apiKey present:', !!settings.stormglassApiKey, 'lat:', settings.latitude);
    if (
      settings.latitude === null ||
      settings.longitude === null ||
      !settings.stormglassApiKey
    ) {
      console.log('fetchTides skipped: missing', !settings.stormglassApiKey ? 'API key' : 'location');
      return;
    }

    // Check cache first (24h TTL)
    const cached = readCache<TideData[]>(CACHE_KEYS.TIDE, TIDE_TTL);
    if (cached) {
      set({ tideData: cached });
      return;
    }

    // Check if we recently hit the quota limit
    const quotaHit = readCache<boolean>('tide_quota_exceeded', 60 * 60 * 1000); // 1h cooldown
    if (quotaHit) {
      console.log('Skipping tide fetch — quota exceeded, waiting for cooldown');
      return;
    }

    try {
      console.log('Fetching tide data for', settings.latitude, settings.longitude);
      const tideData = await fetchTideData(
        settings.latitude,
        settings.longitude,
        settings.stormglassApiKey
      );
      console.log('Tide data result:', tideData.length, 'entries');
      if (tideData.length > 0) {
        writeCache(CACHE_KEYS.TIDE, tideData);
      }
      set({ tideData: tideData.length > 0 ? tideData : null });
    } catch (err) {
      console.error('Tide fetch error:', err);
      if (err instanceof Error && err.message.includes('quota')) {
        writeCache('tide_quota_exceeded', true);
      }
      set({ tideData: null });
    }
  },

  updateSettings: (partial: Partial<Settings>) => {
    const newSettings = { ...get().settings, ...partial };
    writeCache(CACHE_KEYS.SETTINGS, newSettings);
    set({ settings: newSettings });
  },

  detectLocation: async () => {
    // Helper to reverse-geocode coordinates into a city name
    const reverseGeocode = async (lat: number, lon: number): Promise<string> => {
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`
        );
        if (res.ok) {
          const data = await res.json();
          return (
            data.address?.city ||
            data.address?.town ||
            data.address?.suburb ||
            `${lat.toFixed(2)}, ${lon.toFixed(2)}`
          );
        }
      } catch {
        // ignore
      }
      return `${lat.toFixed(2)}, ${lon.toFixed(2)}`;
    };

    // Try browser geolocation first (with a short timeout)
    const browserResult = await new Promise<{ lat: number; lon: number } | null>(
      (resolve) => {
        if (!navigator.geolocation) {
          resolve(null);
          return;
        }
        const timer = setTimeout(() => resolve(null), 5000);
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            clearTimeout(timer);
            resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude });
          },
          () => {
            clearTimeout(timer);
            resolve(null);
          },
          { timeout: 5000 }
        );
      }
    );

    if (browserResult) {
      const name = await reverseGeocode(browserResult.lat, browserResult.lon);
      get().updateSettings({
        latitude: browserResult.lat,
        longitude: browserResult.lon,
        locationName: name,
      });
      return;
    }

    // Fallback: IP-based geolocation (no permissions needed)
    try {
      const res = await fetch('https://ipapi.co/json/');
      if (res.ok) {
        const data = await res.json();
        if (data.latitude && data.longitude) {
          get().updateSettings({
            latitude: data.latitude,
            longitude: data.longitude,
            locationName: data.city || `${data.latitude}, ${data.longitude}`,
          });
          return;
        }
      }
    } catch {
      // ignore
    }

    // Last resort: default to Sydney
    get().updateSettings({
      latitude: -33.8688,
      longitude: 151.2093,
      locationName: 'Sydney (default)',
    });
  },

  setStatus: (status: AppStatus) => set({ status }),
}));
