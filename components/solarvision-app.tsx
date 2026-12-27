
'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ComposedChart,
  Line, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import {
  Activity, ArrowDownRight, ArrowUpRight, BarChart3, Bell, ChevronDown,
  ChevronLeft, ChevronRight, ChevronsUpDown, CircleHelp, Clock3, CloudSun,
  Download, Gauge, History, LayoutDashboard, Leaf, Menu, MoreHorizontal,
  PanelLeftClose, Plus, Search, Settings2, SlidersHorizontal, Sparkles, Sun,
  Thermometer, Zap,
} from 'lucide-react'

type Prediction = {
  id: string
  createdAt: string
  irradiance: number
  ambient: number
  module: number
  type: 'AC' | 'DC'
  power: number
}

type DailyRow = {
  DATE: string
  AC_POWER: number
  DC_POWER: number
}

type SummaryRow = Record<string, string | number | undefined>

const API_URL = (process.env.NEXT_PUBLIC_SOLAR_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '')

const navItems = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'Power Prediction', icon: Zap },
  { name: 'Analytics Dashboard', icon: BarChart3 },
  { name: 'Prediction History', icon: History },
  { name: 'About Project', icon: CircleHelp },
]

const tooltipStyle = {
  background: '#101b23',
  border: '1px solid #263740',
  borderRadius: 12,
  color: '#edf4ef',
  fontSize: 12,
}

async function fetchAPI(endpoint: string) {
  const response = await fetch(`${API_URL}/${endpoint}`)
  if (!response.ok) throw new Error(`Failed to load ${endpoint}`)
  return response.json()
}

function getNumber(row: SummaryRow, keys: string[]) {
  for (const key of keys) {
    const value = Number(row[key])
    if (row[key] !== undefined && Number.isFinite(value)) return value
  }
  return 0
}

function MetricCard({ title, value, unit, change, icon: Icon, tone = 'green' }: {
  title: string
  value: string
  unit?: string
  change?: string
  icon: typeof Sun
  tone?: 'green' | 'blue' | 'gold'
}) {
  return <article className="metric-card">
    <div className="metric-top"><span>{title}</span><span className={`metric-icon ${tone}`}><Icon size={17} /></span></div>
    <div className="metric-value">{value}<small>{unit}</small></div>
    {change && <div className="metric-change"><ArrowUpRight size={13} /> {change}</div>}
  </article>
}

function TrendChart({ detailed = false, data = [] }: {
  detailed?: boolean
  data?: DailyRow[]
}) {
  const chartData = data.map((item) => ({
    day: item.DATE.slice(5),
    ac: item.AC_POWER / 1000,
    dc: item.DC_POWER / 1000,
  }))

  if (!chartData.length) return <div className="table-empty">No daily data available.</div>

  return <ResponsiveContainer width="100%" height="100%">
    <AreaChart data={chartData} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
      <defs>
        <linearGradient id="acFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#74e0a0" stopOpacity={0.24} /><stop offset="100%" stopColor="#74e0a0" stopOpacity={0} /></linearGradient>
        <linearGradient id="dcFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#72b9bc" stopOpacity={0.14} /><stop offset="100%" stopColor="#72b9bc" stopOpacity={0} /></linearGradient>
      </defs>
      <CartesianGrid stroke="#26353b" strokeDasharray="3 5" vertical={false} />
      <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#84949a', fontSize: 11 }} dy={8} />
      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#84949a', fontSize: 10 }} tickFormatter={(v) => `${v}k`} />
      <Tooltip contentStyle={tooltipStyle} formatter={(value, name) => [`${Number(value).toFixed(2)} kW`, name === 'ac' ? 'AC output' : 'DC output']} />
      {detailed && <Area type="monotone" dataKey="dc" stroke="#70babe" strokeWidth={2} fill="url(#dcFill)" />}
      <Area type="monotone" dataKey="ac" stroke="#75dfa0" strokeWidth={2.5} fill="url(#acFill)" />
    </AreaChart>
  </ResponsiveContainer>
}

function IrradianceChart({ data = [] }: { data?: SummaryRow[] }) {
  const chartData = data.map((item) => ({
    hour: String(item.HOUR ?? item.hour ?? item.TIME ?? item.time ?? ''),
    irradiance: getNumber(item, ['IRRADIATION', 'irradiation', 'AVG_IRRADIATION']),
    output: getNumber(item, ['AC_POWER', 'ac_power', 'AVG_AC_POWER']) / 1000,
  })).filter((item) => item.hour)

  if (!chartData.length) return <div className="table-empty">No hourly data available.</div>

  return <ResponsiveContainer width="100%" height="100%">
    <ComposedChart data={chartData} margin={{ top: 8, right: 2, left: -22, bottom: 0 }}>
      <CartesianGrid stroke="#26353b" strokeDasharray="3 5" vertical={false} />
      <XAxis dataKey="hour" axisLine={false} tickLine={false} tick={{ fill: '#84949a', fontSize: 10 }} dy={8} />
      <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fill: '#84949a', fontSize: 10 }} />
      <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fill: '#84949a', fontSize: 10 }} />
      <Tooltip contentStyle={tooltipStyle} />
      <Bar yAxisId="left" dataKey="irradiance" name="Irradiance (dataset scale)" fill="#d8b968" radius={[4, 4, 0, 0]} barSize={14} />
      <Line yAxisId="right" dataKey="output" name="AC output (kW)" type="monotone" stroke="#75dfa0" strokeWidth={2.5} dot={{ r: 3, fill: '#75dfa0' }} />
    </ComposedChart>
  </ResponsiveContainer>
}

function SectionHeading({ eyebrow, title, description, action }: {
  eyebrow: string
  title: string
  description: string
  action?: React.ReactNode
}) {
  return <div className="section-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</div>
}

export default function SolarVisionApp() {
  const [active, setActive] = useState('Overview')
  const [collapsed, setCollapsed] = useState(false)
  const [mobileNav, setMobileNav] = useState(false)
  const [predictionType, setPredictionType] = useState<'AC' | 'DC'>('AC')
  const [inputs, setInputs] = useState({ irradiance: '', ambient: '', module: '' })
  const [result, setResult] = useState<Prediction | null>(null)
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(false)
  const [query, setQuery] = useState('')
  const [sortNewest, setSortNewest] = useState(true)
  const [range, setRange] = useState('7 days')

  const [dailyData, setDailyData] = useState<DailyRow[]>([])
  const [hourlyData, setHourlyData] = useState<SummaryRow[]>([])
  const [temperatureData, setTemperatureData] = useState<SummaryRow[]>([])
  const [historyData, setHistoryData] = useState<Prediction[]>([])
  const [modelMetrics, setModelMetrics] = useState<Record<string, any>>({})
  const [apiError, setApiError] = useState('')

  async function loadHistory() {
    try {
      const data = await fetchAPI('prediction-history')
      const rows = Array.isArray(data) ? data : []
      setHistoryData(rows.map((row: any, index: number) => ({
        id: String(row.id ?? `${row.timestamp}-${index}`),
        createdAt: row.timestamp ? new Date(row.timestamp).toLocaleString() : '',
        irradiance: Number(row.irradiation ?? row.irradiance ?? 0),
        ambient: Number(row.ambient_temperature ?? row.ambient ?? 0),
        module: Number(row.module_temperature ?? row.module ?? 0),
        type: row.prediction_type ?? row.type,
        power: Number(row.predicted_power ?? row.power ?? 0),
      })))
    } catch (error) {
      console.error(error)
    }
  }

  useEffect(() => {
    async function loadDashboard() {
      const endpoints = [
        fetchAPI('daily-summary'),
        fetchAPI('hourly-summary'),
        fetchAPI('temperature-summary'),
        fetchAPI('model-metrics'),
      ]

      const results = await Promise.allSettled(endpoints)

      if (results[0].status === 'fulfilled') setDailyData(results[0].value)
      if (results[1].status === 'fulfilled') setHourlyData(results[1].value)
      if (results[2].status === 'fulfilled') setTemperatureData(results[2].value)
      if (results[3].status === 'fulfilled') setModelMetrics(results[3].value)

      if (results.some((item) => item.status === 'rejected')) {
        setApiError('Some dashboard data could not be loaded. Check that the backend is running.')
      }

      await loadHistory()
    }

    loadDashboard()
  }, [])

  const history = useMemo(() => {
    return [...historyData]
      .filter((row) => `${row.type} ${row.createdAt} ${row.power} ${row.irradiance}`.toLowerCase().includes(query.toLowerCase()))
      .sort((a, b) => sortNewest
        ? new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        : new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
  }, [historyData, query, sortNewest])

  const avgAC = dailyData.length ? dailyData.reduce((sum, row) => sum + row.AC_POWER, 0) / dailyData.length : 0
  const avgDC = dailyData.length ? dailyData.reduce((sum, row) => sum + row.DC_POWER, 0) / dailyData.length : 0
  const avgIrradiance = hourlyData.length
    ? hourlyData.reduce((sum, row) => sum + getNumber(row, ['IRRADIATION', 'irradiation', 'AVG_IRRADIATION']), 0) / hourlyData.length
    : 0

  const tempChartData = temperatureData.map((row) => ({
    label: String(row.TEMPERATURE_RANGE ?? row.MODULE_TEMP_RANGE ?? row.temperature_range ?? row.range ?? row.MODULE_TEMPERATURE ?? row.module_temperature ?? ''),
    value: getNumber(row, ['AC_POWER', 'AVG_AC_POWER', 'avg_ac_power']) / 1000,
  })).filter((row) => row.label)

  const acCount = historyData.filter((row) => row.type === 'AC').length
  const dcCount = historyData.filter((row) => row.type === 'DC').length
  const totalHistory = historyData.length

  async function predict() {
    const irradiance = Number(inputs.irradiance)
    const ambient = Number(inputs.ambient)
    const module = Number(inputs.module)

    if (!inputs.irradiance || !inputs.ambient || !inputs.module || irradiance < 0 || irradiance > 1.3 || ambient < -50 || ambient > 80 || module < -50 || module > 110) {
      setStatus('Enter valid values within the ranges shown for all three parameters.')
      return
    }

    setLoading(true)
    setStatus('')

    try {
      const response = await fetch(`${API_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          irradiation: irradiance,
          ambient_temperature: ambient,
          module_temperature: module,
          prediction_type: predictionType,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => null)
        throw new Error(errorData?.detail?.[0]?.msg || `Prediction service returned ${response.status}`)
      }

      const payload = await response.json()
      const prediction: Prediction = {
        id: String(payload.timestamp ?? Date.now()),
        createdAt: payload.timestamp ? new Date(payload.timestamp).toLocaleString() : new Date().toLocaleString(),
        irradiance,
        ambient,
        module,
        type: predictionType,
        power: Number(payload.predicted_power),
      }

      if (!Number.isFinite(prediction.power)) throw new Error('Invalid prediction received from model.')

      setResult(prediction)
      setStatus('Prediction received from your connected model.')
      await loadHistory()
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Could not connect to the prediction service.')
      setResult(null)
    } finally {
      setLoading(false)
    }
  }

  function clearInputs() {
    setInputs({ irradiance: '', ambient: '', module: '' })
    setStatus('')
    setResult(null)
  }

  return <div className="app-shell">
    <aside className={`sidebar ${collapsed ? 'is-collapsed' : ''} ${mobileNav ? 'mobile-open' : ''}`}>
      <div className="brand-row"><div className="brand-mark"><Sun size={21} strokeWidth={2.4} /></div>{!collapsed && <div className="brand-name">solar<span>vision</span><small>ENERGY INTELLIGENCE</small></div>}<button className="sidebar-toggle" aria-label="Collapse sidebar" onClick={() => setCollapsed(!collapsed)}><PanelLeftClose size={16} /></button></div>
      <div className="workspace-switch"><div className="workspace-dot" />{!collapsed && <><div><b>SolarVision</b><small>Solar power project</small></div><ChevronsUpDown size={15} className="workspace-chevron" /></>}</div>
      <div className="nav-label">WORKSPACE</div>
      <nav className="main-nav" aria-label="Main navigation">{navItems.map(({ name, icon: Icon }) => <button key={name} className={`nav-item ${active === name ? 'active' : ''}`} onClick={() => { setActive(name); setMobileNav(false) }} title={collapsed ? name : undefined}><Icon size={18} /><span>{name}</span>{name === 'Prediction History' && !collapsed && <span className="nav-count">{totalHistory}</span>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="system-status"><span className="status-dot" /><div><b>{collapsed ? '' : 'Backend connected'}</b>{!collapsed && <small>SolarVision API</small>}</div></div><button className="nav-item settings-link"><Settings2 size={18} /><span>Settings</span></button><div className="user-profile"><div className="avatar">SV</div>{!collapsed && <div><b>SolarVision</b><small>Project dashboard</small></div>}{!collapsed && <MoreHorizontal size={17} />}</div></div>
    </aside>

    {mobileNav && <button aria-label="Close navigation" className="mobile-scrim" onClick={() => setMobileNav(false)} />}

    <main className="main-content">
      <header className="topbar"><button className="mobile-menu" aria-label="Open navigation" onClick={() => setMobileNav(true)}><Menu size={19} /></button><div className="breadcrumbs"><span>Workspace</span><ChevronRight size={14} /><b>{active}</b></div><div className="top-actions"><div className="live-indicator"><span /> API DATA</div><button className="icon-button" aria-label="Notifications"><Bell size={17} /></button><div className="top-avatar">SV</div></div></header>

      <div className="page-wrap">
        {apiError && <div className="status-message warning" role="status">{apiError}</div>}

        {active === 'Overview' && <>
          <SectionHeading eyebrow="SOLAR POWER DATASET" title="SolarVision overview" description="Historical solar generation data and model predictions." action={<button className="primary-button" onClick={() => setActive('Power Prediction')}><Plus size={16} /> New prediction</button>} />

          <div className="metrics-grid">
            <MetricCard title="Total predictions" value={totalHistory.toLocaleString()} icon={Activity} />
            <MetricCard title="Avg. AC power" value={(avgAC / 1000).toFixed(2)} unit="kW" icon={Zap} tone="blue" />
            <MetricCard title="Avg. DC power" value={(avgDC / 1000).toFixed(2)} unit="kW" icon={Gauge} tone="gold" />
            <MetricCard title="Avg. irradiance" value={avgIrradiance.toFixed(3)} unit="Dataset scale" icon={Sun} />
          </div>

          <div className="chart-grid overview-charts">
            <section className="panel chart-panel">
              <div className="panel-heading"><div><h2>Power generation</h2><p>Historical AC and DC output</p></div><span className="select-button">{dailyData.length} days</span></div>
              <div className="chart-legend"><span><i className="legend-dot ac-dot" /> AC power</span><span><i className="legend-dot dc-dot" /> DC power</span></div>
              <div className="trend-chart"><TrendChart detailed data={dailyData} /></div>
            </section>

            <section className="panel activity-panel">
              <div className="panel-heading"><div><h2>Recent activity</h2><p>Latest model predictions</p></div><button className="text-button" onClick={() => setActive('Prediction History')}>View all <ChevronRight size={14} /></button></div>
              <div className="activity-list">
                {history.slice(0, 4).map((row) => <div className="activity-row" key={row.id}>
                  <div className="activity-icon">{row.type === 'AC' ? <Sun size={15} /> : <Zap size={15} />}</div>
                  <div className="activity-info"><b>{row.type} power prediction</b><span>{row.createdAt}</span></div>
                  <strong>{(row.power / 1000).toFixed(2)} kW</strong>
                </div>)}
                {!history.length && <div className="table-empty">No predictions available yet.</div>}
              </div>
            </section>
          </div>

          <section className="panel insight-banner">
            <div className="insight-icon"><Sparkles size={19} /></div>
            <div><b>Dataset information</b><p>{dailyData.length ? `Historical generation data contains ${dailyData.length} daily records.` : 'No daily generation data available.'} This dashboard displays dataset records and actual model predictions.</p></div>
            <button onClick={() => setActive('Analytics Dashboard')}>Explore analytics <ChevronRight size={15} /></button>
          </section>
        </>}

        {active === 'Power Prediction' && <>
          <SectionHeading eyebrow="MODEL WORKSPACE" title="Power prediction" description="Enter environmental conditions and request a prediction from your Random Forest model." />
          <div className="prediction-layout">
            <section className="panel prediction-form">
              <div className="panel-heading form-heading"><div><h2>Environmental parameters</h2><p>Enter the solar panel conditions.</p></div><span className="required-label">ALL FIELDS REQUIRED</span></div>

              <div className="field-grid">
                {([
                  { key: 'irradiance', label: 'Solar irradiance', unit: 'Dataset value', min: 0, max: 1.3, icon: Sun, hint: 'Range: 0–1.3 (dataset scale)' },
                  { key: 'ambient', label: 'Ambient temperature', unit: '°C', min: -50, max: 80, icon: Thermometer, hint: 'Range: −50–80 °C' },
                  { key: 'module', label: 'Module temperature', unit: '°C', min: -50, max: 110, icon: CloudSun, hint: 'Range: −50–110 °C' },
                ] as const).map(({ key, label, unit, min, max, icon: Icon, hint }) => <label className="field" key={key}>
                  <span>{label}</span>
                  <div className="input-shell"><Icon size={16} /><input type="number" min={min} max={max} step="any" value={inputs[key]} onChange={(event) => setInputs({ ...inputs, [key]: event.target.value })} placeholder="0.00" aria-label={label} /><span>{unit}</span></div>
                  <small>{hint}</small>
                </label>)}
              </div>

              <div className="type-selector"><div><b>Prediction output</b><span>Choose AC or DC output.</span></div><div className="segmented">
                <button className={predictionType === 'AC' ? 'selected' : ''} onClick={() => setPredictionType('AC')}><Zap size={14} /> AC power</button>
                <button className={predictionType === 'DC' ? 'selected' : ''} onClick={() => setPredictionType('DC')}><Sun size={14} /> DC power</button>
              </div></div>

              {status && <div className={`status-message ${result ? 'success' : 'warning'}`} role="status"><span>{result ? '✓' : 'i'}</span>{status}</div>}

              <div className="form-actions"><button className="secondary-button" onClick={clearInputs}>Clear all</button><button className="primary-button" onClick={predict} disabled={loading}>{loading ? <><span className="button-spinner" /> Connecting…</> : <><Zap size={16} /> Predict power <ArrowDownRight size={15} /></>}</button></div>
            </section>

            <section className="panel result-panel">
              <div className="result-kicker"><div className="result-icon"><Zap size={18} /></div><span>{result ? 'MODEL PREDICTION' : 'PREDICTION RESULT'}</span></div>
              {result ? <>
                <div className="result-value">{(result.power / 1000).toFixed(2)}<small>kW</small></div>
                <div className="result-tag"><span /> {result.type} power · model response</div>
                <div className="result-divider" />
                <div className="result-details">
                  <div><span>Irradiance</span><b>{result.irradiance} (dataset scale)</b></div>
                  <div><span>Ambient temp.</span><b>{result.ambient} °C</b></div>
                  <div><span>Module temp.</span><b>{result.module} °C</b></div>
                  <div><span>Predicted at</span><b>{result.createdAt}</b></div>
                </div>
              </> : <div className="result-empty">
                <div className="empty-sun"><Sun size={26} /></div>
                <h3>Your model output<br />will appear here</h3>
                <p>Enter your parameters and request a prediction from your connected FastAPI model.</p>
                <div className="empty-visual"><div className="visual-line" /><span className="visual-sun"><Sun size={18} /></span><div className="visual-ground" /><div className="visual-panel"><i /><i /><i /><i /><i /><i /></div></div>
              </div>}
              <div className="model-status"><span className="status-dot" /><div><b>Model endpoint</b><small>FastAPI · {API_URL}</small></div><button aria-label="Model endpoint info"><CircleHelp size={15} /></button></div>
            </section>
          </div>
        </>}

        {active === 'Analytics Dashboard' && <>
          <SectionHeading eyebrow="PERFORMANCE INTELLIGENCE" title="Analytics dashboard" description="Explore generation patterns from the solar power dataset." action={<label className="range-select"><SlidersHorizontal size={14} /><select value={range} onChange={(e) => setRange(e.target.value)}><option>7 days</option><option>30 days</option><option>90 days</option></select><ChevronDown size={13} /></label>} />

          <div className="analytics-stats">
            <MetricCard title="Average AC power" value={(avgAC / 1000).toFixed(2)} unit="kW" icon={Zap} />
            <MetricCard title="Average irradiance" value={avgIrradiance.toFixed(3)} unit="Dataset scale" icon={Sun} tone="gold" />
            <MetricCard title="Temperature records" value={temperatureData.length.toString()} unit="Groups" icon={Thermometer} tone="blue" />
          </div>

          <div className="chart-grid analytics-charts">
            <section className="panel chart-panel wide-chart">
              <div className="panel-heading"><div><h2>Daily power generation</h2><p>Historical AC and DC output from dataset</p></div><div className="chart-legend"><span><i className="legend-dot ac-dot" /> AC</span><span><i className="legend-dot dc-dot" /> DC</span></div></div>
              <div className="trend-chart tall"><TrendChart detailed data={dailyData} /></div>
            </section>
            <section className="panel chart-panel">
              <div className="panel-heading"><div><h2>Irradiance vs output</h2><p>Hourly dataset values</p></div></div>
              <div className="trend-chart tall"><IrradianceChart data={hourlyData} /></div>
              <div className="chart-footnote"><i className="legend-dot gold-dot" /> Irradiance <i className="legend-dot ac-dot" /> AC power</div>
            </section>
          </div>

          <div className="chart-grid lower-charts">
            <section className="panel chart-panel">
              <div className="panel-heading"><div><h2>Temperature impact</h2><p>AC output by module temperature group</p></div></div>
              {tempChartData.length ? <div className="temperature-bars">{tempChartData.map((row) => <div key={row.label}><span className="bar-value">{row.value.toFixed(1)}</span><div className="temp-bar" style={{ height: `${Math.max(5, Math.min(100, row.value / Math.max(...tempChartData.map((x) => x.value)) * 100))}%` }} /><small>{row.label}</small></div>)}</div> : <div className="table-empty">No temperature summary data available.</div>}
            </section>

            <section className="panel chart-panel distribution">
              <div className="panel-heading"><div><h2>Prediction distribution</h2><p>Actual saved predictions by output type</p></div></div>
              {totalHistory ? <div className="distribution-body">
                <div className="donut" style={{ background: `conic-gradient(#75dfa0 0% ${acCount / totalHistory * 100}%, #70babe ${acCount / totalHistory * 100}% 100%)` }}>
                  <div className="donut-inner"><b>{totalHistory}</b><span>Total</span></div>
                </div>
                <div className="distribution-legend">
                  <div><i className="legend-dot ac-dot" /><span>AC predictions</span><b>{acCount}</b></div>
                  <div><i className="legend-dot dc-dot" /><span>DC predictions</span><b>{dcCount}</b></div>
                </div>
              </div> : <div className="table-empty">No prediction records available.</div>}
            </section>
          </div>
          <p className="demo-disclaimer"><i /> Analytics are based on historical dataset records and saved model predictions. No sample values are displayed.</p>
        </>}

        {active === 'Prediction History' && <>
          <SectionHeading eyebrow="MODEL ACTIVITY" title="Prediction history" description="Review predictions saved by your connected model." action={<button className="secondary-button" disabled={!history.length}><Download size={15} /> Export</button>} />

          <section className="panel history-panel">
            <div className="history-toolbar">
              <div className="search-box"><Search size={16} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search predictions..." aria-label="Search predictions" /></div>
              <button className="secondary-button filter-button" onClick={() => setSortNewest(!sortNewest)}><SlidersHorizontal size={15} /> {sortNewest ? 'Newest first' : 'Oldest first'}<ChevronDown size={14} /></button>
            </div>

            <div className="table-scroll"><table>
              <thead><tr><th><button onClick={() => setSortNewest(!sortNewest)}>Date &amp; time <ChevronDown size={12} /></button></th><th>Irradiance</th><th>Ambient temp.</th><th>Module temp.</th><th>Type</th><th>Predicted power</th><th /></tr></thead>
              <tbody>
                {history.length ? history.map((row) => <tr key={row.id}>
                  <td>{row.createdAt}</td><td>{row.irradiance} (dataset scale)</td><td>{row.ambient} °C</td><td>{row.module} °C</td><td><span className="type-pill">{row.type}</span></td><td className="power-cell">{(row.power / 1000).toFixed(2)} kW</td><td><button className="row-more" aria-label="View prediction details" onClick={() => setActive('Power Prediction')}><MoreHorizontal size={17} /></button></td>
                </tr>) : <tr><td colSpan={7}><div className="table-empty"><div><Clock3 size={21} /></div><b>No predictions found</b><span>Predictions generated by your model will appear here.</span><button className="text-button" onClick={() => setActive('Power Prediction')}>Create a prediction <ChevronRight size={14} /></button></div></td></tr>}
              </tbody>
            </table></div>

            <div className="table-footer"><span>Showing {history.length} of {historyData.length} predictions</span><div><button disabled aria-label="Previous page"><ChevronLeft size={15} /></button><button disabled aria-label="Next page"><ChevronRight size={15} /></button></div></div>
          </section>
        </>}

        {active === 'About Project' && <>
          <SectionHeading eyebrow="PROJECT OVERVIEW" title="About SolarVision" description="Turning environmental signals into solar power predictions." />
          <section className="about-hero panel">
            <div className="about-mark"><Sun size={28} /></div>
            <div><div className="eyebrow">SOLAR POWER GENERATION PREDICTION</div><h2>Smarter forecasts.<br /><span>Cleaner energy.</span></h2><p>SolarVision is a solar power generation prediction system designed to estimate AC and DC output from environmental and panel conditions using Random Forest Regressor models.</p></div>
            <div className="about-sun-art"><div className="sun-disc" /><div className="solar-array"><i /><i /><i /><i /><i /><i /></div></div>
          </section>

          <div className="about-grid">
            <section className="panel about-card"><div className="about-card-icon"><Activity size={18} /></div><h3>Prediction workflow</h3><p>Provide solar irradiance, ambient temperature, and module temperature. The trained model processes these inputs and returns an AC or DC power estimate through a Python FastAPI endpoint.</p><div className="workflow"><span>Environmental inputs</span><ChevronRight size={14} /><span>Random Forest</span><ChevronRight size={14} /><span>Power output</span></div></section>
            <section className="panel about-card"><div className="about-card-icon green"><Leaf size={18} /></div><h3>Technology stack</h3><p>Built with tools for machine learning, backend APIs, and data visualization.</p><div className="tech-tags">{['Python', 'Pandas', 'NumPy', 'Scikit-learn', 'Random Forest', 'FastAPI', 'React', 'TypeScript', 'Recharts'].map((tech) => <span key={tech}>{tech}</span>)}</div></section>
          </div>

          <div className="about-note"><div><CircleHelp size={17} /></div><p><b>Model performance</b><br />AC model R²: {modelMetrics.AC?.R2 ?? modelMetrics.ac?.r2 ?? modelMetrics.ac_r2 ?? 'Not available'} · DC model R²: {modelMetrics.DC?.R2 ?? modelMetrics.dc?.r2 ?? modelMetrics.dc_r2 ?? 'Not available'}. Values are loaded from the backend model metrics API.</p></div>
        </>}

        <footer className="page-footer"><span>© SolarVision</span><span><span className="footer-dot" /> FastAPI integration</span><span>Solar power generation prediction <Sun size={13} /></span></footer>
      </div>
    </main>
  </div>
}
