
const FORECAST_URL   = 'https://api.open-meteo.com/v1/forecast'
const ARCHIVE_URL    = 'https://archive-api.open-meteo.com/v1/archive'
const AQI_URL        = 'https://air-quality-api.open-meteo.com/v1/air-quality'
const GEOCODE_URL    = 'https://geocoding-api.open-meteo.com/v1/search'
const NOMINATIM_URL  = 'https://nominatim.openstreetmap.org/reverse'

export async function geocodeCity(name) {
  const r = await fetch(`${GEOCODE_URL}?name=${encodeURIComponent(name)}&count=1&language=en&format=json`)
  const d = await r.json()
  if (!d.results?.length) throw new Error('City not found')
  const { latitude, longitude, name: city, country } = d.results[0]
  return { latitude, longitude, name: `${city}, ${country}` }
}

export async function reverseGeocode(lat, lon) {
  try {
    const r = await fetch(`${NOMINATIM_URL}?lat=${lat}&lon=${lon}&format=json`)
    const d = await r.json()
    return (
      d.address?.city ||
      d.address?.town ||
      d.address?.village ||
      d.address?.county ||
      'Your Location'
    )
  } catch {
    return 'Your Location'
  }
}
export async function fetchWeather(lat, lon, date) {
  const p = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'wind_speed_10m',
      'uv_index',
      'precipitation',
    ].join(','),
    hourly: [
      'temperature_2m',
      'relative_humidity_2m',
      'precipitation',
      'visibility',
      'wind_speed_10m',
      'precipitation_probability',
      'uv_index',
    ].join(','),
    daily: [
      'temperature_2m_max',
      'temperature_2m_min',
      'sunrise',
      'sunset',
      'wind_speed_10m_max',
      'precipitation_sum',
      'uv_index_max',
      'precipitation_probability_max',
    ].join(','),
    timezone: 'auto',
    start_date: date,
    end_date: date,
  })
  const r = await fetch(`${FORECAST_URL}?${p}`)
  if (!r.ok) throw new Error('Weather API failed')
  return r.json()
}

export async function fetchAQI(lat, lon, date) {
  const p = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    hourly: [
      'pm10',
      'pm2_5',
      'carbon_monoxide',
      'nitrogen_dioxide',
      'sulphur_dioxide',
      'european_aqi',
    ].join(','),
    timezone: 'auto',
    start_date: date,
    end_date: date,
  })
  const r = await fetch(`${AQI_URL}?${p}`)
  if (!r.ok) throw new Error('AQI API failed')
  return r.json()
}
export async function fetchHistorical(lat, lon, start, end) {
  const wp = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    start_date: start,
    end_date: end,
    daily: [
      'temperature_2m_mean',
      'temperature_2m_max',
      'temperature_2m_min',
      'sunrise',
      'sunset',
      'precipitation_sum',
      'wind_speed_10m_max',
      'wind_direction_10m_dominant',
    ].join(','),
    timezone: 'auto',
  })
  const ap = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    start_date: start,
    end_date: end,
    hourly: 'pm10,pm2_5',
    timezone: 'auto',
  })
  const [wr, ar] = await Promise.all([
    fetch(`${ARCHIVE_URL}?${wp}`),
    fetch(`${AQI_URL}?${ap}`),
  ])
  if (!wr.ok) throw new Error('Historical weather API failed')
  const [weather, aqi] = await Promise.all([wr.json(), ar.json()])
  return { weather, aqi }
}

export function sliceDay(hourly, times, date) {
  const out = { time: [] }
  Object.keys(hourly).forEach(k => (out[k] = []))
  times.forEach((t, i) => {
    if (t.startsWith(date)) {
      out.time.push(t.slice(11, 16))
      Object.keys(hourly).forEach(k => out[k].push(hourly[k][i]))
    }
  })
  return out
}

export function toIST(utcStr) {
  if (!utcStr) return '--'
  return new Date(utcStr).toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
}

export const toF = (c) => c == null ? null : Math.round((c * 9 / 5 + 32) * 10) / 10

export const r1 = (v) => v == null ? null : Math.round(v * 10) / 10

export function aqiBand(v) {
  if (v == null) return { label: 'N/A', color: '#475569', bg: 'rgba(71,85,105,0.15)' }
  if (v <= 50)  return { label: 'Good',           color: '#34d399', bg: 'rgba(52,211,153,0.12)' }
  if (v <= 100) return { label: 'Moderate',        color: '#fbbf24', bg: 'rgba(251,191,36,0.12)' }
  if (v <= 150) return { label: 'Sensitive',        color: '#fb923c', bg: 'rgba(251,146,60,0.12)' }
  if (v <= 200) return { label: 'Unhealthy',        color: '#f87171', bg: 'rgba(248,113,113,0.12)' }
  if (v <= 300) return { label: 'Very Unhealthy',   color: '#c084fc', bg: 'rgba(192,132,252,0.12)' }
  return          { label: 'Hazardous',             color: '#fb7185', bg: 'rgba(251,113,133,0.12)' }
}

export function aggregateAQIDaily(aqiHourly) {
  if (!aqiHourly) return {}
  const map = {}
  const keys = ['pm10', 'pm2_5', 'carbon_monoxide', 'nitrogen_dioxide', 'sulphur_dioxide', 'european_aqi']
  aqiHourly.time.forEach((t, i) => {
    const d = t.slice(0, 10)
    if (!map[d]) { map[d] = {}; keys.forEach(k => (map[d][k] = [])) }
    keys.forEach(k => {
      if (aqiHourly[k]?.[i] != null) map[d][k].push(aqiHourly[k][i])
    })
  })
  const result = {}
  Object.entries(map).forEach(([d, vals]) => {
    result[d] = {}
    keys.forEach(k => {
      const arr = vals[k]
      result[d][k] = arr.length ? Math.round(arr.reduce((s, v) => s + v, 0) / arr.length) : null
    })
  })
  return result
}
