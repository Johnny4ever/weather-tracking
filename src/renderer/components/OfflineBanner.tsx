import { useStore } from '../store';

export function OfflineBanner() {
  const status = useStore((s) => s.status);
  const lastUpdated = useStore((s) => s.lastUpdated);

  if (status !== 'offline') return null;

  const timeStr = lastUpdated
    ? new Date(lastUpdated).toLocaleString()
    : 'unknown';

  return (
    <div className="bg-yellow-50 border border-yellow-200 rounded-lg px-4 py-2 mb-4">
      <span className="text-yellow-800 text-sm">
        Showing cached data from {timeStr}
      </span>
    </div>
  );
}
