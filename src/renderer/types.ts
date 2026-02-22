export interface DayForecast {
  date: string;
  weatherCode: number;
  weatherDescription: string;
  tempMax: number;
  tempMin: number;
  windSpeedMax: number;
  windDirection: number;
  precipitationSum: number;
  precipitationProbability: number;
}

export interface TideExtreme {
  type: 'high' | 'low';
  time: string;
  height: number;
}

export interface TideData {
  date: string;
  extremes: TideExtreme[];
}

export type ActivityType = 'beach' | 'hiking';
export type Rating = 'Great' | 'OK' | 'Poor';
export type TemperatureUnit = 'celsius' | 'fahrenheit';
export type WindUnit = 'kmh' | 'mph';

export interface SuitabilityResult {
  rating: Rating;
  reasons: string[];
}

export interface Settings {
  latitude: number | null;
  longitude: number | null;
  locationName: string;
  temperatureUnit: TemperatureUnit;
  windUnit: WindUnit;
  activities: ActivityType[];
  stormglassApiKey: string;
}

export type AppStatus = 'loading' | 'ready' | 'offline' | 'error';

export interface AppState {
  forecast: DayForecast[];
  tideData: TideData[] | null;
  settings: Settings;
  status: AppStatus;
  lastUpdated: string | null;
  error: string | null;
}
