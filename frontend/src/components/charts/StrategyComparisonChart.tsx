import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, Legend, Tooltip,
} from 'recharts'

const STRATEGIES = [
  { name: 'Conv. Air',    thermal: 55, energy: 50, water: 95 },
  { name: 'Hi-Eff Air',  thermal: 72, energy: 70, water: 90 },
  { name: 'Liquid',      thermal: 95, energy: 60, water: 40 },
  { name: 'Hybrid',      thermal: 88, energy: 75, water: 65 },
  { name: 'Low-Water',   thermal: 68, energy: 65, water: 98 },
]

// Pivot to RadarChart format
const METRICS = ['Thermal Eff.', 'Energy Eff.', 'Water Eff.']
const COLOURS  = ['#00d2ff', '#a78bfa', '#f97316', '#22c55e', '#f59e0b']

const chartData = METRICS.map(metric => {
  const row: Record<string, string | number> = { metric }
  STRATEGIES.forEach(s => {
    const val = metric === 'Thermal Eff.' ? s.thermal
             : metric === 'Energy Eff.'  ? s.energy
             :                             s.water
    row[s.name] = val
  })
  return row
})

export default function StrategyComparisonChart() {
  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">Cooling Strategy Comparison</span>
        <span className="badge badge-purple" style={{ fontSize: '0.6rem' }}>Simulated</span>
      </div>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={chartData} margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
            <PolarGrid stroke="rgba(255,255,255,0.08)" />
            <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fill: '#8aafcc' }} />
            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9, fill: '#4a7a9b' }} />
            <Tooltip
              contentStyle={{ background: '#0f1e35', border: '1px solid rgba(0,210,255,0.2)', borderRadius: 8, fontSize: 12 }}
              labelStyle={{ color: '#8aafcc' }}
            />
            <Legend wrapperStyle={{ fontSize: 11, color: '#8aafcc' }} />
            {STRATEGIES.map((s, i) => (
              <Radar key={s.name} name={s.name} dataKey={s.name}
                stroke={COLOURS[i]} fill={COLOURS[i]} fillOpacity={0.08} strokeWidth={2} />
            ))}
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
