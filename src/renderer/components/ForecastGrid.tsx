import { useStore } from '../store';
import { ForecastCard } from './ForecastCard';

export function ForecastGrid() {
  const forecast = useStore((s) => s.forecast);
  const tideData = useStore((s) => s.tideData);
  const status = useStore((s) => s.status);

  if (status === 'loading' && forecast.length === 0) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-gray-400 text-sm">Loading forecast...</div>
      </div>
    );
  }

  if (status === 'error' && forecast.length === 0) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-red-500 text-sm">
          Failed to load forecast. Check your connection and try again.
        </div>
      </div>
    );
  }

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="flex gap-3 overflow-x-auto pb-4 px-1">
      {forecast.map((day) => {
        const tide = tideData?.find((t) => t.date === day.date);
        return (
          <ForecastCard
            key={day.date}
            day={day}
            tideData={tide}
            isToday={day.date === today}
          />
        );
      })}
    </div>
  );
}
