import { ActivityType, DayForecast, TideData } from '../types';
import { formatTemp, formatWind, windDirectionToCompass } from '../utils/units';
import { evaluateSuitability } from '../utils/suitability';
import { getWeatherEmoji } from '../services/weatherApi';
import { SuitabilityBadge } from './SuitabilityBadge';
import { TideInfo } from './TideInfo';
import { useStore } from '../store';

interface Props {
  day: DayForecast;
  tideData: TideData | undefined;
  isToday: boolean;
}

const ACTIVITY_LABELS: Record<ActivityType, string> = {
  beach: 'Beach',
  hiking: 'Hiking',
};

export function ForecastCard({ day, tideData, isToday }: Props) {
  const { temperatureUnit, windUnit, activities } = useStore(
    (s) => s.settings
  );

  const dateObj = new Date(day.date + 'T00:00:00');
  const dayName = isToday
    ? 'Today'
    : dateObj.toLocaleDateString([], { weekday: 'short' });
  const dateStr = dateObj.toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
  });

  return (
    <div
      className={`rounded-xl border p-4 min-w-[180px] flex-shrink-0 ${
        isToday ? 'border-blue-300 bg-blue-50/50' : 'border-gray-200 bg-white'
      }`}
    >
      <div className="flex items-center justify-between">
        <div>
          <div className="font-semibold text-sm text-gray-900">{dayName}</div>
          <div className="text-xs text-gray-500">{dateStr}</div>
        </div>
        <span className="text-3xl">{getWeatherEmoji(day.weatherCode)}</span>
      </div>

      <div className="mt-2 text-xs text-gray-600">{day.weatherDescription}</div>

      <div className="mt-3 flex items-center gap-3">
        <div>
          <div className="text-lg font-bold text-gray-900">
            {formatTemp(day.tempMax, temperatureUnit)}
          </div>
          <div className="text-xs text-gray-400">
            {formatTemp(day.tempMin, temperatureUnit)}
          </div>
        </div>
        <div className="text-xs text-gray-500">
          <div>
            {formatWind(day.windSpeedMax, windUnit)}{' '}
            {windDirectionToCompass(day.windDirection)}
          </div>
          {day.precipitationProbability > 0 && (
            <div>{day.precipitationProbability}% rain</div>
          )}
        </div>
      </div>

      <TideInfo tideData={tideData} />

      {activities.map((activity) => {
        const result = evaluateSuitability(day, activity);
        return (
          <SuitabilityBadge
            key={activity}
            rating={result.rating}
            reasons={result.reasons}
            activityLabel={ACTIVITY_LABELS[activity]}
          />
        );
      })}
    </div>
  );
}
