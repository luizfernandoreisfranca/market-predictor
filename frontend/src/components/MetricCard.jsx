export default function MetricCard({ label, value, sub, subColor, delay = 0, accent = false }) {
  return (
    <div className={`card card-interactive fade-up-${delay + 1}`} style={{ padding: '20px 22px' }}>
      <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 10 }}>
        {label}
      </p>
      {value != null ? (
        <p style={{
          fontSize: 24, fontWeight: 800,
          color: accent ? 'var(--blue-300)' : 'var(--text-1)',
          lineHeight: 1.1, letterSpacing: '-0.5px',
          animation: 'countUp 0.4s cubic-bezier(0.16,1,0.3,1) both',
        }}>
          {value}
        </p>
      ) : (
        <div className="skeleton" style={{ height: 30, width: '75%' }} />
      )}
      {sub && (
        <p style={{ fontSize: 13, fontWeight: 500, color: subColor || 'var(--text-2)', marginTop: 6 }}>
          {sub}
        </p>
      )}
    </div>
  )
}
