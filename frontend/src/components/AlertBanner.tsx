type Risk = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'

const CONFIG: Record<Risk, { cls: string; icon: string; title: string }> = {
  LOW:      { cls: 'low',      icon: '✓', title: 'System Normal' },
  MEDIUM:   { cls: 'medium',   icon: '⚠', title: 'Attention Required' },
  HIGH:     { cls: 'high',     icon: '▲', title: 'Thermal Warning' },
  CRITICAL: { cls: 'critical', icon: '!', title: 'Critical Alert' },
}

interface Props {
  level: Risk
  explanation: string
}

export default function AlertBanner({ level, explanation }: Props) {
  const { cls, icon, title } = CONFIG[level]
  return (
    <div className={`alert-bar ${cls}`}>
      <span className="alert-icon">{icon}</span>
      <div className="alert-text">
        <span className="alert-title">{level} — {title}:&nbsp;</span>
        <span className="alert-msg">{explanation}</span>
      </div>
    </div>
  )
}
