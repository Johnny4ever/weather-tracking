import { ActivityType, DayForecast, Rating, SuitabilityResult } from '../types';

function isRainy(weatherCode: number): boolean {
  // WMO codes: 61-67 rain, 71-77 snow, 80-82 rain showers, 85-86 snow showers, 95-99 thunderstorm
  return weatherCode >= 61;
}

function isLightRain(weatherCode: number): boolean {
  return weatherCode >= 51 && weatherCode <= 55; // drizzle
}

function isHeavyRain(weatherCode: number): boolean {
  return (
    (weatherCode >= 63 && weatherCode <= 67) || // moderate/heavy rain
    (weatherCode >= 75 && weatherCode <= 77) || // heavy snow
    (weatherCode >= 82 && weatherCode <= 86) || // heavy showers
    weatherCode >= 95 // thunderstorm
  );
}

function isClearOrSunny(weatherCode: number): boolean {
  return weatherCode <= 1; // 0 = clear, 1 = mainly clear
}

function isPartlyCloudy(weatherCode: number): boolean {
  return weatherCode === 2; // partly cloudy
}

function isOvercast(weatherCode: number): boolean {
  return weatherCode === 3; // overcast
}

function isFoggy(weatherCode: number): boolean {
  return weatherCode >= 45 && weatherCode <= 48;
}

export function evaluateBeach(day: DayForecast): SuitabilityResult {
  const reasons: string[] = [];
  let score = 0;

  // Temperature
  if (day.tempMax >= 22 && day.tempMax <= 32) {
    score += 3;
    reasons.push('Ideal beach temperature');
  } else if (day.tempMax >= 18 && day.tempMax <= 35) {
    score += 1;
    reasons.push('Acceptable temperature');
  } else {
    score -= 4;
    reasons.push(day.tempMax < 18 ? 'Too cold for beach' : 'Too hot');
  }

  // Wind
  if (day.windSpeedMax < 20) {
    score += 2;
    reasons.push('Light winds');
  } else if (day.windSpeedMax < 30) {
    score += 0;
    reasons.push('Moderate winds');
  } else {
    score -= 3;
    reasons.push('Strong winds');
  }

  // Weather conditions
  if (isClearOrSunny(day.weatherCode)) {
    score += 3;
    reasons.push('Clear skies');
  } else if (isPartlyCloudy(day.weatherCode)) {
    score += 1;
    reasons.push('Partly cloudy');
  } else if (isHeavyRain(day.weatherCode)) {
    score -= 5;
    reasons.push('Heavy rain or storms');
  } else if (isRainy(day.weatherCode) || isLightRain(day.weatherCode)) {
    score -= 2;
    reasons.push('Rain expected');
  } else if (isFoggy(day.weatherCode)) {
    score -= 1;
    reasons.push('Foggy conditions');
  } else {
    reasons.push('Overcast');
  }

  let rating: Rating;
  if (score >= 5) {
    rating = 'Great';
  } else if (score >= 1) {
    rating = 'OK';
  } else {
    rating = 'Poor';
  }

  return { rating, reasons };
}

export function evaluateHiking(day: DayForecast): SuitabilityResult {
  const reasons: string[] = [];
  let score = 0;

  // Temperature
  if (day.tempMax >= 12 && day.tempMax <= 25) {
    score += 3;
    reasons.push('Ideal hiking temperature');
  } else if (day.tempMax >= 8 && day.tempMax <= 30) {
    score += 1;
    reasons.push('Acceptable temperature');
  } else {
    score -= 4;
    reasons.push(day.tempMax < 8 ? 'Too cold for hiking' : 'Too hot for hiking');
  }

  // Wind
  if (day.windSpeedMax < 25) {
    score += 2;
    reasons.push('Calm winds');
  } else if (day.windSpeedMax < 35) {
    score += 0;
    reasons.push('Moderate winds');
  } else {
    score -= 3;
    reasons.push('Very strong winds');
  }

  // Weather conditions
  if (isClearOrSunny(day.weatherCode) || isPartlyCloudy(day.weatherCode)) {
    score += 3;
    reasons.push('Good visibility');
  } else if (isOvercast(day.weatherCode)) {
    score += 1;
    reasons.push('Overcast but dry');
  } else if (isHeavyRain(day.weatherCode)) {
    score -= 5;
    reasons.push('Heavy rain or storms');
  } else if (isRainy(day.weatherCode) || isLightRain(day.weatherCode)) {
    score -= 2;
    reasons.push('Rain expected');
  } else if (isFoggy(day.weatherCode)) {
    score -= 1;
    reasons.push('Foggy - reduced visibility');
  }

  let rating: Rating;
  if (score >= 5) {
    rating = 'Great';
  } else if (score >= 1) {
    rating = 'OK';
  } else {
    rating = 'Poor';
  }

  return { rating, reasons };
}

export function evaluateSuitability(
  day: DayForecast,
  activity: ActivityType
): SuitabilityResult {
  if (activity === 'beach') {
    return evaluateBeach(day);
  }
  return evaluateHiking(day);
}
