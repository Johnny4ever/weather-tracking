import { TideData } from '../types';

interface Props {
  tideData: TideData | undefined;
}

export function TideInfo({ tideData }: Props) {
  if (!tideData || tideData.extremes.length === 0) {
    return null;
  }

  return (
    <div className="mt-2 pt-2 border-t border-gray-100">
      <span className="text-xs font-medium text-gray-500">Tides</span>
      <div className="mt-1 space-y-0.5">
        {tideData.extremes.map((ext, i) => {
          const time = new Date(ext.time).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          });
          return (
            <div key={i} className="flex items-center gap-1 text-xs text-gray-600">
              <span>{ext.type === 'high' ? '↑' : '↓'}</span>
              <span>{time}</span>
              <span className="text-gray-400">({ext.height}m)</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
