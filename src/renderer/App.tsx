import { useEffect, useState } from 'react';
import { useStore } from './store';
import { ForecastGrid } from './components/ForecastGrid';
import { OfflineBanner } from './components/OfflineBanner';
import { Settings } from './components/Settings';

const REFRESH_INTERVAL = 3 * 60 * 60 * 1000; // 3 hours

export function App() {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settings = useStore((s) => s.settings);
  const status = useStore((s) => s.status);
  const lastUpdated = useStore((s) => s.lastUpdated);
  const loadFromCache = useStore((s) => s.loadFromCache);
  const detectLocation = useStore((s) => s.detectLocation);
  const fetchForecast = useStore((s) => s.fetchForecast);
  const fetchTides = useStore((s) => s.fetchTides);

  useEffect(() => {
    // Load cached data first for instant UI
    loadFromCache();

    const init = async () => {
      // Always try to detect real location (IP-based fallback is fast)
      await detectLocation();
      await Promise.all([fetchForecast(), fetchTides()]);
    };
    init();

    // Auto-refresh every 3 hours
    const interval = setInterval(() => {
      fetchForecast();
      fetchTides();
    }, REFRESH_INTERVAL);

    return () => clearInterval(interval);
  }, []);

  // Re-fetch when location changes
  useEffect(() => {
    if (settings.latitude !== null && settings.longitude !== null) {
      fetchForecast();
      fetchTides();
    }
  }, [settings.latitude, settings.longitude]);

  // Re-fetch tides when API key changes
  useEffect(() => {
    if (settings.stormglassApiKey && settings.latitude !== null) {
      fetchTides();
    }
  }, [settings.stormglassApiKey]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Weather Tracker</h1>
            <p className="text-sm text-gray-500">{settings.locationName}</p>
          </div>
          <div className="flex items-center gap-3">
            {status === 'loading' && (
              <span className="text-xs text-gray-400">Updating...</span>
            )}
            {lastUpdated && status !== 'loading' && (
              <span className="text-xs text-gray-400">
                Updated {new Date(lastUpdated).toLocaleTimeString()}
              </span>
            )}
            <button
              onClick={() => {
                fetchForecast();
                fetchTides();
              }}
              className="text-sm bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg hover:bg-blue-100"
            >
              Refresh
            </button>
            <button
              onClick={() => setSettingsOpen(true)}
              className="text-gray-400 hover:text-gray-600 text-xl"
              title="Settings"
            >
              ⚙
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="p-6">
        <OfflineBanner />
        <h2 className="text-sm font-medium text-gray-700 mb-3">
          7-Day Forecast
        </h2>
        <ForecastGrid />
      </main>

      <Settings isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}
