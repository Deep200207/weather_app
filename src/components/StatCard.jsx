import React from 'react'

export default function StatCard({ icon: Icon, label, value, unit = '', accent = '#38bdf8', delay = 0, wide = false }) {
  return (
    <div
      className={`bg-slate-800 rounded p-4 flex flex-col gap-2 animate-fade-up ${wide ? 'col-span-2 sm:col-span-1' : ''}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-widest text-slate-100">{label}</span>
        {Icon && (
          <span className="w-7 h-7 rounded flex items-center justify-center"
            style={{ background: `${accent}18`, color: accent }}>
            <Icon size={14} />
          </span>
        )}
      </div>
      <div className="flex items-baseline gap-1 mt-1">
        <span className="font-display text-[1.6rem] font-semibold leading-none text-white">
          {value ?? '—'}
        </span>
        {unit && (
          <span className="text-sm text-slate-200">{unit}</span>
        )}
      </div>
    </div>
  )
}
