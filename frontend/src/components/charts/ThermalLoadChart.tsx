import {
  ComposedChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, ReferenceLine,
} from 'recharts'
import type { TelemetryResponse } from '../../api/client'

interface Props { history: TelemetryResponse[] }

export default function ThermalLoadChart({ history }: Props) {
  const data = history.map((h, i) => ({
    t: i + 1,
    temp: h.telemetry.temperature,
    load: h.prediction.predicted_thermal_load,
  }))

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">Thermal Load — Temperature (°C) vs Predicted Load (%)</span>
        <span className="badge badge-cyan" style={{ fontSize: '0.6rem' }}>Live Simulation</span>
      </div>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 5, right: 40, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="t" tick={{ fontSize: 11, fill: '#4a7a9b' }} />

            {/* Left Y-axis: Temperature (°C) */}
            <YAxis
              yAxisId="temp"
              orientation="left"
              tick={{ fontSize: 11, fill: '#00d2ff' }}
              label={{ value: '°C', position: 'insideTopLeft', fill: '#00d2ff', fontSize: 11, dy: 10 }}
              domain={['auto', 'auto']}
            />

            {/* Right Y-axis: Predicted Load (%) */}
            <YAxis
              yAxisId="load"
              orientation="right"
              tick={{ fontSize: 11, fill: '#a78bfa' }}
              label={{ value: '%', position: 'insideTopRight', fill: '#a78bfa', fontSize: 11, dy: 10 }}
              domain={[0, 100]}
            />

            <Tooltip
              contentStyle={{ background: '#0f1e35', border: '1px solid rgba(0,210,255,0.2)', borderRadius: 8, fontSize: 12 }}
              labelStyle={{ color: '#8aafcc' }}
              formatter={(value: number, name: string) =>
                name === 'Temp (°C)'
                  ? [`${value} °C`, 'Temperature']
                  : [`${value} %`, 'Pred. Thermal Load']
              }
            />
            <Legend wrapperStyle={{ fontSize: 12, color: '#8aafcc' }} />

            <ReferenceLine yAxisId="load" y={75} stroke="rgba(249,115,22,0.4)" strokeDasharray="4 2"
              label={{ value: 'High Risk (75%)', fill: '#f97316', fontSize: 10 }} />

            <Line
              yAxisId="temp"
              type="monotone"
              dataKey="temp"
              stroke="#00d2ff"
              strokeWidth={2}
              dot={false}
              name="Temp (°C)"
            />
            <Line
              yAxisId="load"
              type="monotone"
              dataKey="load"
              stroke="#a78bfa"
              strokeWidth={2}
              dot={false}
              name="Pred. Load (%)"
              strokeDasharray="5 3"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
