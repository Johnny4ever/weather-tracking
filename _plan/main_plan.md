# Plan: 7-Day Weather Outdoor Activity Checker for macOS

## Context

A macOS desktop app to check the next 7 days of weather (temp, wind, conditions, tide times) and determine if conditions are suitable for outdoor activities — specifically **Beach/General** and **Hiking/Walking**. The app uses the device's current location, lives in both the **menubar** (quick glance) and a **standalone window** (full details), and sends **push notifications** when good days are coming up.

---

## Tech Stack

| Layer | Choice | Reason |
|---|---|---|
| Framework | **Electron Forge** + **React 18** + **TypeScript** | Official Electron tooling, mature ecosystem |
| Styling | **Tailwind CSS v4** | Fast UI iteration for card layouts |
| State | **Zustand** | Lightweight, no boilerplate |
| Weather API | **Open-Meteo** | Free, no API key, 10K req/day, 7-day forecast |
| Tide API | **Stormglass** (free tier) | Global tide data; hide tide section if inland detected |
| Caching | **localStorage** | Sufficient for forecast JSON (~100KB) |
| Menubar | **Electron Tray API** (native) | `menubar` npm package incompatible with Electron 40; built manually |
| Notifications | **Electron Notification API** | Native macOS notifications, no extra deps |
| HTTP | **fetch** (built-in) | No extra dependency needed |
| Location | **IP geolocation** (ipapi.co) + browser fallback | Reliable without macOS permission prompts |

### API Notes
- **Open-Meteo**: `/v1/forecast` — returns daily data for 7 days. Params: `latitude`, `longitude`, `daily` (temp max/min, wind speed/direction, weather code, precipitation), `timezone=auto`. No API key.
- **Stormglass**: `/v2/tide/extremes/point` — returns high/low tide times. Free tier = 10 req/day. Requires API key (free signup). Cached aggressively (24h TTL) with quota-exceeded cooldown (1h).
- If user is inland (no tide station nearby / 422 response), tide section is hidden gracefully.

---

## Project Structure

```
weather-tracking/
├── src/
│   ├── index.ts                  # Main process entry, window + tray setup
│   ├── index.html                # HTML template with CSP
│   ├── index.css                 # Tailwind CSS entry
│   ├── renderer.ts               # React entry point
│   ├── preload.ts                # Secure IPC bridge
│   ├── main/
│   │   ├── tray.ts               # Menubar tray icon + context menu
│   │   └── notifications.ts      # Notification IPC handler
│   ├── renderer/
│   │   ├── App.tsx               # Root component
│   │   ├── store.ts              # Zustand store (forecast, settings, status)
│   │   ├── types.ts              # Shared TypeScript interfaces
│   │   ├── components/
│   │   │   ├── ForecastCard.tsx   # Single day card (weather + suitability)
│   │   │   ├── ForecastGrid.tsx   # 7-day horizontal scrollable grid
│   │   │   ├── TideInfo.tsx       # Tide times sub-component
│   │   │   ├── SuitabilityBadge.tsx  # Great/OK/Poor badge
│   │   │   ├── Settings.tsx       # Location, units, activity preferences
│   │   │   └── OfflineBanner.tsx  # Shown when using cached data
│   │   ├── services/
│   │   │   ├── weatherApi.ts      # Open-Meteo fetch + WMO code mapping
│   │   │   ├── tideApi.ts         # Stormglass fetch + transform
│   │   │   └── cache.ts          # localStorage read/write with TTL
│   │   └── utils/
│   │       ├── suitability.ts     # Scoring logic per activity type
│   │       └── units.ts          # Unit conversion helpers
│   └── assets/
│       └── icons/                # App icon + tray icon
├── tests/
│   ├── suitability.test.ts
│   ├── units.test.ts
│   ├── weatherApi.test.ts
│   └── cache.test.ts
├── forge.config.ts
├── package.json
├── tsconfig.json
├── postcss.config.js
├── webpack.main.config.ts
├── webpack.renderer.config.ts
├── webpack.rules.ts
└── webpack.plugins.ts
```

---

## Implementation Steps

### Step 1: Scaffold Electron Forge project
- Created via `npx create-electron-app --template=webpack-typescript`
- Added React 19, Tailwind CSS v4, Zustand dependencies
- Configured Webpack for React (JSX) + PostCSS (Tailwind)
- Added `@tailwindcss/postcss` plugin and `postcss-loader` to webpack renderer config
- Set `jsx: "react-jsx"` in tsconfig

### Step 2: Build weather data layer
- `weatherApi.ts` — fetches 7-day forecast from Open-Meteo `/v1/forecast`
- `types.ts` — defines `DayForecast`, `TideData`, `Settings`, `AppState` interfaces
- `cache.ts` — localStorage wrapper with `lastUpdated` timestamp and configurable TTL
- `units.ts` — C/F, km/mph conversions, wind direction to compass helpers
- Location detected via IP geolocation (ipapi.co) with browser geolocation fallback

### Step 3: Build tide data layer
- `tideApi.ts` — fetches tide extremes from Stormglass `/v2/tide/extremes/point`
- Caches tide data for 24 hours (predictions don't change frequently)
- Handles missing `timestamp` fields in API response gracefully
- Handles 422 (inland / no tide station) by returning empty array
- Handles 402 (quota exceeded) with 1-hour cooldown cache to prevent wasted requests
- API key stored in settings and persisted via localStorage

### Step 4: Build suitability scoring engine
- `suitability.ts` with two activity profiles using weighted scoring:

  **Beach / General:**
  - Great (score >= 5): Sunny/clear, temp 22-32C, wind < 20 km/h, no rain
  - OK (score 1-4): Partly cloudy, temp 18-35C, wind < 30 km/h, light rain
  - Poor (score <= 0): Rain/storm (-5), temp < 18C or > 38C (-4), wind > 30 km/h (-3)

  **Hiking / Walking:**
  - Great (score >= 5): Clear/cloudy, temp 12-25C, wind < 25 km/h, no rain
  - OK (score 1-4): Overcast, temp 8-30C, wind < 35 km/h, light rain
  - Poor (score <= 0): Heavy rain/storm (-5), temp < 8C or > 35C (-4), wind > 35 km/h (-3)

- Returns: `{ rating: 'Great' | 'OK' | 'Poor', reasons: string[] }`

### Step 5: Build the UI — standalone window
- `ForecastGrid.tsx` — horizontal scrollable grid of 7 `ForecastCard` components
- `ForecastCard.tsx` — date, weather emoji, description, high/low temp, wind speed+direction, precipitation %, tide times (if available), suitability badges per selected activity
- `SuitabilityBadge.tsx` — color-coded badge (green/yellow/red) with reason list
- `TideInfo.tsx` — high/low tide times with arrows, hidden if no data
- `Settings.tsx` — location display with "Use current location" button, unit toggles (C/F, km/mph), activity type selector, Stormglass API key input with save status
- `OfflineBanner.tsx` — yellow banner with cached data timestamp
- `App.tsx` — layout with header (location, refresh, settings gear), auto-refresh every 3 hours

### Step 6: Build menubar tray
- `tray.ts` — native Electron `Tray` API (replaced `menubar` npm package due to Electron 40 incompatibility)
- Programmatically generated 16x16 colored circle icon
- Context menu: Show Weather Tracker, Refresh Forecast, Quit
- Click tray icon to show/focus main window
- `updateTrayIcon()` function to change color based on suitability (green/yellow/red)

### Step 7: Add push notifications
- `notifications.ts` — IPC handler for renderer-triggered notifications
- Uses Electron's native `Notification` API
- Keeps references to prevent garbage collection
- Auto-cleanup after 30 seconds

### Step 8: Zustand store + data flow
- `store.ts` — global state:
  - `forecast: DayForecast[]`
  - `tideData: TideData[] | null`
  - `settings: Settings` (loaded from cache on init)
  - `status: 'loading' | 'ready' | 'offline' | 'error'`
  - `lastUpdated: string | null`
- Actions: `fetchForecast()`, `fetchTides()`, `updateSettings()`, `loadFromCache()`, `detectLocation()`
- On mount: load cache first (instant UI), detect location, then fetch fresh data
- Re-fetches when location or API key changes

### Step 9: Write tests (44 tests, all passing)
- `suitability.test.ts` — scoring thresholds for both activity types (12 tests)
- `units.test.ts` — C/F, km/mph conversions, formatting, compass directions (17 tests)
- `weatherApi.test.ts` — WMO code to emoji mapping (8 tests)
- `cache.test.ts` — write/read/expiry/corruption/clear logic with jsdom (7 tests)

### Step 10: Configuration and packaging
- Content Security Policy configured in both HTML meta tag and Forge `devContentSecurityPolicy`
- CSP allows: `unsafe-eval` (webpack dev), API domains, websocket for HMR
- Geolocation permission auto-granted via `setPermissionRequestHandler`
- macOS `titleBarStyle: 'hiddenInset'` for native look
- Window hides on close (macOS convention), re-shows on dock/tray click
- `forge.config.ts` configured for macOS ZIP maker

---

## How to Run

```bash
# Install dependencies
npm install

# Start development
npm start

# Run tests
npm test

# Build for distribution
npm run make
```

---

## Known Limitations

1. **Stormglass free tier**: 10 requests/day. Tide data is aggressively cached (24h) and quota errors trigger a 1-hour cooldown to prevent wasting requests.
2. **Geolocation**: Browser geolocation often fails in Electron (requires macOS Location Services). Falls back to IP-based geolocation via ipapi.co.
3. **Webpack file watcher warnings**: `EMFILE: too many open files` on macOS. Non-blocking — fix with `ulimit -n 10240` in shell profile.
