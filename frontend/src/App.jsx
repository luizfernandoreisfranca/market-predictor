import { useState, useEffect, useCallback } from 'react'
import { api } from './api'
import Sidebar from './components/Sidebar'
import MetricCard from './components/MetricCard'
import { PriceChart, MACDChart, RSIChart, VolumeChart } from './components/Charts'
import SignalsPanel from './components/SignalsPanel'
import PredictionPanel from './components/PredictionPanel'

const PERIODS = [
  { label: '3M', days: 90  },
  { label: '6M', days: 180 },
  { label: '1A', days: 365 },
  { label: '2A', days: 730 },
]

const TABS = [
  { id: 'chart',   label: 'Análise Técnica' },
  { id: 'signals', label: 'Sinais'          },
  { id: 'ml',      label: 'ML Predict'      },
  { id: 'data',    label: 'Dados'           },
]

export default function App() {
  const [assets, setAssets]           = useState(null)
  const [assetType, setAssetType]     = useState('B3 (Brasil)')
  const [ticker, setTicker]           = useState('PETR4')
  const [period, setPeriod]           = useState(365)
  const [activeTab, setActiveTab]     = useState('chart')

  const [quote, setQuote]             = useState(null)
  const [chart, setChart]             = useState(null)
  const [signals, setSignals]         = useState(null)
  const [prediction, setPrediction]   = useState(null)
  const [predLoading, setPredLoading] = useState(false)
  const [loading, setLoading]         = useState(false)
  const [error, setError]             = useState(null)

  useEffect(() => { api.assets().then(setAssets).catch(() => {}) }, [])

  const loadData = useCallback(async () => {
    setLoading(true); setError(null)
    setQuote(null); setChart(null); setSignals(null); setPrediction(null)
    try {
      const [q, c, s] = await Promise.all([
        api.quote(assetType, ticker, period),
        api.chart(assetType, ticker, period),
        api.signals(assetType, ticker),
      ])
      setQuote(q); setChart(c); setSignals(s)
    } catch {
      setError('Erro de conexão. Verifique se o backend está rodando na porta 8000.')
    } finally { setLoading(false) }
  }, [assetType, ticker, period])

  useEffect(() => { loadData() }, [loadData])

  const handleAssetTypeChange = (type) => {
    setAssetType(type)
    const first = Object.keys(assets?.[type] || {})[0]
    if (first) setTicker(first)
  }

  const handlePredict = async () => {
    setPredLoading(true)
    try { setPrediction(await api.predict(assetType, ticker)) }
    catch { alert('Erro ao treinar modelo.') }
    finally { setPredLoading(false) }
  }

  const fmt    = (v, d = 2) => v != null ? Number(v).toFixed(d) : null
  const fmtPct = v => v != null ? `${v > 0 ? '+' : ''}${Number(v).toFixed(2)}%` : null
  const pctColor = v => v > 0 ? 'var(--green)' : v < 0 ? 'var(--red)' : 'var(--yellow)'

  const assetName = assets?.[assetType]?.[ticker] || ticker

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar
        activeTab={activeTab} onTabChange={setActiveTab}
        assets={assets} assetType={assetType} ticker={ticker}
        onAssetTypeChange={handleAssetTypeChange} onTickerChange={setTicker}
      />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>

        {/* Header */}
        <header style={{
          height: 64, padding: '0 28px',
          borderBottom: '1px solid var(--border)',
          background: 'rgba(17,19,24,0.85)',
          backdropFilter: 'blur(16px)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          position: 'sticky', top: 0, zIndex: 50, flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                <h1 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-1)', letterSpacing: '-0.5px' }}>
                  {assetName}
                </h1>
                <span className="badge badge-blue" style={{ fontSize: 11 }}>{ticker}</span>
              </div>
              {quote && (
                <p style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 1 }}>
                  {quote.from} → {quote.to} · {quote.records} registros
                </p>
              )}
            </div>
            {quote && (
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginLeft: 8 }}>
                <span style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-1)', letterSpacing: '-0.5px' }}>
                  {fmt(quote.price, 4)}
                </span>
                <span style={{ fontSize: 14, fontWeight: 600, color: pctColor(quote.change_pct) }}>
                  {fmtPct(quote.change_pct)}
                </span>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {PERIODS.map(p => (
              <button key={p.days} className={`btn btn-ghost ${period === p.days ? 'active' : ''}`}
                onClick={() => setPeriod(p.days)}
                style={{ padding: '6px 12px', fontSize: 13, borderRadius: 8 }}>
                {p.label}
              </button>
            ))}
            {loading && <div className="spinner" style={{ marginLeft: 8 }} />}
          </div>
        </header>

        {/* Error */}
        {error && (
          <div style={{
            margin: '16px 28px 0',
            padding: '12px 16px', borderRadius: 12,
            background: 'var(--red-dim)', border: '1px solid rgba(244,67,59,0.3)',
          }}>
            <p style={{ fontSize: 13, color: 'var(--red)', fontWeight: 500 }}>⚠️ {error}</p>
          </div>
        )}

        {/* Content */}
        <main style={{ flex: 1, padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* KPIs */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12 }}>
            <MetricCard label="Preço Atual"
              value={quote ? fmt(quote.price, 4) : null}
              sub={quote ? fmtPct(quote.change_pct) : null}
              subColor={quote ? pctColor(quote.change_pct) : null}
              delay={0} accent />
            <MetricCard label="Semana"
              value={quote ? fmtPct(quote.week_pct) : null}
              subColor={quote ? pctColor(quote.week_pct) : null}
              delay={1} />
            <MetricCard label="Mês"
              value={quote ? fmtPct(quote.month_pct) : null}
              subColor={quote ? pctColor(quote.month_pct) : null}
              delay={2} />
            <MetricCard label="RSI (14)"
              value={quote ? fmt(quote.rsi, 1) : null}
              sub={quote ? (quote.rsi < 30 ? 'Sobrevendido' : quote.rsi > 70 ? 'Sobrecomprado' : 'Neutro') : null}
              subColor={quote ? (quote.rsi < 30 ? 'var(--green)' : quote.rsi > 70 ? 'var(--red)' : 'var(--yellow)') : null}
              delay={3} />
            <MetricCard label="Volatilidade 7d"
              value={quote ? `${fmt(quote.volatility_7d)}%` : null}
              delay={4} />
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: 4, borderBottom: '1px solid var(--border)', paddingBottom: 0 }}>
            {TABS.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
                padding: '10px 18px', background: 'transparent', border: 'none',
                cursor: 'pointer', fontSize: 14, fontWeight: 500,
                color: activeTab === tab.id ? 'var(--text-1)' : 'var(--text-3)',
                borderBottom: `2px solid ${activeTab === tab.id ? 'var(--blue-500)' : 'transparent'}`,
                marginBottom: -1, transition: 'all 0.15s',
                fontFamily: "'Plus Jakarta Sans', sans-serif",
              }}
              onMouseEnter={e => { if (activeTab !== tab.id) e.currentTarget.style.color = 'var(--text-2)' }}
              onMouseLeave={e => { if (activeTab !== tab.id) e.currentTarget.style.color = 'var(--text-3)' }}>
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div style={{ display: 'grid', gridTemplateColumns: activeTab === 'chart' ? '1fr 320px' : '1fr', gap: 16, flex: 1 }}>

            {/* Main panel */}
            <div className="card fade-up" style={{ padding: '24px' }}>

              {activeTab === 'chart' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div>
                    <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 14 }}>
                      Preço · SMA · Bollinger Bands
                    </p>
                    <PriceChart data={chart} />
                  </div>
                  <div className="divider" />
                  <div>
                    <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 12 }}>
                      MACD
                    </p>
                    <MACDChart data={chart} />
                  </div>
                  <div className="divider" />
                  <div>
                    <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 12 }}>
                      RSI — Força Relativa
                    </p>
                    <RSIChart data={chart} />
                  </div>
                  <div className="divider" />
                  <div>
                    <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 12 }}>
                      Volume
                    </p>
                    <VolumeChart data={chart} />
                  </div>
                </div>
              )}

              {activeTab === 'signals' && <SignalsPanel signals={signals} />}
              {activeTab === 'ml'      && <PredictionPanel prediction={prediction} onPredict={handlePredict} loading={predLoading} />}

              {activeTab === 'data' && (
                <div>
                  <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 16 }}>
                    Últimos 50 registros
                  </p>
                  {chart ? (
                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                        <thead>
                          <tr>{['Data','Fechamento','Máxima','Mínima','Volume','RSI','MACD'].map(h => (
                            <th key={h} style={{
                              color: 'var(--text-3)', padding: '8px 12px', textAlign: 'left',
                              borderBottom: '1px solid var(--border)', fontSize: 11,
                              fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px',
                            }}>{h}</th>
                          ))}</tr>
                        </thead>
                        <tbody>
                          {chart.dates.slice(-50).reverse().map((d, i) => {
                            const idx = chart.dates.length - 1 - i
                            return (
                              <tr key={d} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.1s', cursor: 'default' }}
                                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-elevated)'}
                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                {[d, chart.close[idx]?.toFixed(2), chart.high[idx]?.toFixed(2),
                                  chart.low[idx]?.toFixed(2), chart.volume[idx]?.toLocaleString(),
                                  chart.rsi[idx]?.toFixed(1), chart.macd[idx]?.toFixed(4)
                                ].map((v, j) => (
                                  <td key={j} style={{
                                    padding: '9px 12px',
                                    color: j === 0 ? 'var(--text-3)' : 'var(--text-1)',
                                    fontWeight: j === 1 ? 600 : 400,
                                  }}>{v ?? '—'}</td>
                                ))}
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {[...Array(8)].map((_, i) => <div key={i} className="skeleton" style={{ height: 36 }} />)}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right sidebar — only on chart tab */}
            {activeTab === 'chart' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

                {/* Indicadores */}
                <div className="card fade-up-2" style={{ padding: '20px' }}>
                  <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 16 }}>
                    Indicadores
                  </p>
                  {quote ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                      {[
                        ['SMA 14',    fmt(quote.sma_14, 4),  'var(--yellow)'],
                        ['SMA 50',    fmt(quote.sma_50, 4),  '#a855f7'     ],
                        ['MACD',      fmt(quote.macd, 4),    'var(--green)'],
                        ['Bollinger', fmt(quote.bb_pct, 3),  'var(--blue-300)'],
                        ['Estoc. K',  fmt(quote.stoch_k, 1), 'var(--text-1)'],
                      ].map(([lbl, val, color], i) => (
                        <div key={lbl} style={{
                          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                          padding: '11px 0',
                          borderBottom: i < 4 ? '1px solid var(--border)' : 'none',
                        }}>
                          <p style={{ fontSize: 13, color: 'var(--text-2)', fontWeight: 500 }}>{lbl}</p>
                          <p style={{ fontSize: 14, color, fontWeight: 700 }}>{val}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {[...Array(5)].map((_, i) => <div key={i} className="skeleton" style={{ height: 22 }} />)}
                    </div>
                  )}
                </div>

                {/* Sinal rápido */}
                {signals && (() => {
                  const meta = {
                    'FORTE COMPRA': { c: 'var(--green)',  bg: 'var(--green-dim)',  b: 'rgba(5,177,105,0.2)'  },
                    'COMPRA':       { c: 'var(--green)',  bg: 'var(--green-dim)',  b: 'rgba(5,177,105,0.2)'  },
                    'NEUTRO':       { c: 'var(--yellow)', bg: 'var(--yellow-dim)', b: 'rgba(245,166,35,0.2)' },
                    'VENDA':        { c: 'var(--red)',    bg: 'var(--red-dim)',    b: 'rgba(244,67,59,0.2)'  },
                    'FORTE VENDA':  { c: 'var(--red)',    bg: 'var(--red-dim)',    b: 'rgba(244,67,59,0.2)'  },
                  }[signals.overall] || { c: 'var(--text-2)', bg: 'var(--bg-elevated)', b: 'var(--border)' }
                  return (
                    <div className="card fade-up-3" style={{
                      padding: '20px', textAlign: 'center',
                      background: meta.bg, borderColor: meta.b,
                    }}>
                      <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 10 }}>
                        Sinal de Mercado
                      </p>
                      <p style={{ fontSize: 20, fontWeight: 800, color: meta.c, letterSpacing: '-0.5px' }}>
                        {signals.overall}
                      </p>
                      <p style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 8 }}>
                        ↑ {signals.buys} compra · ↓ {signals.sells} venda
                      </p>
                    </div>
                  )
                })()}

                {/* About */}
                <div className="card fade-up-4" style={{ padding: '18px 20px' }}>
                  <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 10 }}>
                    Sobre
                  </p>
                  <p style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.7 }}>
                    Análise técnica e ML para ações (B3, NYSE) e criptomoedas.
                  </p>
                  <p style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 10 }}>
                    ⚠️ Fins educacionais.
                  </p>
                </div>
              </div>
            )}
          </div>
        </main>

        {/* Footer */}
        <footer style={{ padding: '14px 28px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <p style={{ fontSize: 12, color: 'var(--text-3)' }}>Market Predictor · FastAPI + React</p>
          <p style={{ fontSize: 12, color: 'var(--text-3)' }}>{new Date().toLocaleString('pt-BR')}</p>
        </footer>
      </div>
    </div>
  )
}
