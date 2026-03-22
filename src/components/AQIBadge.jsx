import React from 'react'
import { aqiBand } from '../utils/api'

export default function AQIBadge({ value }) {
  const band = aqiBand(value)
  return (
    <div className="flex items-center gap-3 rounded-xl px-4 py-3 animate-fade-up"
      style={{ background: band.bg, border: `1px solid ${band.color}30` }}>
      <span className="w-2.5 h-2.5 rounded-full flex-shrink-0 ring-2 ring-offset-1 ring-offset-[#04070f]"
        style={{ background: band.color, ringColor: `${band.color}50` }} />
      <div className="flex items-baseline gap-2">
        <span className="font-display text-xl font-semibold" style={{ color: band.color }}>
          {value ?? '—'}
        </span>
        <span className="text-sm font-medium" style={{ color: band.color }}>{band.label}</span>
        <span className="text-xs text-slate-500 ml-1">European AQI</span>
      </div>
    </div>
  )
}
