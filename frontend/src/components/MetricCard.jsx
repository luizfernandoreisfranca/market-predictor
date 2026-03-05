export default function MetricCard({ label, value, sub, color = 'blue', delay = 0 }) {
  const colorMap = {
    blue:   '#3b82f6',
    green:  '#10b981',
    red:    '#ef4444',
    yellow: '#f59e0b',
    purple: '#8b5cf6',
  }
  const c = colorMap[color] || colorMap.blue

  return (
    <div className={`card fade-up-${delay + 1}`} style={{ padding: '16px 20px' }}>
      <p style={{ color: 'var(--text-3)', fontSize: 11, fontWeight: 600, letterSpacing: '0.8px', textTransform: 'uppercase', marginBottom: 6 }}>
        {label}
      </p>
      <p className="font-mono" style={{ fontSize: 22, fontWeight: 500, color: c, lineHeight: 1.2 }}>
        {value ?? <span className="skeleton" style={{ display:'inline-block', width: 80, height: 22 }} />}
      </p>
      {sub && (
        <p style={{ color: 'var(--text-2)', fontSize: 12, marginTop: 4 }}>{sub}</p>
      )}
    </div>
  )
}
