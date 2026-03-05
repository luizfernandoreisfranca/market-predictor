import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

export default function PredictionPanel({ prediction, onPredict, loading }) {
  const pred = prediction
  const isUp = pred?.prediction?.direction?.includes('SOBE')
  const dirColor = isUp ? 'var(--green)' : 'var(--red)'
  const dirBg    = isUp ? 'var(--green-dim)' : 'var(--red-dim)'
  const dirBorder = isUp ? 'rgba(5,177,105,0.25)' : 'rgba(244,67,59,0.25)'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

      <button className="btn btn-primary" onClick={onPredict} disabled={loading}
        style={{ width: '100%', padding: '13px 0', fontSize: 14, borderRadius: 12 }}>
        {loading
          ? <><div className="spinner" /><span>Treinando modelos...</span></>
          : <><span>🤖</span><span>Treinar Modelo & Prever</span></>
        }
      </button>

      {!pred && !loading && (
        <div style={{
          textAlign: 'center', padding: '40px 24px',
          borderRadius: 16, border: '1px dashed var(--border-md)',
          background: 'var(--bg-elevated)',
        }}>
          <p style={{ fontSize: 32, marginBottom: 12 }}>🤖</p>
          <p style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-1)', marginBottom: 6 }}>Pronto para analisar</p>
          <p style={{ fontSize: 13, color: 'var(--text-3)' }}>Clique acima para treinar o modelo e gerar previsões</p>
        </div>
      )}

      {pred && (
        <>
          {/* Direction */}
          <div style={{
            padding: '24px', borderRadius: 16,
            background: dirBg, border: `1px solid ${dirBorder}`,
            textAlign: 'center',
          }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 10 }}>
              Próximo Período
            </p>
            <p style={{ fontSize: 36, fontWeight: 800, color: dirColor, letterSpacing: '-1px', marginBottom: 6 }}>
              {pred.prediction.direction}
            </p>
            <p style={{ fontSize: 13, color: 'var(--text-2)' }}>
              Confiança: <strong style={{ color: dirColor }}>{pred.prediction.confidence.toFixed(1)}%</strong>
            </p>

            {/* Prob bar */}
            <div style={{ margin: '16px 0 8px', height: 8, borderRadius: 999, overflow: 'hidden', background: 'var(--red-dim)', border: '1px solid var(--border)' }}>
              <div style={{
                width: `${pred.prediction.prob_up * 100}%`,
                height: '100%', background: 'var(--green)',
                borderRadius: 999, transition: 'width 0.8s cubic-bezier(0.16,1,0.3,1)',
              }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 12, color: 'var(--green)', fontWeight: 600 }}>↑ {(pred.prediction.prob_up*100).toFixed(1)}%</span>
              <span style={{ fontSize: 12, color: 'var(--red)',   fontWeight: 600 }}>↓ {(pred.prediction.prob_down*100).toFixed(1)}%</span>
            </div>
          </div>

          {/* Model comparison */}
          <div>
            <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 12 }}>
              Comparação de Modelos
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {pred.model_comparison.map((m, i) => (
                <div key={m.name} className={m.is_best ? 'card' : ''} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '12px 14px', borderRadius: 12,
                  background: m.is_best ? 'var(--blue-dim)' : 'var(--bg-elevated)',
                  border: `1px solid ${m.is_best ? 'var(--border-blue)' : 'var(--border)'}`,
                  animation: `fadeUp 0.4s ${i * 0.07}s cubic-bezier(0.16,1,0.3,1) both`,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {m.is_best && <span style={{ fontSize: 14 }}>🥇</span>}
                    <div>
                      <p style={{ fontSize: 13, fontWeight: 600, color: m.is_best ? 'var(--blue-300)' : 'var(--text-1)' }}>
                        {m.name}
                      </p>
                      {m.is_best && <p style={{ fontSize: 11, color: 'var(--text-3)' }}>Melhor modelo</p>}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 16 }}>
                    {[['AUC', m.auc], ['Acc', m.accuracy], ['F1', m.f1]].map(([lbl, val]) => (
                      <div key={lbl} style={{ textAlign: 'right' }}>
                        <p style={{ fontSize: 13, fontWeight: 700, color: m.is_best ? 'var(--blue-300)' : 'var(--text-1)' }}>
                          {val.toFixed(3)}
                        </p>
                        <p style={{ fontSize: 10, color: 'var(--text-3)' }}>{lbl}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Feature importance */}
          {pred.top_features?.length > 0 && (
            <div>
              <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 12 }}>
                Features Mais Importantes
              </p>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={pred.top_features.slice(0,8)} layout="vertical"
                  margin={{ top: 0, right: 12, left: 8, bottom: 0 }}>
                  <XAxis type="number" tick={{ fill: 'var(--text-3)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="feature" tick={{ fill: 'var(--text-2)', fontSize: 11 }} width={105} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-md)', borderRadius: 10, fontSize: 12 }} />
                  <Bar dataKey="importance" name="Importância" radius={[0,6,6,0]}>
                    {pred.top_features.slice(0,8).map((_, i) => (
                      <Cell key={i} fill={`hsl(${220 + i * 8}, 80%, ${60 - i * 3}%)`} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          <p style={{ fontSize: 11, color: 'var(--text-3)', textAlign: 'center' }}>
            ⚠️ Apenas para fins educacionais. Não é recomendação de investimento.
          </p>
        </>
      )}
    </div>
  )
}
