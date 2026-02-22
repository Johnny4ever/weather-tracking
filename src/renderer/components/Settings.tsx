import { useState } from 'react';
import { useStore } from '../store';
import { ActivityType, TemperatureUnit, WindUnit } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export function Settings({ isOpen, onClose }: Props) {
  const settings = useStore((s) => s.settings);
  const updateSettings = useStore((s) => s.updateSettings);
  const detectLocation = useStore((s) => s.detectLocation);
  const fetchForecast = useStore((s) => s.fetchForecast);
  const fetchTides = useStore((s) => s.fetchTides);

  const [apiKey, setApiKey] = useState(settings.stormglassApiKey);

  if (!isOpen) return null;

  const toggleActivity = (activity: ActivityType) => {
    const current = settings.activities;
    const updated = current.includes(activity)
      ? current.filter((a) => a !== activity)
      : [...current, activity];
    if (updated.length > 0) {
      updateSettings({ activities: updated });
    }
  };

  const handleDetectLocation = async () => {
    await detectLocation();
    fetchForecast();
    fetchTides();
  };

  const handleSaveApiKey = () => {
    updateSettings({ stormglassApiKey: apiKey });
    // Delay to let Zustand state propagate before fetching
    setTimeout(() => fetchTides(), 100);
  };

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Settings</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl leading-none"
          >
            x
          </button>
        </div>

        {/* Location */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Location
          </label>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">
              {settings.locationName}
            </span>
            <button
              onClick={handleDetectLocation}
              className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded hover:bg-blue-100"
            >
              Use current location
            </button>
          </div>
        </div>

        {/* Units */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Temperature
          </label>
          <div className="flex gap-2">
            {(['celsius', 'fahrenheit'] as TemperatureUnit[]).map((unit) => (
              <button
                key={unit}
                onClick={() => updateSettings({ temperatureUnit: unit })}
                className={`text-sm px-3 py-1 rounded ${
                  settings.temperatureUnit === unit
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {unit === 'celsius' ? '°C' : '°F'}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Wind Speed
          </label>
          <div className="flex gap-2">
            {(['kmh', 'mph'] as WindUnit[]).map((unit) => (
              <button
                key={unit}
                onClick={() => updateSettings({ windUnit: unit })}
                className={`text-sm px-3 py-1 rounded ${
                  settings.windUnit === unit
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {unit === 'kmh' ? 'km/h' : 'mph'}
              </button>
            ))}
          </div>
        </div>

        {/* Activities */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Activities
          </label>
          <div className="flex gap-2">
            {([
              { id: 'beach' as ActivityType, label: 'Beach / General' },
              { id: 'hiking' as ActivityType, label: 'Hiking / Walking' },
            ]).map(({ id, label }) => (
              <button
                key={id}
                onClick={() => toggleActivity(id)}
                className={`text-sm px-3 py-1 rounded ${
                  settings.activities.includes(id)
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Stormglass API Key */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Stormglass API Key (for tide data)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter API key..."
              className="flex-1 text-sm border border-gray-300 rounded px-2 py-1"
            />
            <button
              onClick={handleSaveApiKey}
              className="text-sm bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
            >
              Save
            </button>
          </div>
          {settings.stormglassApiKey ? (
            <p className="text-xs text-green-600 mt-1">
              API key saved ({settings.stormglassApiKey.slice(0, 8)}...)
            </p>
          ) : (
            <p className="text-xs text-gray-400 mt-1">
              Free at stormglass.io (10 req/day). Optional — tide info hidden without key.
            </p>
          )}
        </div>

        <button
          onClick={onClose}
          className="w-full text-sm bg-gray-100 text-gray-700 py-2 rounded hover:bg-gray-200"
        >
          Close
        </button>
      </div>
    </div>
  );
}
