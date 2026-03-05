import { useState, useEffect, useCallback } from 'react'
import { api } from './api'
import MetricCard from './components/MetricCard'
import { PriceChart, MACDChart, RSIChart, VolumeChart } from './components/Charts'
import SignalsPanel from './components/SignalsPanel'
import PredictionPanel from './components/PredictionPanel'

const PERIOD_OPTIONS = [
  { label: '6M',  days: 180 },
  { label: '1A',  days: 365 },
  { label: '2A',  days: 730 },
  { label: '3A',  days: 1095 },
]

const TABS = ['📊 Análise', '🔔 Sinais', '🤖 ML Predict']

export default function App() {
  const [assets, setAssets]         = useState(null)
  const [assetType, setAssetType]   = useState('B3 (Brasil)')
  const [ticker, setTicker]         = useState('PETR4')
  const [period, setPeriod]         = useState(365)
  const [tab, setTab]               = useState(0)

  const [quote, setQuote]           = useState(null)
  const [chart, setChart]           = useState(null)
  const [signals, setSignals]       = useState(null)
  const [prediction, setPrediction] = useState(null)
  const [predLoading, setPredLoading] = useState(false)

  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState(null)

  // Load asset list
  useEffect(() => {
    api.assets().then(setAssets).catch(() => {})
  }, [])

  // Load market data whenever ticker/period changes
  const loadData = useCallback(async () => {
    setLoading(true)
    setError(null)
    setQuote(null)
    setChart(null)
    setSignals(null)
    setPrediction(null)
    try {
      const [q, c, s] = await Promise.all([
        api.quote(assetType, ticker, period),
        api.chart(assetType, ticker, period),
        api.signals(assetType, ticker),
      ])
      setQuote(q)
      setChart(c)
      setSignals(s)
    } catch (e) {
      setError('Erro ao carregar dados. Verifique se o backend está rodando.')
    } finally {
      setLoading(false)
    }
  }, [assetType, ticker, period])

  useEffect(() => { loadData() }, [loadData])

  // Handle asset type change
  const handleAssetTypeChange = (type) => {
    setAssetType(type)
    const first = Object.keys(assets?.[type] || {})[0]
    if (first) setTicker(first)
  }

  const handlePredict = async () => {
    setPredLoading(true)
    try {
      const p = await api.predict(assetType, ticker)
      setPrediction(p)
    } catch {
      alert('Erro ao treinar modelo.')
    } finally {
      setPredLoading(false)
    }
  }

  const fmt = (v, dec = 2) => v != null ? Number(v).toFixed(dec) : '—'
  const fmtPct = (v) => v != null ? `${v > 0 ? '+' : ''}${Number(v).toFixed(2)}%` : '—'
  const pctColor = (v) => v > 0 ? '#10b981' : v < 0 ? '#ef4444' : 'var(--text-2)'

  const assetName = assets?.[assetType]?.[ticker] || ticker

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <header style={{
        borderBottom: '1px solid var(--border)',
        background: 'rgba(13,20,36,0.8)',
        backdropFilter: 'blur(12px)',
        position: 'sticky', top: 0, zIndex: 100,
        padding: '0 24px',
      }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 56 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 20 }}>📈</span>
            <span className="font-display" style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-1)' }}>
              Market Predictor
            </span>
            <span className="badge badge-blue" style={{ marginLeft: 4 }}>ML</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {/* Asset type */}
            <select value={assetType} onChange={e => handleAssetTypeChange(e.target.value)} style={{ minWidth: 160 }}>
              {Object.keys(assets || { 'B3 (Brasil)': {}, 'NYSE/NASDAQ (EUA)': {}, 'Criptomoedas': {} }).map(k => (
                <option key={k} value={k}>{k}</option>
              ))}
            </select>
            {/* Ticker */}
            <select value={ticker} onChange={e => setTicker(e.target.value)} style={{ minWidth: 140 }}>
              {Object.entries(assets?.[assetType] || {}).map(([k, v]) => (
                <option key={k} value={k}>{k} — {v}</option>
              ))}
            </select>
            {/* Period */}
            <div style={{ display: 'flex', gap: 4 }}>
              {PERIOD_OPTIONS.map(p => (
                <button key={p.days} className={`btn btn-ghost ${period === p.days ? 'active' : ''}`}
                  onClick={() => setPeriod(p.days)}
                  style={{ padding: '5px 10px', fontSize: 12 }}>
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* ── Main ───────────────────────────────────────────────────────── */}
      <main style={{ flex: 1, maxWidth: 1280, margin: '0 auto', width: '100%', padding: '24px 24px' }}>

        {error && (
          <div style={{
            background: 'var(--red-dim)', border: '1px solid #ef44444d',
            borderRadius: 10, padding: '12px 16px', marginBottom: 20,
            color: '#fca5a5', fontSize: 13,
          }}>
            ⚠️ {error}
          </div>
        )}

        {/* Title */}
        <div className="fade-up" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
            <h1 className="font-display" style={{ fontSize: 28, fontWeight: 800, color: 'var(--text-1)' }}>
              {assetName}
            </h1>
            <span className="font-mono" style={{ fontSize: 14, color: 'var(--text-3)' }}>{ticker}</span>
            {quote && (
              <span style={{ color: pctColor(quote.change_pct), fontSize: 14, fontWeight: 600 }}>
                {fmtPct(quote.change_pct)} hoje
              </span>
            )}
          </div>
          {quote && (
            <p style={{ color: 'var(--text-3)', fontSize: 12, marginTop: 4 }}>
              {quote.from} → {quote.to} · {quote.records} registros
            </p>
          )}
        </div>

        {/* KPIs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12, marginBottom: 24 }}>
          <MetricCard label="Preço Atual" value={quote ? fmt(quote.price, 4) : null}
            sub={quote ? fmtPct(quote.change_pct) : null}
            color={quote?.change_pct >= 0 ? 'green' : 'red'} delay={0} />
          <MetricCard label="Semana" value={quote ? fmtPct(quote.week_pct) : null}
            color={quote?.week_pct >= 0 ? 'green' : 'red'} delay={1} />
          <MetricCard label="Mês" value={quote ? fmtPct(quote.month_pct) : null}
            color={quote?.month_pct >= 0 ? 'green' : 'red'} delay={2} />
          <MetricCard label="RSI (14)" value={quote ? fmt(quote.rsi, 1) : null}
            sub={quote ? (quote.rsi < 30 ? 'Sobrevendido' : quote.rsi > 70 ? 'Sobrecomprado' : 'Neutro') : null}
            color={quote ? (quote.rsi < 30 ? 'green' : quote.rsi > 70 ? 'red' : 'yellow') : 'blue'} delay={3} />
          <MetricCard label="Volatilidade 7d" value={quote ? `${fmt(quote.volatility_7d)}%` : null}
            color="purple" delay={4} />
        </div>

        {/* Tabs + Content */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 16, alignItems: 'start' }}>

          {/* Left: chart area */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="tab-list" style={{ width: 'fit-content' }}>
              {TABS.map((t, i) => (
                <button key={i} className={`tab-btn ${tab === i ? 'active' : ''}`} onClick={() => setTab(i)}>
                  {t}
                </button>
              ))}
            </div>

            <div className="card" style={{ padding: '20px' }}>
              {tab === 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div>
                    <p style={{ color: 'var(--text-3)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.7px', marginBottom: 10 }}>
                      Preço · SMA · Bollinger Bands
                    </p>
                    <PriceChart data={chart} />
                  </div>
                  <div style={{ height: 1, background: 'var(--border)' }} />
                  <div>
                    <p style={{ color: 'var(--text-3)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.7px', marginBottom: 10 }}>
                      MACD
                    </p>
                    <MACDChart data={chart} />
                  </div>
                  <div style={{ height: 1, background: 'var(--border)' }} />
                  <div>
                    <p style={{ color: 'var(--text-3)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.7px', marginBottom: 10 }}>
                      RSI · Sobrecomprado/Sobrevendido
                    </p>
                    <RSIChart data={chart} />
                  </div>
                  <div style={{ height: 1, background: 'var(--border)' }} />
                  <div>
                    <p style={{ color: 'var(--text-3)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.7px', marginBottom: 10 }}>
                      Volume
                    </p>
                    <VolumeChart data={chart} />
                  </div>
                </div>
              )}
              {tab === 1 && <SignalsPanel signals={signals} />}
              {tab === 2 && (
                <PredictionPanel
                  prediction={prediction}
                  onPredict={handlePredict}
                  loading={predLoading}
                />
              )}
            </div>
          </div>

          {/* Right: info sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {/* Indicadores rápidos */}
            <div className="card" style={{ padding: '16px 20px' }}>
              <p style={{ color: 'var(--text-3)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 14 }}>
                Indicadores
              </p>
              {quote ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {[
                    ['SMA 14',    fmt(quote.sma_14, 4)],
                    ['SMA 50',    fmt(quote.sma_50, 4)],
                    ['MACD',      fmt(quote.macd, 4)],
                    ['BB %',      fmt(quote.bb_pct, 3)],
                    ['Estoc. K',  fmt(quote.stoch_k, 1)],
                  ].map(([label, val]) => (
                    <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <p style={{ color: 'var(--text-3)', fontSize: 12 }}>{label}</p>
                      <p className="font-mono" style={{ color: 'var(--text-1)', fontSize: 12 }}>{val}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="skeleton" style={{ height: 18, borderRadius: 4 }} />
                  ))}
                </div>
              )}
            </div>

            {/* Sinal rápido */}
            {signals && (
              <div className="card" style={{ padding: '16px 20px' }}>
                <p style={{ color: 'var(--text-3)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 12 }}>
                  Sinal Rápido
                </p>
                {(() => {
                  const c = { 'FORTE COMPRA': '#10b981', 'COMPRA': '#34d399', 'NEUTRO': '#f59e0b', 'VENDA': '#f87171', 'FORTE VENDA': '#ef4444' }[signals.overall] || '#8b9bbf'
                  return (
                    <div style={{ textAlign: 'center' }}>
                      <p className="font-display" style={{ fontSize: 22, fontWeight: 800, color: c }}>{signals.overall}</p>
                      <p style={{ color: 'var(--text-3)', fontSize: 12, marginTop: 6 }}>
                        🟢 {signals.buys} compra · 🔴 {signals.sells} venda
                      </p>
                    </div>
                  )
                })()}
              </div>
            )}

            {/* About */}
            <div className="card" style={{ padding: '16px 20px' }}>
              <p style={{ color: 'var(--text-3)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 10 }}>
                Sobre
              </p>
              <p style={{ color: 'var(--text-2)', fontSize: 12, lineHeight: 1.6 }}>
                Dashboard de análise técnica e ML para ações (B3, NYSE) e criptomoedas.
              </p>
              <p style={{ color: 'var(--text-3)', fontSize: 11, marginTop: 10, lineHeight: 1.6 }}>
                ⚠️ Fins educacionais. Não é recomendação de investimento.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border)', padding: '16px 24px', textAlign: 'center' }}>
        <p style={{ color: 'var(--text-3)', fontSize: 12 }}>
          Market Predictor · FastAPI + React · Dados via Yahoo Finance
        </p>
      </footer>
    </div>
  )
}
