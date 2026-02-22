import { TideData, TideExtreme } from '../types';

interface StormglassExtreme {
  type: string;
  timestamp: string;
  height: number;
}

interface StormglassResponse {
  data: StormglassExtreme[];
}

export async function fetchTideData(
  latitude: number,
  longitude: number,
  apiKey: string
): Promise<TideData[]> {
  if (!apiKey) {
    return [];
  }

  const now = new Date();
  const end = new Date(now);
  end.setDate(end.getDate() + 7);

  const params = new URLSearchParams({
    lat: latitude.toString(),
    lng: longitude.toString(),
    start: now.toISOString(),
    end: end.toISOString(),
  });

  const response = await fetch(
    `https://api.stormglass.io/v2/tide/extremes/point?${params}`,
    {
      headers: {
        Authorization: apiKey,
      },
    }
  );

  if (!response.ok) {
    const body = await response.text();
    console.error('Stormglass API error:', response.status, body);
    if (response.status === 422) {
      // No tide station nearby (inland location)
      return [];
    }
    if (response.status === 402) {
      throw new Error('Stormglass daily quota exceeded (10 req/day on free tier)');
    }
    throw new Error(`Tide API error: ${response.status}`);
  }

  const data = await response.json();
  console.log('Stormglass response keys:', Object.keys(data));

  // Handle different response formats
  const extremes = data.data ?? data.extremes ?? [];
  if (!Array.isArray(extremes)) {
    console.warn('Unexpected Stormglass response format:', data);
    return [];
  }
  return groupByDate(extremes);
}

function groupByDate(extremes: StormglassExtreme[]): TideData[] {
  const grouped = new Map<string, TideExtreme[]>();

  for (const extreme of extremes) {
    // Skip entries with missing data
    if (!extreme.timestamp || !extreme.type) continue;

    const date = extreme.timestamp.split('T')[0];
    if (!grouped.has(date)) {
      grouped.set(date, []);
    }
    grouped.get(date)!.push({
      type: extreme.type === 'high' ? 'high' : 'low',
      time: extreme.timestamp,
      height: Math.round((extreme.height ?? 0) * 100) / 100,
    });
  }

  return Array.from(grouped.entries()).map(([date, exts]) => ({
    date,
    extremes: exts,
  }));
}
