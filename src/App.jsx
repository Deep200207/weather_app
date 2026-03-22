import React, { useState } from 'react'
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import { useLocation } from './hooks/useLocation'
import CurrentWeather from './pages/CurrentWeather'
import Historical from './pages/Historical'
import {
  CloudSun, BarChart2, MapPin, Search,
  X, Loader2, AlertTriangle, Cloud,
} from 'lucide-react'

export default function App() {
  const { location, gpsError, loading, searchCity } = useLocation()
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery]           = useState('')

  const handleSearch = (e) => {
    e.preventDefault()
    if (query.trim()) { searchCity(query.trim()); setQuery(''); setSearchOpen(false) }
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-slate-100">
        <header className="sticky top-0 z-50 glass"
          style={{ borderBottom: '1px solid #1c2e45' }}>
          <div className=" mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">

            <div className="flex items-center gap-2.5 flex-shrink-0">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #0ea5e9, #6366f1)' }}>
                <Cloud size={30} className='text-white p-1'/>
              </div>
              <span className=" font-bold text-lg text-white tracking-tight hidden sm:block">
                Weather App
              </span>
            </div>

            <nav className="flex gap-1">
              {[
                { to: '/', end: true,  icon: CloudSun,  label: 'Today',   },
                { to: '/historical',   icon: BarChart2, label: 'Historical' },
              ].map(({ to, end, icon: Icon, label }) => (
                <NavLink key={to} to={to} end={end}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${
                      isActive ? 'text-white' : 'text-slate-300 hover:text-slate-100'
                    }`
                  }
                  style={({ isActive }) => isActive
                    ? { background: '#111e35', border: '1px solid #1c2e45' }
                    : {}
                  }
                >
                  <Icon size={20} />
                  <span className="hidden sm:inline md:text-lg ">{label}</span>
                </NavLink>
              ))}
            </nav>

            <div className="flex items-center gap-2">
              {location && !searchOpen && (
                <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-500">
                  <MapPin size={20} className="text-sky-500" />
                  <span className=" text-xl text-white font-bold max-w-[140px] truncate">{location.name}</span>
                </div>
              )}
              {searchOpen ? (
                <form onSubmit={handleSearch} className="flex items-center gap-1.5">
                  <input autoFocus value={query} onChange={e => setQuery(e.target.value)}
                    placeholder="Search city…"
                    className="text-sm px-3 py-1 rounded-xl outline-none w-30 sm:w-40 font-mono"
                    style={{ background: '#0d1628', border: '1px solid #1c2e45', color: '#94a3b8' }} />
                  <button type="submit" className="p-1.5 rounded-lg"
                    style={{ background: '#38bdf8', color: '#04070f' }}>
                    <Search size={13} />
                  </button>
                  <button type="button" onClick={() => setSearchOpen(false)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-slate-300 transition-colors"
                    style={{ background: '#0d1628', border: '1px solid #1c2e45' }}>
                    <X size={13} />
                  </button>
                </form>
              ) : (
                <button onClick={() => setSearchOpen(true)}
                  className="p-2 rounded-xl text-slate-500 hover:text-slate-300 transition-colors"
                  style={{ background: '#0d1628', border: '1px solid #1c2e45' }}>
                  <Search size={20} />
                </button>
              )}
            </div>
          </div>
        </header>

        {gpsError && (
          <div className="flex items-center gap-2 px-4 sm:px-6 py-2 text-xs"
            style={{ background: 'rgba(251,146,60,0.08)', borderBottom: '1px solid rgba(251,146,60,0.15)', color: '#fb923c' }}>
            <AlertTriangle size={11} />
            {gpsError}
          </div>
        )}
        <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 pt-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 gap-4">
              <div className="w-10 h-10 rounded-full border-2 border-sky-400 border-t-transparent animate-spin" />
              <p className="text-sm text-slate-500">Detecting your location…</p>
            </div>
          ) : location ? (
            <Routes>
              <Route path="/"           element={<CurrentWeather location={location} />} />
              <Route path="/historical" element={<Historical     location={location} />} />
            </Routes>
          ) : (
            <div className="flex items-center justify-center h-64 text-slate-500 text-sm">
              Unable to determine location.
            </div>
          )}
        </main>
        
      </div>
    </BrowserRouter>
  )
}
