import {
  ComposedChart, AreaChart, Line, Bar, Area, XAxis, YAxis,
  Tooltip, CartesianGrid, ResponsiveContainer, ReferenceLine,
} from 'recharts'

const CB_Tooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'var(--bg-elevated)',
      border: '1px solid var(--border-md)',
      borderRadius: 12, padding: '12px 16px',
      fontSize: 12, boxShadow: 'var(--shadow-lg)',
    }}>
      <p style={{ color: 'var(--text-3)', marginBottom: 8, fontWeight: 500 }}>{label}</p>
      {payload.map((p, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: p.color || p.stroke }} />
          <span style={{ color: 'var(--text-2)' }}>{p.name}:</span>
          <span style={{ color: 'var(--text-1)', fontWeight: 600 }}>
            {typeof p.value === 'number' ? p.value.toFixed(4) : p.value}
          </span>
        </div>
      ))}
    </div>
  )
}

const axisStyle = { fill: 'var(--text-3)', fontSize: 11, fontFamily: 'Plus Jakarta Sans' }

function sample(arr, max = 250) {
  const step = Math.max(1, Math.floor(arr.length / max))
  return arr.filter((_, i) => i % step === 0)
}

export function PriceChart({ data }) {
  if (!data?.dates) return <div className="skeleton" style={{ height: 280 }} />

  const raw = data.dates.map((d, i) => ({
    date: d, close: data.close[i],
    sma14: data.sma_14[i], sma50: data.sma_50[i],
    bb_upper: data.bb_upper[i], bb_lower: data.bb_lower[i],
  })).filter(d => d.close != null)

  return (
    <ResponsiveContainer width="100%" height={280}>
      <ComposedChart data={sample(raw)} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="priceGradCB" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor="#1652f0" stopOpacity={0.25} />
            <stop offset="60%"  stopColor="#1652f0" stopOpacity={0.06} />
            <stop offset="100%" stopColor="#1652f0" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="bbGradCB" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor="#5b8fff" stopOpacity={0.06} />
            <stop offset="100%" stopColor="#5b8fff" stopOpacity={0.01} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="var(--border)" strokeDasharray="0" vertical={false} />
        <XAxis dataKey="date" tick={axisStyle} tickFormatter={d => d?.slice(5)}
          interval="preserveStartEnd" axisLine={false} tickLine={false} />
        <YAxis tick={axisStyle} tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(1)}k` : v.toFixed(2)}
          domain={['auto','auto']} width={56} axisLine={false} tickLine={false} />
        <Tooltip content={<CB_Tooltip />} />

        <Area dataKey="bb_upper" stroke="var(--border-md)" fill="url(#bbGradCB)" dot={false} name="BB Sup" strokeWidth={1} strokeDasharray="4 3" legendType="none" />
        <Area dataKey="bb_lower" stroke="var(--border-md)" fill="none" dot={false} name="BB Inf" strokeWidth={1} strokeDasharray="4 3" legendType="none" />
        <Line dataKey="sma14" stroke="var(--yellow)" strokeWidth={1.5} dot={false} name="SMA 14" strokeOpacity={0.7} />
        <Line dataKey="sma50" stroke="#a855f7"       strokeWidth={1.5} dot={false} name="SMA 50" strokeOpacity={0.7} />
        <Area dataKey="close" stroke="var(--blue-400)" fill="url(#priceGradCB)"
          strokeWidth={2.5} dot={false} name="Preço"
          activeDot={{ r: 5, fill: 'var(--blue-400)', stroke: 'var(--bg-card)', strokeWidth: 2 }} />
      </ComposedChart>
    </ResponsiveContainer>
  )
}

export function MACDChart({ data }) {
  if (!data?.dates) return <div className="skeleton" style={{ height: 150 }} />

  const raw = data.dates.map((d, i) => ({
    date: d, macd: data.macd[i], signal: data.macd_signal[i], hist: data.macd_hist[i],
  })).filter(d => d.macd != null)

  return (
    <ResponsiveContainer width="100%" height={150}>
      <ComposedChart data={sample(raw)} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
        <CartesianGrid stroke="var(--border)" vertical={false} />
        <XAxis dataKey="date" tick={axisStyle} tickFormatter={d => d?.slice(5)}
          interval="preserveStartEnd" axisLine={false} tickLine={false} />
        <YAxis tick={axisStyle} width={40} axisLine={false} tickLine={false} />
        <Tooltip content={<CB_Tooltip />} />
        <ReferenceLine y={0} stroke="var(--border-md)" />
        <Bar dataKey="hist" name="Histograma" radius={[2,2,0,0]}
          fill="var(--blue-500)" opacity={0.5} />
        <Line dataKey="macd"   name="MACD"  stroke="var(--green)"  strokeWidth={2} dot={false} />
        <Line dataKey="signal" name="Sinal" stroke="var(--red)"    strokeWidth={2} dot={false} />
      </ComposedChart>
    </ResponsiveContainer>
  )
}

export function RSIChart({ data }) {
  if (!data?.dates) return <div className="skeleton" style={{ height: 130 }} />

  const raw = data.dates.map((d, i) => ({ date: d, rsi: data.rsi[i] })).filter(d => d.rsi != null)

  return (
    <ResponsiveContainer width="100%" height={130}>
      <ComposedChart data={sample(raw)} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="rsiGradCB" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor="#a855f7" stopOpacity={0.2} />
            <stop offset="100%" stopColor="#a855f7" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="var(--border)" vertical={false} />
        <XAxis dataKey="date" tick={axisStyle} tickFormatter={d => d?.slice(5)}
          interval="preserveStartEnd" axisLine={false} tickLine={false} />
        <YAxis domain={[0,100]} tick={axisStyle} width={30} axisLine={false} tickLine={false} />
        <Tooltip content={<CB_Tooltip />} />
        <ReferenceLine y={70} stroke="var(--red)"   strokeDasharray="4 3" strokeOpacity={0.6} label={{ value: '70', fill: 'var(--red)',   fontSize: 10, position: 'right' }} />
        <ReferenceLine y={30} stroke="var(--green)" strokeDasharray="4 3" strokeOpacity={0.6} label={{ value: '30', fill: 'var(--green)', fontSize: 10, position: 'right' }} />
        <Area dataKey="rsi" name="RSI" stroke="#a855f7" fill="url(#rsiGradCB)" strokeWidth={2} dot={false} />
      </ComposedChart>
    </ResponsiveContainer>
  )
}

export function VolumeChart({ data }) {
  if (!data?.dates) return <div className="skeleton" style={{ height: 100 }} />

  const raw = data.dates.map((d, i) => ({
    date: d, volume: data.volume[i], ret: data.returns?.[i] ?? 0,
  })).filter(d => d.volume != null)

  return (
    <ResponsiveContainer width="100%" height={100}>
      <ComposedChart data={sample(raw)} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
        <XAxis dataKey="date" tick={axisStyle} tickFormatter={d => d?.slice(5)}
          interval="preserveStartEnd" axisLine={false} tickLine={false} />
        <YAxis tick={axisStyle} tickFormatter={v => `${(v/1e6).toFixed(0)}M`} width={36} axisLine={false} tickLine={false} />
        <Tooltip content={<CB_Tooltip />} />
        <Bar dataKey="volume" name="Volume" radius={[2,2,0,0]} fill="var(--blue-500)" opacity={0.5} />
      </ComposedChart>
    </ResponsiveContainer>
  )
}
