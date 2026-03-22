import React, { useMemo } from 'react'
import ReactApexChart from 'react-apexcharts'

function base(overrides = {}) {
  return {
    chart: {
      background: 'transparent',
      fontFamily: '"Outfit", sans-serif',
      toolbar: {
        show: true,
        tools: {
          download: true,
          selection: true,
          zoom: true,
          zoomin: true,
          zoomout: true,
          pan: true,
          reset: true,
        },
        autoSelected: 'zoom',
      },
      zoom: { enabled: true, type: 'x', autoScaleYaxis: true },
      animations: { enabled: true, speed: 350, easing: 'easeinout' },
      ...(overrides.chart || {}),
    },
    theme: { mode: 'dark' },
    grid: {
      borderColor: '#1c2e45',
      strokeDashArray: 4,
      xaxis: { lines: { show: false } },
      padding: { left: 8, right: 8 },
    },
    dataLabels: { enabled: false },
    tooltip: {
      theme: 'dark',
      style: { fontSize: '12px', fontFamily: '"Outfit", sans-serif' },
      shared: true,
      intersect: false,
      ...(overrides.tooltip || {}),
    },
    legend: {
      show: true,
      position: 'top',
      horizontalAlign: 'left',
      fontSize: '12px',
      labels: { colors: '#ffffff' },
      markers: { width: 8, height: 8, radius: 50 },
      itemMargin: { horizontal: 8 },
    },
    xaxis: {
      labels: {
        style: { colors: 'white', fontSize: '11px' },
        rotate: 0,
      },
      axisBorder: { show: false },
      axisTicks:  { show: false },
      tooltip:    { enabled: false },
      ...(overrides.xaxis || {}),
    },
    yaxis: {
      labels: {
        style: { colors: 'white', fontSize: '11px' },
        ...(overrides.yaxisFormatter ? { formatter: overrides.yaxisFormatter } : {}),
      },
      ...(overrides.yaxis || {}),
    },
    stroke: { curve: 'smooth', width: 3, ...(overrides.stroke || {}) },
    fill: {
      type: 'gradient',
      gradient: { shadeIntensity: 1, opacityFrom: 0.22, opacityTo: 0, stops: [0, 100] },
      ...(overrides.fill || {}),
    },
    ...(overrides.plotOptions ? { plotOptions: overrides.plotOptions } : {}),
    ...(overrides.annotations ? { annotations: overrides.annotations } : {}),
  }
}

function ChartCard({ title, children }) {
  return (
    <div className="card p-4 animate-fade-up overflow-hidden">
      <p className="text-xs font-medium uppercase tracking-widest text-slate-100 mb-1">{title}</p>
      <p className="text-[11px] text-slate-300 mb-3">Drag to zoom · toolbar: pan / reset / download</p>
      {children}
    </div>
  )
}

export function AreaChart({ title, series, categories, yUnit = '', colors, group, height = 230 }) {
  const options = useMemo(() => ({
    ...base({
      chart: { id: title, group, foreColor: "#ffffff" },
      yaxisFormatter: v => v != null ? `${r1(v)}${yUnit}` : '',
      xaxis: { categories },
      tooltip: { y: { formatter: v => v != null ? `${r1(v)}${yUnit}` : 'N/A' } },
    }),
    colors: colors ?? ['white'],
  }), [title, categories, yUnit, colors, group])

  return (
    <ChartCard title={title}>
      <ReactApexChart type="area" series={series} options={options} height={height} />
    </ChartCard>
  )
}

export function BarChart({ title, series, categories, yUnit = '', colors, group, height = 230 }) {
  const options = useMemo(() => ({
    ...base({
      chart: { id: title, group },
      fill: { type: 'solid', opacity: 0.8 },
      stroke: { width: 0 },
      plotOptions: { bar: { borderRadius: 3, columnWidth: '55%' } },
      yaxisFormatter: v => `${v}${yUnit}`,
      xaxis: { categories },
      tooltip: { y: { formatter: v => `${r1(v)}${yUnit}` } },
    }),
    colors: colors ?? ['#60a5fa'],
  }), [title, categories, yUnit, colors, group])

  return (
    <ChartCard title={title}>
      <ReactApexChart type="bar" series={series} options={options} height={height} />
    </ChartCard>
  )
}

export function MultiLineChart({ title, series, categories, yUnit = '', colors, group, height = 240 }) {
  const options = useMemo(() => ({
    ...base({
      chart: { id: title, group },
      yaxisFormatter: v => v != null ? `${r1(v)}${yUnit}` : '',
      xaxis: { categories },
      tooltip: { y: { formatter: v => v != null ? `${r1(v)}${yUnit}` : 'N/A' } },
      fill: { type: 'solid', opacity: 0 },  // no fill for multi-line
      stroke: { curve: 'smooth', width: 2 },
    }),
    colors: colors ?? ['#38bdf8', '#f87171', '#34d399'],
  }), [title, categories, yUnit, colors, group])

  return (
    <ChartCard title={title}>
      <ReactApexChart type="line" series={series} options={options} height={height} />
    </ChartCard>
  )
}

// ─── Mixed Chart (line + bar, dual Y) ────────────────────────────────────────
export function MixedChart({ title, series, categories, yUnits = ['', ''], colors, group, height = 230 }) {
  const options = useMemo(() => ({
    ...base({
      chart: { id: title, group },
      fill: {
        type: series.map(s => s.type === 'bar' ? 'solid' : 'gradient'),
        opacity: series.map(s => s.type === 'bar' ? 0.75 : 1),
        gradient: { opacityFrom: 0.2, opacityTo: 0 },
      },
      stroke: {
        width: series.map(s => s.type === 'bar' ? 0 : 2),
        curve: 'smooth',
      },
      plotOptions: { bar: { borderRadius: 3, columnWidth: '50%' } },
      xaxis: { categories },
    }),
    colors: colors ?? ['#f472b6', '#a78bfa'],
    yaxis: [
      {
        labels: {
          style: { colors: '#475569', fontSize: '11px' },
          formatter: v => `${r1(v)}${yUnits[0]}`,
        },
      },
      {
        opposite: true,
        labels: {
          style: { colors: '#475569', fontSize: '11px' },
          formatter: v => `${r1(v)}${yUnits[1]}`,
        },
      },
    ],
    tooltip: { shared: true, intersect: false },
  }), [title, categories, yUnits, colors, group, series])

  return (
    <ChartCard title={title}>
      <ReactApexChart type="line" series={series} options={options} height={height} />
    </ChartCard>
  )
}

// ─── Datetime Chart (historical, real timestamps) ─────────────────────────────
export function DatetimeChart({ title, series, yUnit = '', colors, type = 'area', group, height = 240 }) {
  const isBar = type === 'bar'
  const options = useMemo(() => ({
    ...base({
      chart: { id: title, group },
      fill: isBar
        ? { type: 'solid', opacity: 0.8 }
        : { type: 'gradient', gradient: { opacityFrom: 0.2, opacityTo: 0 } },
      stroke: isBar ? { width: 0 } : { curve: 'smooth', width: 2 },
      plotOptions: isBar ? { bar: { borderRadius: 2, columnWidth: '70%' } } : {},
      xaxis: {
        type: 'datetime',
        labels: {
          style: { colors: '#475569', fontSize: '11px' },
          datetimeUTC: false,
          format: 'dd MMM',
        },
        axisBorder: { show: false },
        axisTicks:  { show: false },
        tooltip:    { enabled: false },
      },
      yaxisFormatter: v => v != null ? `${r1(v)}${yUnit}` : '',
      tooltip: {
        x: { format: 'dd MMM yyyy' },
        y: { formatter: v => v != null ? `${r1(v)}${yUnit}` : 'N/A' },
      },
    }),
    colors: colors ?? ['#38bdf8', '#f87171', '#34d399'],
  }), [title, yUnit, colors, type, group, isBar])

  return (
    <ChartCard title={title}>
      <ReactApexChart type={type} series={series} options={options} height={height} />
    </ChartCard>
  )
}

// ─── Util ─────────────────────────────────────────────────────────────────────
function r1(v) {
  return v == null ? null : Math.round(v * 10) / 10
}
