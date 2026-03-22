# 🌬 Atmos — Weather Dashboard

A responsive, production-grade React weather dashboard built with Open-Meteo API, ApexCharts, Tailwind CSS, and Lucide icons.

## Tech Stack

| Tool | Purpose |
|---|---|
| React 18 + Vite | Framework + build tool |
| React Router v6 | Client-side routing |
| **ApexCharts** + react-apexcharts | All data visualizations |
| **Tailwind CSS** | All styling |
| **Lucide React** | All icons |
| date-fns | Date math |
| Open-Meteo API | Weather + AQI + Historical (free, no key) |
| Nominatim (OSM) | Reverse geocoding for GPS coordinates |

## Features

### Page 1 — Current Weather & Hourly Forecast
- 📍 Auto GPS location detection on load (fallback: New Delhi)
- 🔍 City search via Open-Meteo geocoding
- 📅 Date picker with ← → navigation
- **Stat cards:**
  - Temperature: Current, Max, Min (°C / °F toggle)
  - Atmospheric: Precipitation, Humidity, UV Index
  - Sun Cycle: Sunrise & Sunset in IST
  - Wind: Max Wind Speed, Precipitation Probability Max
  - Air Quality: AQI (EU), PM10, PM2.5, CO, NO₂, SO₂
- **6 Hourly Charts (all synced — zoom one zooms all):**
  - Temperature (with °C/°F toggle)
  - Relative Humidity
  - Precipitation (bar chart)
  - Visibility
  - Wind Speed 10m
  - PM10 & PM2.5 combined

### Page 2 — Historical Date Range
- Date range picker with 2-year max enforcement
- **5 Historical Charts:**
  - Temperature Mean / Max / Min (area, 3-series)
  - Sun Cycle Sunrise & Sunset IST (area)
  - Total Precipitation per day (bar)
  - Max Wind Speed + Dominant Direction (mixed: line + bar, dual Y-axis)
  - PM10 & PM2.5 daily mean (area)

### Chart Features (all charts)
- ✅ Drag-to-zoom (built-in ApexCharts toolbar)
- ✅ Pan after zoom
- ✅ Zoom in / out / reset buttons
- ✅ Download PNG, SVG, CSV
- ✅ Synced zoom groups (hourly charts sync, historical charts sync)
- ✅ Mobile responsive

## Performance
- All API calls in `Promise.all` (parallel)
- Typical load time < 400ms on broadband
- Load time logged to browser console

## Setup

```bash
npm install
npm run dev
```

Open http://localhost:5173 — allow GPS when prompted.

## Deploy (Vercel)

```bash
npm run build
# Push to GitHub → import in vercel.com → auto-detected as Vite
```

No environment variables needed.

## API Notes
- `https://api.open-meteo.com/v1/forecast` — current & hourly weather
- `https://archive-api.open-meteo.com/v1/archive` — historical weather
- `https://air-quality-api.open-meteo.com/v1/air-quality` — AQI, PM10, PM2.5, CO, NO₂, SO₂
- `https://geocoding-api.open-meteo.com/v1/search` — city search
- `https://nominatim.openstreetmap.org/reverse` — GPS reverse geocode
- CO₂ is not available on Open-Meteo's free API tier
