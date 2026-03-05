import {
  ComposedChart, Line, Bar, XAxis, YAxis, Tooltip,
  CartesianGrid, ResponsiveContainer, ReferenceLine, Legend,
} from 'recharts'

const fmt = (v) => v == null ? '' : v >= 1000 ? `${(v/1000).toFixed(1)}k` : v.toFixed(2)

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'var(--bg-card)', border: '1px solid var(--border)',
      borderRadius: 8, padding: '10px 14px', fontSize: 12,
    }}>
      <p style={{ color: 'var(--text-2)', marginBottom: 6 }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color, marginBottom: 2 }}>
          <span style={{ color: 'var(--text-2)' }}>{p.name}: </span>
          {typeof p.value === 'number' ? p.value.toFixed(4) : p.value}
        </p>
      ))}
    </div>
  )
}

export function PriceChart({ data, showBB = true, showSMA = true }) {
  if (!data?.dates) return <div className="skeleton" style={{ height: 280 }} />

  const chartData = data.dates.map((d, i) => ({
    date: d,
    close:     data.close[i],
    sma14:     data.sma_14[i],
    sma50:     data.sma_50[i],
    bb_upper:  data.bb_upper[i],
    bb_lower:  data.bb_lower[i],
    bb_middle: data.bb_middle[i],
  })).filter(d => d.close != null)

  // Sample for perf
  const step = Math.max(1, Math.floor(chartData.length / 200))
  const sampled = chartData.filter((_, i) => i % step === 0)

  return (
    <ResponsiveContainer width="100%" height={280}>
      <ComposedChart data={sampled} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" strokeOpacity={0.5} />
        <XAxis dataKey="date" tick={{ fill: 'var(--text-3)', fontSize: 10 }}
          tickFormatter={d => d?.slice(5)} interval="preserveStartEnd" />
        <YAxis tick={{ fill: 'var(--text-3)', fontSize: 10 }} tickFormatter={fmt}
          domain={['auto','auto']} width={55} />
        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ fontSize: 11, color: 'var(--text-2)' }} />

        {showBB && <>
          <Line dataKey="bb_upper" name="BB Superior" stroke="#334155" strokeWidth={1}
            dot={false} strokeDasharray="3 3" legendType="none" />
          <Line dataKey="bb_lower" name="BB Inferior" stroke="#334155" strokeWidth={1}
            dot={false} strokeDasharray="3 3" legendType="none" />
        </>}
        {showSMA && <>
          <Line dataKey="sma14"  name="SMA 14" stroke="#f59e0b" strokeWidth={1.2} dot={false} />
          <Line dataKey="sma50"  name="SMA 50" stroke="#ef4444" strokeWidth={1.2} dot={false} />
        </>}
        <Line dataKey="close" name="Preço" stroke="#3b82f6" strokeWidth={2}
          dot={false} activeDot={{ r: 4, fill: '#3b82f6' }} />
      </ComposedChart>
    </ResponsiveContainer>
  )
}

export function MACDChart({ data }) {
  if (!data?.dates) return <div className="skeleton" style={{ height: 140 }} />

  const chartData = data.dates.map((d, i) => ({
    date: d,
    macd:   data.macd[i],
    signal: data.macd_signal[i],
    hist:   data.macd_hist[i],
  })).filter(d => d.macd != null)

  const step = Math.max(1, Math.floor(chartData.length / 200))
  const sampled = chartData.filter((_, i) => i % step === 0)

  return (
    <ResponsiveContainer width="100%" height={140}>
      <ComposedChart data={sampled} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" strokeOpacity={0.4} />
        <XAxis dataKey="date" tick={{ fill: 'var(--text-3)', fontSize: 10 }}
          tickFormatter={d => d?.slice(5)} interval="preserveStartEnd" />
        <YAxis tick={{ fill: 'var(--text-3)', fontSize: 10 }} width={45} />
        <Tooltip content={<CustomTooltip />} />
        <ReferenceLine y={0} stroke="var(--border)" />
        <Bar dataKey="hist" name="Histograma" fill="#3b82f6" opacity={0.5}
          cell={(entry) => <rect fill={entry.hist >= 0 ? '#10b981' : '#ef4444'} />} />
        <Line dataKey="macd"   name="MACD"   stroke="#10b981" strokeWidth={1.5} dot={false} />
        <Line dataKey="signal" name="Sinal"  stroke="#ef4444" strokeWidth={1.5} dot={false} />
      </ComposedChart>
    </ResponsiveContainer>
  )
}

export function RSIChart({ data }) {
  if (!data?.dates) return <div className="skeleton" style={{ height: 120 }} />

  const chartData = data.dates.map((d, i) => ({
    date: d, rsi: data.rsi[i],
  })).filter(d => d.rsi != null)

  const step = Math.max(1, Math.floor(chartData.length / 200))
  const sampled = chartData.filter((_, i) => i % step === 0)

  return (
    <ResponsiveContainer width="100%" height={120}>
      <ComposedChart data={sampled} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" strokeOpacity={0.4} />
        <XAxis dataKey="date" tick={{ fill: 'var(--text-3)', fontSize: 10 }}
          tickFormatter={d => d?.slice(5)} interval="preserveStartEnd" />
        <YAxis domain={[0, 100]} tick={{ fill: 'var(--text-3)', fontSize: 10 }} width={35} />
        <Tooltip content={<CustomTooltip />} />
        <ReferenceLine y={70} stroke="#ef4444" strokeDasharray="4 2" strokeOpacity={0.6} />
        <ReferenceLine y={30} stroke="#10b981" strokeDasharray="4 2" strokeOpacity={0.6} />
        <Line dataKey="rsi" name="RSI" stroke="#8b5cf6" strokeWidth={1.5} dot={false}
          activeDot={{ r: 3 }} />
      </ComposedChart>
    </ResponsiveContainer>
  )
}

export function VolumeChart({ data }) {
  if (!data?.dates) return <div className="skeleton" style={{ height: 100 }} />

  const chartData = data.dates.map((d, i) => ({
    date: d,
    volume:  data.volume[i],
    returns: data.returns[i],
  })).filter(d => d.volume != null)

  const step = Math.max(1, Math.floor(chartData.length / 200))
  const sampled = chartData.filter((_, i) => i % step === 0)

  return (
    <ResponsiveContainer width="100%" height={100}>
      <ComposedChart data={sampled} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
        <XAxis dataKey="date" tick={{ fill: 'var(--text-3)', fontSize: 10 }}
          tickFormatter={d => d?.slice(5)} interval="preserveStartEnd" />
        <YAxis tick={{ fill: 'var(--text-3)', fontSize: 10 }} tickFormatter={v => `${(v/1e6).toFixed(0)}M`} width={40} />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="volume" name="Volume" radius={[1,1,0,0]}
          fill="#3b82f6" opacity={0.6} />
      </ComposedChart>
    </ResponsiveContainer>
  )
}
