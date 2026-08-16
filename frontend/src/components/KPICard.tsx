interface Props {
  label: string
  value: string | number
  unit?: string
  icon?: string
  riskClass?: string
  sub?: string        // subtitle below value (e.g. "Simulated estimate")
  sublabel?: string   // second subtitle (e.g. "vs. conventional cooling")
  savings?: boolean   // green accent for savings KPIs
}

export default function KPICard({ label, value, unit, icon, riskClass, sub, sublabel, savings }: Props) {
  return (
    <div className={`kpi-card${riskClass ? ` ${riskClass}` : ''}${savings ? ' kpi-savings' : ''}`}>
      {icon && <div className="kpi-icon">{icon}</div>}
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">
        {value}
        {unit && <span className="kpi-unit">{unit}</span>}
      </div>
      {sub     && <div className="kpi-sub">{sub}</div>}
      {sublabel && <div className="kpi-sublabel">{sublabel}</div>}
    </div>
  )
}
