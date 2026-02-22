import {
  celsiusToFahrenheit,
  fahrenheitToCelsius,
  kmhToMph,
  mphToKmh,
  formatTemp,
  formatWind,
  windDirectionToCompass,
} from '../src/renderer/utils/units';

describe('celsiusToFahrenheit', () => {
  it('converts 0°C to 32°F', () => {
    expect(celsiusToFahrenheit(0)).toBe(32);
  });

  it('converts 100°C to 212°F', () => {
    expect(celsiusToFahrenheit(100)).toBe(212);
  });

  it('converts negative temperatures', () => {
    expect(celsiusToFahrenheit(-40)).toBe(-40);
  });
});

describe('fahrenheitToCelsius', () => {
  it('converts 32°F to 0°C', () => {
    expect(fahrenheitToCelsius(32)).toBe(0);
  });

  it('converts 212°F to 100°C', () => {
    expect(fahrenheitToCelsius(212)).toBe(100);
  });
});

describe('kmhToMph', () => {
  it('converts 100 km/h to ~62 mph', () => {
    expect(kmhToMph(100)).toBe(62);
  });

  it('converts 0 to 0', () => {
    expect(kmhToMph(0)).toBe(0);
  });
});

describe('mphToKmh', () => {
  it('converts 62 mph to ~100 km/h', () => {
    expect(mphToKmh(62)).toBe(100);
  });
});

describe('formatTemp', () => {
  it('formats celsius', () => {
    expect(formatTemp(25, 'celsius')).toBe('25°C');
  });

  it('formats fahrenheit', () => {
    expect(formatTemp(25, 'fahrenheit')).toBe('77°F');
  });
});

describe('formatWind', () => {
  it('formats km/h', () => {
    expect(formatWind(20, 'kmh')).toBe('20 km/h');
  });

  it('formats mph', () => {
    expect(formatWind(20, 'mph')).toBe('12 mph');
  });
});

describe('windDirectionToCompass', () => {
  it('converts 0° to N', () => {
    expect(windDirectionToCompass(0)).toBe('N');
  });

  it('converts 90° to E', () => {
    expect(windDirectionToCompass(90)).toBe('E');
  });

  it('converts 180° to S', () => {
    expect(windDirectionToCompass(180)).toBe('S');
  });

  it('converts 270° to W', () => {
    expect(windDirectionToCompass(270)).toBe('W');
  });

  it('converts 45° to NE', () => {
    expect(windDirectionToCompass(45)).toBe('NE');
  });
});
