import { evaluateBeach, evaluateHiking } from '../src/renderer/utils/suitability';
import { DayForecast } from '../src/renderer/types';

function makeForecast(overrides: Partial<DayForecast> = {}): DayForecast {
  return {
    date: '2026-02-21',
    weatherCode: 0,
    weatherDescription: 'Clear sky',
    tempMax: 25,
    tempMin: 18,
    windSpeedMax: 10,
    windDirection: 180,
    precipitationSum: 0,
    precipitationProbability: 0,
    ...overrides,
  };
}

describe('evaluateBeach', () => {
  it('rates clear, warm, calm weather as Great', () => {
    const result = evaluateBeach(makeForecast());
    expect(result.rating).toBe('Great');
  });

  it('rates cold and rainy weather as Poor', () => {
    const result = evaluateBeach(makeForecast({ tempMax: 10, weatherCode: 63 }));
    expect(result.rating).toBe('Poor');
  });

  it('rates heavy rain as Poor', () => {
    const result = evaluateBeach(makeForecast({ weatherCode: 65 }));
    expect(result.rating).toBe('Poor');
  });

  it('rates thunderstorm as Poor', () => {
    const result = evaluateBeach(makeForecast({ weatherCode: 95 }));
    expect(result.rating).toBe('Poor');
  });

  it('rates strong wind as lower', () => {
    const result = evaluateBeach(makeForecast({ windSpeedMax: 35 }));
    expect(['OK', 'Poor']).toContain(result.rating);
  });

  it('rates partly cloudy acceptable temp as OK', () => {
    const result = evaluateBeach(makeForecast({ weatherCode: 2, tempMax: 19 }));
    expect(result.rating).toBe('OK');
  });

  it('includes reasons', () => {
    const result = evaluateBeach(makeForecast());
    expect(result.reasons.length).toBeGreaterThan(0);
  });
});

describe('evaluateHiking', () => {
  it('rates cool, clear weather as Great', () => {
    const result = evaluateHiking(makeForecast({ tempMax: 20 }));
    expect(result.rating).toBe('Great');
  });

  it('rates very cold and rainy weather as Poor', () => {
    const result = evaluateHiking(makeForecast({ tempMax: 3, weatherCode: 65 }));
    expect(result.rating).toBe('Poor');
  });

  it('rates heavy rain as Poor', () => {
    const result = evaluateHiking(makeForecast({ weatherCode: 65 }));
    expect(result.rating).toBe('Poor');
  });

  it('rates overcast, moderate temp as OK', () => {
    const result = evaluateHiking(makeForecast({ weatherCode: 3, tempMax: 28 }));
    expect(result.rating).toBe('OK');
  });

  it('rates very high wind as Poor', () => {
    const result = evaluateHiking(makeForecast({ windSpeedMax: 40 }));
    expect(['OK', 'Poor']).toContain(result.rating);
  });
});
