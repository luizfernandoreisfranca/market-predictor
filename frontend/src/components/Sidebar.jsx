import { useState } from 'react'

const NAV = [
  { id: 'chart',   emoji: '📊', label: 'Análise'     },
  { id: 'signals', emoji: '🔔', label: 'Sinais'      },
  { id: 'ml',      emoji: '🤖', label: 'ML Predict'  },
  { id: 'data',    emoji: '📋', label: 'Dados'       },
]

export default function Sidebar({ activeTab, onTabChange, assets, assetType, ticker, onAssetTypeChange, onTickerChange }) {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside className="slide-left" style={{
      width: collapsed ? 68 : 232,
      minHeight: '100vh',
      background: 'var(--bg-surface)',
      borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column',
      transition: 'width 0.3s cubic-bezier(0.16,1,0.3,1)',
      flexShrink: 0,
    }}>

      {/* Logo */}
      <div style={{
        height: 64,
        padding: collapsed ? '0 16px' : '0 20px',
        display: 'flex', alignItems: 'center',
        justifyContent: collapsed ? 'center' : 'space-between',
        borderBottom: '1px solid var(--border)',
      }}>
        {!collapsed && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              background: 'var(--blue-500)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 16, boxShadow: 'var(--shadow-blue)',
            }}>📈</div>
            <div>
              <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-1)', lineHeight: 1.2 }}>Market</p>
              <p style={{ fontSize: 11, color: 'var(--text-3)', fontWeight: 500 }}>Predictor</p>
            </div>
          </div>
        )}
        {collapsed && (
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'var(--blue-500)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 18, boxShadow: 'var(--shadow-blue)',
          }}>📈</div>
        )}
        {!collapsed && (
          <button onClick={() => setCollapsed(true)} style={{
            background: 'transparent', border: 'none',
            color: 'var(--text-3)', cursor: 'pointer', fontSize: 16, padding: 4,
            borderRadius: 6, transition: 'all 0.15s',
          }}>‹</button>
        )}
      </div>

      {/* Expand button when collapsed */}
      {collapsed && (
        <button onClick={() => setCollapsed(false)} style={{
          margin: '12px auto 0', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          width: 36, height: 28, borderRadius: 6,
          background: 'var(--bg-elevated)', border: '1px solid var(--border)',
          color: 'var(--text-3)', cursor: 'pointer', fontSize: 13,
          transition: 'all 0.15s',
        }}>›</button>
      )}

      {/* Asset pickers */}
      {!collapsed && (
        <div style={{ padding: '16px 14px', borderBottom: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.7px', marginBottom: 2 }}>
            Ativo
          </p>
          <select value={assetType} onChange={e => onAssetTypeChange(e.target.value)} style={{ width: '100%', fontSize: 12 }}>
            {Object.keys(assets || {}).map(k => <option key={k} value={k}>{k}</option>)}
          </select>
          <select value={ticker} onChange={e => onTickerChange(e.target.value)} style={{ width: '100%', fontSize: 12 }}>
            {Object.entries(assets?.[assetType] || {}).map(([k, v]) => (
              <option key={k} value={k}>{k} — {v}</option>
            ))}
          </select>
        </div>
      )}

      {/* Nav */}
      <nav style={{ flex: 1, padding: '12px 10px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {!collapsed && (
          <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.7px', padding: '4px 8px', marginBottom: 4 }}>
            Menu
          </p>
        )}
        {NAV.map(item => {
          const isActive = activeTab === item.id
          return (
            <button key={item.id} onClick={() => onTabChange(item.id)} style={{
              display: 'flex', alignItems: 'center',
              gap: collapsed ? 0 : 10,
              justifyContent: collapsed ? 'center' : 'flex-start',
              padding: collapsed ? '10px 0' : '10px 12px',
              borderRadius: 10, border: 'none', cursor: 'pointer',
              background: isActive ? 'var(--blue-dim)' : 'transparent',
              color: isActive ? 'var(--blue-300)' : 'var(--text-2)',
              fontSize: 14, fontWeight: isActive ? 600 : 500,
              transition: 'all 0.15s', width: '100%',
              fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
            onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'var(--bg-elevated)' }}
            onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent' }}>
              <span style={{ fontSize: 16, flexShrink: 0 }}>{item.emoji}</span>
              {!collapsed && <span>{item.label}</span>}
              {isActive && !collapsed && (
                <div style={{ marginLeft: 'auto', width: 6, height: 6, borderRadius: '50%', background: 'var(--blue-400)' }} />
              )}
            </button>
          )
        })}
      </nav>

      {/* Status */}
      {!collapsed && (
        <div style={{ padding: '14px 16px', borderTop: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div className="pulse-dot" style={{ background: 'var(--green)' }} />
            <span style={{ fontSize: 12, color: 'var(--text-2)', fontWeight: 500 }}>Sistema online</span>
          </div>
          <p style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 4 }}>localhost:8000</p>
        </div>
      )}
    </aside>
  )
}
