import { Rating } from '../types';

interface Props {
  rating: Rating;
  reasons: string[];
  activityLabel: string;
}

const BADGE_STYLES: Record<Rating, string> = {
  Great: 'bg-green-100 text-green-800 border-green-300',
  OK: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  Poor: 'bg-red-100 text-red-800 border-red-300',
};

export function SuitabilityBadge({ rating, reasons, activityLabel }: Props) {
  return (
    <div className="mt-2">
      <div className="flex items-center gap-1.5">
        <span className="text-xs text-gray-500">{activityLabel}</span>
        <span
          className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${BADGE_STYLES[rating]}`}
        >
          {rating}
        </span>
      </div>
      <ul className="mt-1 space-y-0.5">
        {reasons.map((reason, i) => (
          <li key={i} className="text-xs text-gray-500">
            {reason}
          </li>
        ))}
      </ul>
    </div>
  );
}
