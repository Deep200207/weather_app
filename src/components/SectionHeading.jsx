import React from 'react'

export default function SectionHeading({ icon: Icon, title, accent = '#38bdf8', action }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2">
        {Icon && (
          <span className="w-6 h-6 rounded-md flex items-center justify-center"
            style={{ background: `${accent}18`, color: accent }}>
            <Icon size={20} />
          </span>
        )}
        <h2 className=" text-sm font-semibold uppercase tracking-widest text-slate-900">
          {title}
        </h2>
      </div>
      {action}
    </div>
  )
}
