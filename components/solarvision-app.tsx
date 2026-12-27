'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ComposedChart,
  Line, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import {
  Activity, ArrowDownRight, ArrowUpRight, BarChart3, Bell, ChevronDown,
  ChevronLeft, ChevronRight, ChevronsUpDown, CircleHelp, Clock3, CloudSun,
  Command, Download, Gauge, History, LayoutDashboard, Leaf, Menu, MoreHorizontal,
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

const navItems = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'Power Prediction', icon: Zap },
  { name: 'Analytics Dashboard', icon: BarChart3 },
  { name: 'Prediction History', icon: History },
  { name: 'About Project', icon: CircleHelp },
]

const trendData = [
  { day: 'Mon', ac: 38, dc: 46 }, { day: 'Tue', ac: 44, dc: 53 },
  { day: 'Wed', ac: 41, dc: 49 }, { day: 'Thu', ac: 57, dc: 68 },
  { day: 'Fri', ac: 49, dc: 61 }, { day: 'Sat', ac: 68, dc: 79 },
  { day: 'Sun', ac: 63, dc: 75 },
]
const irradianceData = [
  { hour: '06:00', irradiance: 110, output: 14 }, { hour: '08:00', irradiance: 260, output: 27 },
  { hour: '10:00', irradiance: 510, output: 51 }, { hour: '12:00', irradiance: 820, output: 82 },
  { hour: '14:00', irradiance: 760, output: 76 }, { hour: '16:00', irradiance: 430, output: 45 },
  { hour: '18:00', irradiance: 170, output: 21 },
]
const demoActivity = [
  { label: 'Array A · Rooftop', type: 'AC', power: '42.8 kW', time: '2 min ago', icon: Sun },
  { label: 'Array B · West field', type: 'DC', power: '56.1 kW', time: '18 min ago', icon: Zap },
  { label: 'Array A · Rooftop', type: 'AC', power: '39.4 kW', time: '41 min ago', icon: Sun },
]
const tooltipStyle = { background: '#101b23', border: '1px solid #263740', borderRadius: 12, color: '#edf4ef', fontSize: 12 }

function MetricCard({ title, value, unit, change, icon: Icon, tone = 'green' }: {
  title: string; value: string; unit?: string; change?: string; icon: typeof Sun; tone?: 'green' | 'blue' | 'gold'
}) {
  return <article className="metric-card">
    <div className="metric-top"><span>{title}</span><span className={`metric-icon ${tone}`}><Icon size={17} /></span></div>
    <div className="metric-value">{value}<small>{unit}</small></div>
    {change && <div className="metric-change"><ArrowUpRight size={13} /> {change}<span>vs last 7 days</span></div>}
  </article>
}

function TrendChart({
  detailed = false,
  data = [],
}: {
  detailed?: boolean;
  data?: { DATE: string; AC_POWER: number; DC_POWER: number }[];
}) {
  return <ResponsiveContainer width="100%" height="100%">
    <AreaChart data={data.map((item) => ({ day: item.DATE.slice(5), ac: item.AC_POWER / 1000, dc: item.DC_POWER / 1000 }))} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
      <defs>
        <linearGradient id="acFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#74e0a0" stopOpacity={0.24} /><stop offset="100%" stopColor="#74e0a0" stopOpacity={0} /></linearGradient>
        <linearGradient id="dcFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#72b9bc" stopOpacity={0.14} /><stop offset="100%" stopColor="#72b9bc" stopOpacity={0} /></linearGradient>
      </defs>
      <CartesianGrid stroke="#26353b" strokeDasharray="3 5" vertical={false} />
      <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#84949a', fontSize: 11 }} dy={8} />
      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#84949a', fontSize: 10 }} tickFormatter={(v) => `${v}k`} />
      <Tooltip contentStyle={tooltipStyle} formatter={(value, name) => [`${value} kW`, name === 'ac' ? 'AC output' : 'DC output']} />
      {detailed && <Area type="monotone" dataKey="DC_POWER" stroke="#70babe" strokeWidth={2} fill="url(#dcFill)" />}
      <Area type="monotone" dataKey="AC_POWER" stroke="#75dfa0" strokeWidth={2.5} fill="url(#acFill)" />
    </AreaChart>
  </ResponsiveContainer>
}

function IrradianceChart() {
  return <ResponsiveContainer width="100%" height="100%"><ComposedChart data={irradianceData} margin={{ top: 8, right: 2, left: -22, bottom: 0 }}>
    <CartesianGrid stroke="#26353b" strokeDasharray="3 5" vertical={false} />
    <XAxis dataKey="hour" axisLine={false} tickLine={false} tick={{ fill: '#84949a', fontSize: 10 }} dy={8} />
    <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fill: '#84949a', fontSize: 10 }} />
    <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fill: '#84949a', fontSize: 10 }} />
    <Tooltip contentStyle={tooltipStyle} />
    <Bar yAxisId="left" dataKey="irradiance" fill="#d8b968" radius={[4, 4, 0, 0]} barSize={14} />
    <Line yAxisId="right" dataKey="output" type="monotone" stroke="#75dfa0" strokeWidth={2.5} dot={{ r: 3, fill: '#75dfa0' }} />
  </ComposedChart></ResponsiveContainer>
}

function SectionHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: React.ReactNode }) {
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
  const [dailyData, setDailyData] = useState<{ DATE: string; AC_POWER: number; DC_POWER: number }[]>([])
  const history = useMemo(() => result ? [result].filter((row) => `${row.type} ${row.createdAt} ${row.power}`.toLowerCase().includes(query.toLowerCase())) : [], [result, query])
  useEffect(() => {
  fetch('http://127.0.0.1:8000/daily-summary')
    .then((response) => {
      if (!response.ok) throw new Error('Failed to fetch daily data')
      return response.json()
    })
    .then((data) => { console.log('Daily API data:', data); setDailyData(data) })
    .catch((error) => console.error(error))
}, [])
  async function predict() {
    const irradiance = Number(inputs.irradiance), ambient = Number(inputs.ambient), module = Number(inputs.module)
    if (!inputs.irradiance || !inputs.ambient || !inputs.module || irradiance < 0 || irradiance > 1400 || ambient < -50 || ambient > 80 || module < -50 || module > 110) {
      setStatus('Enter valid values within the ranges shown for all three parameters.')
      return
    }
    const apiUrl = process.env.NEXT_PUBLIC_SOLAR_API_URL
    if (!apiUrl) { setStatus('Prediction service is not connected. Configure NEXT_PUBLIC_SOLAR_API_URL to connect your FastAPI model. No estimate was generated.'); setResult(null); return }
    setLoading(true); setStatus('')
    try {
      const response = await fetch(`${apiUrl.replace(/\/$/, '')}/predict`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
       body: JSON.stringify({irradiation: irradiance,ambient_temperature: ambient,module_temperature: module,prediction_type: predictionType,}),
      })
      if (!response.ok) throw new Error(`Prediction service returned ${response.status}`)
      const payload = await response.json()
      const power = payload.predicted_power
      if (typeof power !== 'number' || !Number.isFinite(power)) throw new Error('The prediction service returned an invalid response.')
      setResult({ id: crypto.randomUUID(), createdAt: new Date().toLocaleString(), irradiance, ambient, module, type: predictionType, power })
      setStatus('Prediction received from your connected model.')
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Could not connect to the prediction service.'); setResult(null) }
    finally { setLoading(false) }
  }

  function clearInputs() { setInputs({ irradiance: '', ambient: '', module: '' }); setStatus(''); setResult(null) }

  return <div className="app-shell">
    <aside className={`sidebar ${collapsed ? 'is-collapsed' : ''} ${mobileNav ? 'mobile-open' : ''}`}>
      <div className="brand-row"><div className="brand-mark"><Sun size={21} strokeWidth={2.4} /></div>{!collapsed && <div className="brand-name">solar<span>vision</span><small>ENERGY INTELLIGENCE</small></div>}<button className="sidebar-toggle" aria-label="Collapse sidebar" onClick={() => setCollapsed(!collapsed)}><PanelLeftClose size={16} /></button></div>
      <div className="workspace-switch"><div className="workspace-dot" />{!collapsed && <><div><b>Northstar Energy</b><small>Enterprise workspace</small></div><ChevronsUpDown size={15} className="workspace-chevron" /></>}</div>
      <div className="nav-label">WORKSPACE</div>
      <nav className="main-nav" aria-label="Main navigation">{navItems.map(({ name, icon: Icon }) => <button key={name} className={`nav-item ${active === name ? 'active' : ''}`} onClick={() => { setActive(name); setMobileNav(false) }} title={collapsed ? name : undefined}><Icon size={18} /><span>{name}</span>{name === 'Prediction History' && !collapsed && <span className="nav-count">{result ? 1 : 0}</span>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="system-status"><span className="status-dot" /><div><b>{collapsed ? '' : 'System operational'}</b>{!collapsed && <small>All sensors connected</small>}</div></div><button className="nav-item settings-link"><Settings2 size={18} /><span>Settings</span></button><div className="user-profile"><div className="avatar">JD</div>{!collapsed && <div><b>Jordan Davis</b><small>Energy analyst</small></div>}{!collapsed && <MoreHorizontal size={17} />}</div></div>
    </aside>
    {mobileNav && <button aria-label="Close navigation" className="mobile-scrim" onClick={() => setMobileNav(false)} />}
    <main className="main-content">
      <header className="topbar"><button className="mobile-menu" aria-label="Open navigation" onClick={() => setMobileNav(true)}><Menu size={19} /></button><div className="breadcrumbs"><span>Workspace</span><ChevronRight size={14} /><b>{active}</b></div><div className="top-actions"><div className="live-indicator"><span /> LIVE DATA</div><button className="icon-button" aria-label="Notifications"><Bell size={17} /><i /></button><div className="top-avatar">JD</div></div></header>
      <div className="page-wrap">
        {active === 'Overview' && <>
          <SectionHeading eyebrow="MONDAY, OCTOBER 21, 2024" title="Good morning, Jordan" description="Here&apos;s what&apos;s happening across your solar network today." action={<button className="primary-button" onClick={() => setActive('Power Prediction')}><Plus size={16} /> New prediction</button>} />
          <div className="metrics-grid"><MetricCard title="Total predictions" value="1,284" change="12.8%" icon={Activity} /><MetricCard title="Avg. AC power" value="6,704.83" unit="kW" icon={Zap} tone="blue" /><MetricCard title="Avg. DC power" value="68,560.02" unit="kW" icon={Gauge} tone="gold" /><MetricCard title="Solar irradiance" value="0.23" unit="Dataset scale" icon={Sun} /></div>
          <div className="chart-grid overview-charts"><section className="panel chart-panel"><div className="panel-heading"><div><h2>Power generation</h2><p>AC and DC output over the last 7 days</p></div><button className="select-button" onClick={() => setRange(range === '7 days' ? '30 days' : '7 days')}>{range}<ChevronDown size={14} /></button></div><div className="chart-legend"><span><i className="legend-dot ac-dot" /> AC power</span><span><i className="legend-dot dc-dot" /> DC power</span></div><div className="trend-chart"><TrendChart detailed data={dailyData} /></div></section>
            <section className="panel activity-panel"><div className="panel-heading"><div><h2>Recent activity</h2><p>Latest model predictions</p></div><button className="text-button" onClick={() => setActive('Prediction History')}>View all <ChevronRight size={14} /></button></div><div className="activity-list">{demoActivity.map((row) => <div className="activity-row" key={`${row.label}-${row.time}`}><div className="activity-icon"><row.icon size={15} /></div><div className="activity-info"><b>{row.label}</b><span>{row.type} power prediction · {row.time}</span></div><strong>{row.power}</strong></div>)}</div><div className="demo-note"><span className="note-dot" /> Sample activity · Demo data</div></section></div>
          <section className="panel insight-banner"><div className="insight-icon"><Sparkles size={19} /></div><div><b>Solar conditions are favorable</b><p>Irradiance is 4.1% above your weekly average. Your network is operating efficiently.</p></div><button onClick={() => setActive('Analytics Dashboard')}>Explore analytics <ChevronRight size={15} /></button></section>
        </>}
        {active === 'Power Prediction' && <>
          <SectionHeading eyebrow="MODEL WORKSPACE" title="Power prediction" description="Configure the conditions and send them to your connected model." />
          <div className="prediction-layout"><section className="panel prediction-form"><div className="panel-heading form-heading"><div><h2>Environmental parameters</h2><p>Provide the latest conditions for your solar array.</p></div><span className="required-label">ALL FIELDS REQUIRED</span></div>
            <div className="field-grid">{([{ key: 'irradiance', label: 'Solar irradiance', unit: 'Dataset value', min: 0, max: 1.22, icon: Sun, hint: 'Range: 0–1.22 (dataset scale)' }, { key: 'ambient', label: 'Ambient temperature', unit: '°C', min: -50, max: 80, icon: Thermometer, hint: 'Range: −50–80 °C' }, { key: 'module', label: 'Module temperature', unit: '°C', min: -50, max: 110, icon: CloudSun, hint: 'Range: −50–110 °C' }] as const).map(({ key, label, unit, min, max, icon: Icon, hint }) => <label className="field" key={key}><span>{label}</span><div className="input-shell"><Icon size={16} /><input type="number" min={min} max={max} step="any" value={inputs[key]} onChange={(event) => setInputs({ ...inputs, [key]: event.target.value })} placeholder="0.00" aria-label={label} /><span>{unit}</span></div><small>{hint}</small></label>)}</div>
            <div className="type-selector"><div><b>Prediction output</b><span>Choose the output your model should return.</span></div><div className="segmented"><button className={predictionType === 'AC' ? 'selected' : ''} onClick={() => setPredictionType('AC')}><Zap size={14} /> AC power</button><button className={predictionType === 'DC' ? 'selected' : ''} onClick={() => setPredictionType('DC')}><Sun size={14} /> DC power</button></div></div>
            {status && <div className={`status-message ${result ? 'success' : 'warning'}`} role="status"><span>{result ? '✓' : 'i'}</span>{status}</div>}
            <div className="form-actions"><button className="secondary-button" onClick={clearInputs}>Clear all</button><button className="primary-button" onClick={predict} disabled={loading}>{loading ? <><span className="button-spinner" /> Connecting…</> : <><Zap size={16} /> Predict power <ArrowDownRight size={15} /></>}</button></div>
          </section><section className="panel result-panel"><div className="result-kicker"><div className="result-icon"><Zap size={18} /></div><span>{result ? 'MODEL PREDICTION' : 'PREDICTION RESULT'}</span></div>{result ? <><div className="result-value">{result.power.toFixed(2)}<small>kW</small></div><div className="result-tag"><span /> {result.type} power · model response</div><div className="result-divider" /><div className="result-details"><div><span>Irradiance</span><b>{result.irradiance} W/m²</b></div><div><span>Ambient temp.</span><b>{result.ambient} °C</b></div><div><span>Module temp.</span><b>{result.module} °C</b></div><div><span>Predicted at</span><b>{result.createdAt}</b></div></div></> : <div className="result-empty"><div className="empty-sun"><Sun size={26} /></div><h3>Your model output<br />will appear here</h3><p>Enter your parameters and connect your FastAPI model to generate a real prediction.</p><div className="empty-visual"><div className="visual-line" /><span className="visual-sun"><Sun size={18} /></span><div className="visual-ground" /><div className="visual-panel"><i /><i /><i /><i /><i /><i /></div></div></div>}<div className="model-status"><span className="status-dot offline" /><div><b>Model endpoint</b><small>{process.env.NEXT_PUBLIC_SOLAR_API_URL ? 'Endpoint configured' : 'Not connected · FastAPI'}</small></div><button aria-label="Model endpoint info"><CircleHelp size={15} /></button></div></section></div>
        </>}
        {active === 'Analytics Dashboard' && <>
          <SectionHeading eyebrow="PERFORMANCE INTELLIGENCE" title="Analytics dashboard" description="Explore generation patterns across your solar network." action={<label className="range-select"><SlidersHorizontal size={14} /><select value={range} onChange={(e) => setRange(e.target.value)}><option>7 days</option><option>30 days</option><option>90 days</option></select><ChevronDown size={13} /></label>} />
          <div className="analytics-stats"><MetricCard title="Energy generated" value="2,847" unit="kWh" change="10.2%" icon={Zap} /><MetricCard title="Avg. irradiance" value="0.23" unit="Dataset scale" icon={Sun} tone="gold" /><MetricCard title="Module temperature" value="38.4" unit="°C" change="2.3%" icon={Thermometer} tone="blue" /></div>
          <div className="chart-grid analytics-charts"><section className="panel chart-panel wide-chart"><div className="panel-heading"><div><h2>Daily power generation</h2><p>AC and DC output · demo dataset</p></div><div className="chart-legend"><span><i className="legend-dot ac-dot" /> AC</span><span><i className="legend-dot dc-dot" /> DC</span></div></div><div className="trend-chart tall"><TrendChart detailed data={dailyData} /></div></section><section className="panel chart-panel"><div className="panel-heading"><div><h2>Irradiance vs output</h2><p>Generation by time of day</p></div></div><div className="trend-chart tall"><IrradianceChart /></div><div className="chart-footnote"><i className="legend-dot gold-dot" /> Irradiance <i className="legend-dot ac-dot" /> Power index</div></section></div>
          <div className="chart-grid lower-charts"><section className="panel chart-panel"><div className="panel-heading"><div><h2>Temperature impact</h2><p>Output trend by module temperature</p></div></div><div className="temperature-bars">{[{ t: '20°', v: 47 }, { t: '25°', v: 61 }, { t: '30°', v: 72 }, { t: '35°', v: 68 }, { t: '40°', v: 54 }, { t: '45°', v: 39 }].map((x) => <div key={x.t}><span className="bar-value">{x.v}</span><div className="temp-bar" style={{ height: `${x.v}%` }} /><small>{x.t}</small></div>)}</div></section><section className="panel chart-panel distribution"><div className="panel-heading"><div><h2>Prediction distribution</h2><p>By output type · demo dataset</p></div></div><div className="distribution-body"><div className="donut"><div className="donut-inner"><b>1,284</b><span>Total</span></div></div><div className="distribution-legend"><div><i className="legend-dot ac-dot" /><span>AC predictions</span><b>62%</b></div><div><i className="legend-dot dc-dot" /><span>DC predictions</span><b>38%</b></div></div></div></section></div><p className="demo-disclaimer"><i /> Charts use illustrative sample data for demonstration and do not represent live model predictions.</p>
        </>}
        {active === 'Prediction History' && <>
          <SectionHeading eyebrow="MODEL ACTIVITY" title="Prediction history" description="Review predictions generated by your connected model." action={<button className="secondary-button" disabled={!history.length}><Download size={15} /> Export</button>} />
          <section className="panel history-panel"><div className="history-toolbar"><div className="search-box"><Search size={16} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search predictions..." aria-label="Search predictions" /></div><button className="secondary-button filter-button" onClick={() => setSortNewest(!sortNewest)}><SlidersHorizontal size={15} /> {sortNewest ? 'Newest first' : 'Oldest first'}<ChevronDown size={14} /></button></div>
            <div className="table-scroll"><table><thead><tr><th><button onClick={() => setSortNewest(!sortNewest)}>Date &amp; time <ChevronDown size={12} /></button></th><th>Irradiance</th><th>Ambient temp.</th><th>Module temp.</th><th>Type</th><th>Predicted power</th><th /></tr></thead><tbody>{history.length ? history.map((row) => <tr key={row.id}><td>{row.createdAt}</td><td>{row.irradiance} (dataset scale)</td><td>{row.ambient} °C</td><td>{row.module} °C</td><td><span className="type-pill">{row.type}</span></td><td className="power-cell">{row.power.toFixed(2)} kW</td><td><button className="row-more" aria-label="View prediction details" onClick={() => setActive('Power Prediction')}><MoreHorizontal size={17} /></button></td></tr>) : <tr><td colSpan={7}><div className="table-empty"><div><Clock3 size={21} /></div><b>No predictions yet</b><span>Predictions from your connected model will appear here.</span><button className="text-button" onClick={() => setActive('Power Prediction')}>Create a prediction <ChevronRight size={14} /></button></div></td></tr>}</tbody></table></div><div className="table-footer"><span>Showing {history.length} of {history.length} predictions</span><div><button disabled aria-label="Previous page"><ChevronLeft size={15} /></button><button disabled aria-label="Next page"><ChevronRight size={15} /></button></div></div></section>
        </>}
        {active === 'About Project' && <>
          <SectionHeading eyebrow="PROJECT OVERVIEW" title="About SolarVision" description="Turning environmental signals into actionable solar intelligence." />
          <section className="about-hero panel"><div className="about-mark"><Sun size={28} /></div><div><div className="eyebrow">SOLAR POWER GENERATION PREDICTION</div><h2>Smarter forecasts.<br /><span>Cleaner energy.</span></h2><p>SolarVision is a solar power generation prediction system designed to estimate AC and DC output from key environmental and panel conditions using a Random Forest Regressor.</p></div><div className="about-sun-art"><div className="sun-disc" /><div className="solar-array"><i /><i /><i /><i /><i /><i /></div></div></section>
          <div className="about-grid"><section className="panel about-card"><div className="about-card-icon"><Activity size={18} /></div><h3>Prediction workflow</h3><p>Provide solar irradiance, ambient temperature, and module temperature. The trained model processes these inputs and returns an AC or DC power estimate through a Python FastAPI endpoint.</p><div className="workflow"><span>Environmental inputs</span><ChevronRight size={14} /><span>Random Forest</span><ChevronRight size={14} /><span>Power output</span></div></section><section className="panel about-card"><div className="about-card-icon green"><Leaf size={18} /></div><h3>Technology stack</h3><p>Built with established tools for data science and a responsive, accessible analytics interface.</p><div className="tech-tags">{['Python', 'Pandas', 'NumPy', 'Scikit-learn', 'Random Forest', 'React', 'TypeScript', 'Tailwind CSS', 'Recharts'].map((tech) => <span key={tech}>{tech}</span>)}</div></section></div>
          <div className="about-note"><div><CircleHelp size={17} /></div><p><b>Model integration status</b><br />This interface is ready to connect to a Python FastAPI backend. Until an endpoint is configured, no predictions are fabricated or displayed.</p></div>
        </>}
        <footer className="page-footer"><span>© 2024 SolarVision Analytics</span><span><span className="footer-dot" /> All systems operational</span><span>Built for a brighter grid <Sun size={13} /></span></footer>
      </div>
    </main>
  </div>
}
