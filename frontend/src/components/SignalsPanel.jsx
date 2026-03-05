export default function SignalsPanel({ signals }) {
  if (!signals) return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {[...Array(5)].map((_, i) => <div key={i} className="skeleton" style={{ height: 56, borderRadius: 12 }} />)}
    </div>
  )

  const overall = signals.overall
  const overallMeta = {
    'FORTE COMPRA': { color: 'var(--green)',  bg: 'var(--green-dim)',  label: '↑↑ Forte Compra' },
    'COMPRA':       { color: 'var(--green)',  bg: 'var(--green-dim)',  label: '↑ Compra'        },
    'NEUTRO':       { color: 'var(--yellow)', bg: 'var(--yellow-dim)', label: '→ Neutro'        },
    'VENDA':        { color: 'var(--red)',    bg: 'var(--red-dim)',    label: '↓ Venda'         },
    'FORTE VENDA':  { color: 'var(--red)',    bg: 'var(--red-dim)',    label: '↓↓ Forte Venda'  },
  }[overall] || { color: 'var(--text-2)', bg: 'var(--bg-elevated)', label: overall }

  const sigMeta = {
    COMPRA: { color: 'var(--green)',  bg: 'var(--green-dim)',  border: 'rgba(5,177,105,0.2)',  dot: '#05b169' },
    VENDA:  { color: 'var(--red)',    bg: 'var(--red-dim)',    border: 'rgba(244,67,59,0.2)',   dot: '#f4433b' },
    NEUTRO: { color: 'var(--yellow)', bg: 'var(--yellow-dim)', border: 'rgba(245,166,35,0.2)', dot: '#f5a623' },
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

      {/* Overall */}
      <div style={{
        padding: '22px 24px', borderRadius: 16,
        background: overallMeta.bg,
        border: `1px solid ${overallMeta.color}33`,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div>
          <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 6 }}>
            Sinal Consolidado
          </p>
          <p style={{ fontSize: 26, fontWeight: 800, color: overallMeta.color, letterSpacing: '-0.5px' }}>
            {overallMeta.label}
          </p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{ fontSize: 13, color: 'var(--green)', fontWeight: 600 }}>↑ {signals.buys} compra</p>
          <p style={{ fontSize: 13, color: 'var(--red)',   fontWeight: 600, marginTop: 4 }}>↓ {signals.sells} venda</p>
        </div>
      </div>

      {/* Individual */}
      <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
        Por Indicador
      </p>
      {signals.signals?.map(([indicator, sig, detail], i) => {
        const meta = sigMeta[sig] || sigMeta.NEUTRO
        return (
          <div key={i} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '14px 18px', borderRadius: 12,
            background: meta.bg, border: `1px solid ${meta.border}`,
            animation: `fadeUp 0.4s ${i * 0.05}s cubic-bezier(0.16,1,0.3,1) both`,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: meta.dot, flexShrink: 0 }} />
              <div>
                <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-1)' }}>{indicator}</p>
                <p style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>{detail}</p>
              </div>
            </div>
            <span className="badge" style={{
              background: meta.bg, color: meta.color,
              border: `1px solid ${meta.border}`, fontSize: 12,
            }}>
              {sig}
            </span>
          </div>
        )
      })}
    </div>
  )
}
