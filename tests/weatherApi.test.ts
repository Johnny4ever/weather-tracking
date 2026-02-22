import { getWeatherEmoji } from '../src/renderer/services/weatherApi';

describe('getWeatherEmoji', () => {
  it('returns sun for clear sky', () => {
    expect(getWeatherEmoji(0)).toBe('☀️');
  });

  it('returns sun for mainly clear', () => {
    expect(getWeatherEmoji(1)).toBe('☀️');
  });

  it('returns partly cloudy emoji', () => {
    expect(getWeatherEmoji(2)).toBe('⛅');
  });

  it('returns cloud for overcast', () => {
    expect(getWeatherEmoji(3)).toBe('☁️');
  });

  it('returns fog emoji', () => {
    expect(getWeatherEmoji(45)).toBe('🌫️');
  });

  it('returns rain emoji for rain', () => {
    expect(getWeatherEmoji(63)).toBe('🌧️');
  });

  it('returns snow emoji for snowfall', () => {
    expect(getWeatherEmoji(73)).toBe('❄️');
  });

  it('returns thunderstorm emoji', () => {
    expect(getWeatherEmoji(95)).toBe('⛈️');
  });
});
