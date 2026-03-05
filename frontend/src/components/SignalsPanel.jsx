export default function SignalsPanel({ signals }) {
  if (!signals) return (
    <div style={{ display: 'grid', gap: 8 }}>
      {[...Array(5)].map((_, i) => (
        <div key={i} className="skeleton" style={{ height: 44, borderRadius: 8 }} />
      ))}
    </div>
  )

  const overall = signals.overall
  const overallColor = {
    'FORTE COMPRA': '#10b981',
    'COMPRA':       '#34d399',
    'NEUTRO':       '#f59e0b',
    'VENDA':        '#f87171',
    'FORTE VENDA':  '#ef4444',
  }[overall] || '#8b9bbf'

  const sigColor = { COMPRA: '#10b981', VENDA: '#ef4444', NEUTRO: '#f59e0b' }
  const sigBg    = { COMPRA: 'rgba(16,185,129,0.08)', VENDA: 'rgba(239,68,68,0.08)', NEUTRO: 'rgba(245,158,11,0.08)' }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Overall */}
      <div style={{
        padding: '16px 20px', borderRadius: 10,
        background: `${overallColor}12`,
        border: `1px solid ${overallColor}30`,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div>
          <p style={{ color: 'var(--text-3)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 4 }}>
            Sinal Geral
          </p>
          <p className="font-display" style={{ fontSize: 20, fontWeight: 700, color: overallColor }}>
            {overall}
          </p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{ color: '#10b981', fontSize: 13 }}>🟢 {signals.buys} compra</p>
          <p style={{ color: '#ef4444', fontSize: 13 }}>🔴 {signals.sells} venda</p>
        </div>
      </div>

      {/* Individual signals */}
      {signals.signals?.map(([indicator, sig, detail], i) => (
        <div key={i} style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '10px 14px', borderRadius: 8,
          background: sigBg[sig] || 'transparent',
          border: `1px solid ${sigColor[sig] || '#1e2d4a'}20`,
        }}>
          <div>
            <p style={{ color: 'var(--text-1)', fontWeight: 500, fontSize: 13 }}>{indicator}</p>
            <p style={{ color: 'var(--text-3)', fontSize: 11, marginTop: 2 }}>{detail}</p>
          </div>
          <span className="badge" style={{
            background: `${sigColor[sig]}15`,
            color: sigColor[sig] || 'var(--text-2)',
            fontSize: 11, fontWeight: 700, letterSpacing: '0.5px',
          }}>
            {sig}
          </span>
        </div>
      ))}
    </div>
  )
}
