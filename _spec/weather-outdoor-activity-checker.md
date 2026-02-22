# Spec for weather-outdoor-activity-checker

branch: claude/feature/weather-outdoor-activity-checker
figma_component (if used): N/A

## Summary

A native macOS menubar or desktop app that shows the next 7 days of weather data — including temperature, wind speed, weather conditions, and tide times — to help the user quickly assess whether upcoming days are suitable for outdoor activities such as hiking, surfing, fishing, cycling, or beach trips.

## Functional Requirements

- Display a 7-day weather forecast with the following data per day:
  - Date and day of week
  - Weather condition (e.g. sunny, cloudy, rainy, stormy)
  - Temperature: daily high and low (user-selectable °C or °F)
  - Wind speed and direction
  - Tide times: high tide and low tide times for the day
- Show an "outdoor suitability" score or rating per day (e.g. Great / OK / Poor) based on a combination of weather conditions, temperature range, and wind speed
- Allow the user to configure:
  - Their location (used to fetch accurate weather and tide data)
  - Preferred units (metric vs imperial)
  - Optional: select which outdoor activity type they are planning (e.g. surfing, hiking, beach) to tailor the suitability rating thresholds
- Refresh weather and tide data automatically (e.g. on launch and every few hours)
- Display data in a clean, scannable layout — ideally a day-by-day card or table view
- Support macOS as the primary platform (native app or Electron/web-based wrapper are both acceptable)
- Optionally: live in the macOS menubar for quick access without opening a full window

## Figma Design Reference (only if referenced)

N/A

## Possible Edge Cases

- Location not set or geolocation permission denied — app should prompt the user to enter a location manually
- No internet connection — show the last cached forecast with a "last updated" timestamp
- Tide data unavailable for inland or non-coastal locations — gracefully hide the tide section and inform the user
- API rate limits exceeded — display a friendly error and retry after a cooldown period
- Incomplete or partial data for a specific day — show what is available and mark missing fields clearly
- Day with extreme weather conditions that make all outdoor activities unsuitable — clearly communicate this to the user

## Acceptance Criteria

- [ ] App launches on macOS and shows a 7-day forecast on first open
- [ ] Each day displays: date, weather condition icon/label, high/low temperature, wind speed, wind direction, and tide high/low times
- [ ] Each day shows a suitability indicator (Great / OK / Poor or similar)
- [ ] User can set or change their location in settings
- [ ] User can toggle between metric and imperial units
- [ ] Weather and tide data updates without requiring a manual restart
- [ ] Tide section is hidden (not broken) for non-coastal locations
- [ ] App remains usable offline, showing cached data with a clear "offline" indicator
- [ ] UI is clean and readable at a glance — no information overload

## Open Questions

- Which weather API will be used (e.g. Open-Meteo, OpenWeatherMap, WeatherKit)? can you find one that also provides tide data, or will we need to integrate a separate tide API?
- Which tide API will be used (e.g. WorldTides, NOAA, Stormglass)? can you find one that also provides tide data for inland locations, or should we just hide the tide section for those?
- Should the app be a native Swift/SwiftUI app, or an Electron/web wrapper? Electron/web
- Should it live in the menubar, as a standalone window, or both?
- What are the specific thresholds for "Great / OK / Poor" per activity type? You could start with general thresholds and then refine based on user feedback or activity-specific needs.
- Should activity type (surfing, hiking, fishing, etc.) be selectable, or should there be a single general score? Actitity type
- Does the user want push notifications (e.g. "Tomorrow looks great for surfing!")? Yeah

## Testing Guidelines

Create a test file(s) in the ./tests folder for the new feature, and create meaningful tests for the following cases, without going too heavy:

- Weather data fetching returns expected structure and populates all required fields
- Suitability score logic correctly maps weather conditions, wind speed, and temperature to Great / OK / Poor ratings
- Unit conversion (°C ↔ °F, km/h ↔ mph) produces accurate results
- Offline/cache fallback returns last known data and displays the correct "last updated" label
- Tide data is hidden gracefully when not available for the selected location
- Location change triggers a fresh data fetch with the new location
