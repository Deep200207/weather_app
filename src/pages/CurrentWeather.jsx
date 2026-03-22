import React, { useState, useEffect, useCallback } from 'react'
import { format, parseISO } from 'date-fns'
import {
  fetchWeather, fetchAQI, sliceDay,
  toIST, toF, r1, aggregateAQIDaily,
} from '../utils/api'
import StatCard from '../components/StatCard'
import SectionHeading from '../components/SectionHeading'
import AQIBadge from '../components/AQIBadge'
import { AreaChart, BarChart } from '../components/WeatherChart'
import {
  Thermometer, Droplets, Wind, Sun, Eye,
  Sunrise, Sunset, Gauge, Activity,
  ChevronLeft, ChevronRight, Loader2, AlertTriangle,
  ToggleLeft, ToggleRight,
} from 'lucide-react'

const TODAY = format(new Date(), 'yyyy-MM-dd')

export default function CurrentWeather({ location }) {
  const [date, setDate]         = useState(TODAY)
  const [weather, setWeather]   = useState(null)
  const [aqi, setAqi]           = useState(null)
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(null)
  const [useFahr, setUseFahr]   = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    const t0 = performance.now()
    try {
      const [w, a] = await Promise.all([
        fetchWeather(location.lat, location.lon, date),
        fetchAQI(location.lat, location.lon, date),
      ])
      setWeather(w)
      setAqi(a)
      console.log(`[Atmos] loaded in ${(performance.now() - t0).toFixed(0)}ms`)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [location, date])

  useEffect(() => { load() }, [load])

  const nudge = (n) => {
    const d = new Date(date)
    d.setDate(d.getDate() + n)
    const s = format(d, 'yyyy-MM-dd')
    if (s <= TODAY) setDate(s)
  }

  const temp = (c) => {
    if (c == null) return null
    return useFahr ? r1(toF(c)) : r1(c)
  }
  const tU = useFahr ? '°F' : '°C'

  const daily   = weather?.daily
  const current = weather?.current
  const hourly  = weather ? sliceDay(weather.hourly, weather.hourly.time, date) : null
  const aqiDay  = aqi ? aggregateAQIDaily(aqi.hourly)[date] : null
  const aqiH    = aqi ? sliceDay(aqi.hourly, aqi.hourly.time, date) : null

  const times = hourly?.time ?? []

  const s = (key, src = hourly, transform) =>
    times.map((_, i) => {
      const v = src?.[key]?.[i] ?? null
      return transform ? transform(v) : r1(v)
    })

  return (
    <div className="space-y-8 pb-10">

      
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="animate-fade-up">
          <h1 className=" md:text-2xl sm:text-3xl font-bold text-slate-800 ">
            {location.name}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {format(parseISO(date), 'EEEE, d MMMM yyyy')}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap animate-fade-up stagger-1">
          <button onClick={() => nudge(-1)}
            className="p-2 rounded-xl text-slate-200 hover:text-white transition-colors"
            style={{ background: '#0d1628', border: '1px solid #1c2e45' }}>
            <ChevronLeft size={20} />
          </button>
          <input
            type="date" value={date} max={TODAY}
            onChange={e => setDate(e.target.value)}
            className="text-sm px-3 py-2 rounded-xl outline-none font-mono text-slate-50"
            style={{ background: '#0d1628', border: '1px solid #1c2e45', colorScheme: 'dark' }}
          />
          <button onClick={() => nudge(1)} disabled={date >= TODAY}
            className="p-2 rounded-xl text-slate-200 hover:text-white transition-colors disabled:opacity-30"
            style={{ background: '#0d1628', border: '1px solid #1c2e45' }}>
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {loading && (
        <div className="flex items-center justify-center gap-3 py-20 text-slate-500">
          <Loader2 size={25} className="animate-spin text-sky-500" />
          <span className="text-sm">Fetching weather data…</span>
        </div>
      )}
      {error && (
        <div className="flex items-center gap-3 rounded-xl p-4 text-sm"
          style={{ background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)', color: '#f87171' }}>
          <AlertTriangle size={16} /> {error}
        </div>
      )}

      {!loading && !error && weather && (
        <>
          <section className=' border-slate-300 bg-slate-200 p-5 border-2'>
            <SectionHeading 
              icon={Thermometer} title="Temperature" accent="#38bdf8"
              action={
                <button onClick={() => setUseFahr(f => !f)}
                  className="flex items-center gap-1.5 text-xs  font-bold px-3 py-1.5 rounded-lg transition-all"
                  style={{ background: '#0d1628', border: '1px solid #1c2e45', color: useFahr ? 'blue' : 'white' }}>
                  {useFahr ? <ToggleRight size={14} /> : <ToggleLeft size={14} />}
                  {useFahr ? '°F' : '°C'}
                </button>
              }
            />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatCard icon={Thermometer} label="Current"  value={temp(current?.temperature_2m)}        unit={tU} accent="white" delay={0} />
              <StatCard icon={Thermometer} label="Maximum"  value={temp(daily?.temperature_2m_max?.[0])} unit={tU} accent="#f87171" delay={60} />
              <StatCard icon={Thermometer} label="Minimum"  value={temp(daily?.temperature_2m_min?.[0])} unit={tU} accent="#60a5fa" delay={120} />
              <StatCard icon={Droplets}    label="Humidity" value={r1(current?.relative_humidity_2m)}    unit="%" accent="#a78bfa" delay={180} />
            </div>
          </section>

          <section className='border-slate-300 bg-slate-200 p-5 border-2'>
            <SectionHeading icon={Gauge} title="Atmospheric Conditions" accent="#fbbf24" />
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <StatCard icon={Droplets} label="Precipitation"   value={r1(daily?.precipitation_sum?.[0])}            unit=" mm" accent="#60a5fa" delay={0} />
              <StatCard icon={Droplets} label="Humidity"        value={r1(current?.relative_humidity_2m)}             unit="%" accent="#a78bfa" delay={60} />
              <StatCard icon={Sun}      label="UV Index"        value={r1(daily?.uv_index_max?.[0])}                  unit="" accent="#fbbf24" delay={120} />
            </div>
          </section>
          <section className='border-slate-300 bg-slate-200 p-5 border-2'>
            <SectionHeading icon={Sunrise} title="Sun Cycle" accent="#fb923c" />
            <div className="grid grid-cols-2 gap-3">
              <StatCard icon={Sunrise} label="Sunrise (IST)" value={toIST(daily?.sunrise?.[0])} unit="" accent="#fbbf24" delay={0} />
              <StatCard icon={Sunset}  label="Sunset (IST)"  value={toIST(daily?.sunset?.[0])}  unit="" accent="#fb923c" delay={60} />
            </div>
          </section>

          <section className='border-slate-300 bg-slate-200 p-5 border-2'>
            <SectionHeading icon={Wind} title="Wind & Air" accent="#f472b6" />
            <div className="grid grid-cols-2 gap-3">
              <StatCard icon={Wind}     label="Max Wind Speed"      value={r1(daily?.wind_speed_10m_max?.[0])}          unit=" km/h" accent="#f472b6" delay={0} />
              <StatCard icon={Droplets} label="Precip Probability"  value={r1(daily?.precipitation_probability_max?.[0])} unit="%" accent="#60a5fa" delay={60} />
            </div>
          </section>

          <section className='border-slate-300 bg-slate-200 p-5 border-2'>
            <SectionHeading icon={Activity} title="Air Quality Metrics" accent="#34d399" />
            <div className="mb-4">
              <AQIBadge value={aqiDay?.european_aqi} />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <StatCard icon={Activity} label="PM10"  value={r1(aqiDay?.pm10)}             unit=" µg/m³" accent="#fb923c" delay={0} />
              <StatCard icon={Activity} label="PM2.5" value={r1(aqiDay?.pm2_5)}            unit=" µg/m³" accent="#f87171" delay={60} />
              <StatCard icon={Wind}     label="CO"    value={r1(aqiDay?.carbon_monoxide)}  unit=" µg/m³" accent="#94a3b8" delay={120} />
              <StatCard icon={Activity} label="NO₂"   value={r1(aqiDay?.nitrogen_dioxide)} unit=" µg/m³" accent="#c084fc" delay={180} />
              <StatCard icon={Activity} label="SO₂"   value={r1(aqiDay?.sulphur_dioxide)}  unit=" µg/m³" accent="#fbbf24" delay={240} />
              <StatCard icon={Activity} label="CO₂"   value="N/A"                          unit=""       accent="#475569" delay={300} />
            </div>
            <p className="text-xs text-slate-600 mt-2">* CO₂ not provided by Open-Meteo free API</p>
          </section>

          {times.length > 0 && (
            <section className="space-y-4 bg-slate-300 p-5">
              <SectionHeading icon={Activity} title="Hourly Forecast Charts" accent="#38bdf8"
                action={<span className="chip">Zoom one → zoom all</span>} />

              <AreaChart 
                title={`Temperature (${tU})`}
                series={[{ name: `Temp ${tU}`, data: s('temperature_2m', hourly, v => temp(v)) }]}
                categories={times} yUnit={tU} colors={['#38bdf8']} group="hourly"
              />
              <AreaChart
                title="Relative Humidity (%)"
                series={[{ name: 'Humidity', data: s('relative_humidity_2m') }]}
                categories={times} yUnit="%" colors={['#a78bfa']} group="hourly"
              />
              <BarChart
                title="Precipitation (mm)"
                series={[{ name: 'Precipitation', data: s('precipitation') }]}
                categories={times} yUnit=" mm" colors={['#60a5fa']} group="hourly"
              />
              <AreaChart
                title="Visibility (m)"
                series={[{ name: 'Visibility', data: s('visibility', hourly, v => v != null ? Math.round(v) : null) }]}
                categories={times} yUnit=" m" colors={['#fbbf24']} group="hourly"
              />
              <AreaChart
                title="Wind Speed 10m (km/h)"
                series={[{ name: 'Wind Speed', data: s('wind_speed_10m') }]}
                categories={times} yUnit=" km/h" colors={['#f472b6']} group="hourly"
              />
              {aqiH && (
                <AreaChart
                  title="PM10 & PM2.5 Combined (µg/m³)"
                  series={[
                    { name: 'PM10',  data: s('pm10',  aqiH) },
                    { name: 'PM2.5', data: s('pm2_5', aqiH) },
                  ]}
                  categories={times} yUnit=" µg" colors={['#fb923c', '#f87171']} group="hourly"
                />
              )}
            </section>
          )}
        </>
      )}
    </div>
  )
}
