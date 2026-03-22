import React, { useState, useCallback } from 'react'
import { format, subYears, differenceInDays } from 'date-fns'
import { fetchHistorical, r1 } from '../utils/api'
import SectionHeading from '../components/SectionHeading'
import { DatetimeChart, MixedChart, MultiLineChart } from '../components/WeatherChart'
import { BarChart2, Loader2, AlertTriangle, Search, Calendar } from 'lucide-react'

const TODAY     = format(new Date(), 'yyyy-MM-dd')
const TWO_YEARS = format(subYears(new Date(), 2), 'yyyy-MM-dd')

export default function Historical({ location }) {
  const [start, setStart] = useState(format(subYears(new Date(), 1), 'yyyy-MM-dd'))
  const [end, setEnd]     = useState(TODAY)
  const [data, setData]   = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState(null)

  const rangeErr = (() => {
    const diff = differenceInDays(new Date(end), new Date(start))
    if (diff < 1)   return 'End date must be after start date'
    if (diff > 730) return 'Maximum 2-year range (730 days)'
    return null
  })()

  const load = useCallback(async () => {
    if (rangeErr) return
    setLoading(true)
    setError(null)
    try {
      const result = await fetchHistorical(location.lat, location.lon, start, end)
      setData(result)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [location, start, end, rangeErr])

  const daily    = data?.weather?.daily
  const aqiH     = data?.aqi?.hourly
  const ts = (arr) =>
    daily?.time?.map((d, i) => [new Date(d).getTime(), arr?.[i] != null ? r1(arr[i]) : null]) ?? []

  const istHour = (utcStr) => {
    if (!utcStr) return null
    const ms = new Date(utcStr).getTime() + 5.5 * 3600 * 1000
    const d = new Date(ms)
    return Math.round((d.getUTCHours() + d.getUTCMinutes() / 60) * 100) / 100
  }

  const aqiDailyMap = (() => {
    if (!aqiH) return {}
    const m = {}
    aqiH.time.forEach((t, i) => {
      const d = t.slice(0, 10)
      if (!m[d]) m[d] = { pm10: [], pm2_5: [] }
      if (aqiH.pm10?.[i]  != null) m[d].pm10.push(aqiH.pm10[i])
      if (aqiH.pm2_5?.[i] != null) m[d].pm2_5.push(aqiH.pm2_5[i])
    })
    return m
  })()

  const aqiTS = (key) =>
    daily?.time?.map(d => {
      const arr = aqiDailyMap[d]?.[key] ?? []
      const val = arr.length ? Math.round(arr.reduce((s, v) => s + v, 0) / arr.length * 10) / 10 : null
      return [new Date(d).getTime(), val]
    }) ?? []

  const totalDays = daily?.time?.length ?? 0

  return (
    <div className="space-y-8 pb-10">

      <div className="animate-fade-up">
        <h1 className=" text-2xl sm:text-3xl font-bold text-black">
          Historical Analysis
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">{location.name} · Max 2-year range</p>
      </div>

      <div className="card p-5 animate-fade-up stagger-1">
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-slate-100 font-medium uppercase tracking-wider">Start Date</label>
            <input type="date" value={start} min={TWO_YEARS} max={end}
              onChange={e => setStart(e.target.value)}
              className="text-sm px-3 py-2 rounded-xl outline-none font-mono"
              style={{ background: '#080e1c', border: '1px solid #1c2e45', color: 'white', colorScheme: 'dark' }} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-slate-100 font-medium uppercase tracking-wider">End Date</label>
            <input type="date" value={end} min={start} max={TODAY}
              onChange={e => setEnd(e.target.value)}
              className="text-sm px-3 py-2 rounded-xl outline-none font-mono"
              style={{ background: '#080e1c', border: '1px solid #1c2e45', color: 'white', colorScheme: 'dark' }} />
          </div>
          <button onClick={load} disabled={!!rangeErr || loading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all disabled:opacity-40"
            style={{ background: 'green', color: 'white' }}>
            {loading ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
            Fetch Data
          </button>
          {rangeErr && (
            <p className="flex items-center gap-1.5 text-xs text-red-400">
              <AlertTriangle size={12} /> {rangeErr}
            </p>
          )}
        </div>

        {!rangeErr && (
          <p className="text-xs text-slate-100 mt-3">
            {differenceInDays(new Date(end), new Date(start))} days selected
          </p>
        )}
      </div>

      {loading && (
        <div className="flex items-center justify-center gap-3 py-20 text-slate-500">
          <Loader2 size={20} className="animate-spin text-sky-400" />
          <span className="text-sm">Loading {differenceInDays(new Date(end), new Date(start))} days of data…</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-3 rounded-xl p-4 text-sm"
          style={{ background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)', color: '#f87171' }}>
          <AlertTriangle size={16} /> {error}
        </div>
      )}

      {!loading && data && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <SectionHeading icon={BarChart2} title="Historical Charts" accent="#38bdf8" />
            <span className="chip">{totalDays} days</span>
          </div>

          <DatetimeChart
            title="Temperature — Mean / Max / Min (°C)"
            series={[
              { name: 'Mean °C', data: ts(daily?.temperature_2m_mean) },
              { name: 'Max °C',  data: ts(daily?.temperature_2m_max)  },
              { name: 'Min °C',  data: ts(daily?.temperature_2m_min)  },
            ]}
            yUnit="°C" colors={['#38bdf8', '#f87171', '#34d399']}
            group="hist" type="area" height={250}
          />

          <DatetimeChart
            title="Sun Cycle — Sunrise & Sunset (IST Hour, 0–24)"
            series={[
              { name: 'Sunrise IST (h)', data: daily?.time?.map((d, i) => [new Date(d).getTime(), istHour(daily?.sunrise?.[i])]) ?? [] },
              { name: 'Sunset IST (h)',  data: daily?.time?.map((d, i) => [new Date(d).getTime(), istHour(daily?.sunset?.[i])])  ?? [] },
            ]}
            yUnit="h" colors={['#fbbf24', '#fb923c']}
            group="hist" type="area" height={230}
          />

          <DatetimeChart
            title="Total Precipitation (mm/day)"
            series={[{ name: 'Precipitation mm', data: ts(daily?.precipitation_sum) }]}
            yUnit=" mm" colors={['#60a5fa']}
            group="hist" type="bar" height={220}
          />

          <MixedChart
            title="Wind — Max Speed (km/h) & Dominant Direction (°)"
            series={[
              { name: 'Max Speed km/h', type: 'line', data: daily?.time?.map((_, i) => r1(daily?.wind_speed_10m_max?.[i])) ?? [] },
              { name: 'Direction °',    type: 'bar',  data: daily?.time?.map((_, i) => r1(daily?.wind_direction_10m_dominant?.[i])) ?? [] },
            ]}
            categories={daily?.time ?? []}
            yUnits={[' km/h', '°']}
            colors={['#f472b6', '#475569']}
            group="hist" height={230}
          />

          <DatetimeChart
            title="Air Quality — PM10 & PM2.5 Daily Mean (µg/m³)"
            series={[
              { name: 'PM10 µg/m³',  data: aqiTS('pm10')  },
              { name: 'PM2.5 µg/m³', data: aqiTS('pm2_5') },
            ]}
            yUnit=" µg" colors={['#fb923c', '#f87171']}
            group="hist" type="area" height={230}
          />
        </div>
      )}

      {!loading && !data && !error && (
        <div className="flex flex-col items-center justify-center py-20 gap-4 animate-fade-up"
          style={{ border: '1px dashed #1c2e45', borderRadius: 16, color: '#334155' }}>
          <Calendar size={32} />
          <div className="text-center">
            <p className="text-sm font-medium text-slate-500">Select a date range</p>
            <p className="text-xs text-slate-600 mt-1">Then click Fetch Data to load historical trends</p>
          </div>
        </div>
      )}
    </div>
  )
}
