import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

export default function PredictionPanel({ prediction, onPredict, loading }) {
  const pred = prediction

  const directionColor = pred?.prediction?.direction?.includes('SOBE') ? '#10b981' : '#ef4444'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Trigger button */}
      <button className="btn btn-primary" onClick={onPredict} disabled={loading}
        style={{ width: '100%', justifyContent: 'center', gap: 8, padding: '11px 0' }}>
        {loading ? (
          <><div className="spinner" /><span>Treinando modelos...</span></>
        ) : (
          <><span>🤖</span><span>Treinar Modelo & Prever</span></>
        )}
      </button>

      {!pred && !loading && (
        <div style={{ color: 'var(--text-3)', fontSize: 13, textAlign: 'center', padding: '20px 0' }}>
          Clique acima para treinar o modelo e obter a previsão.
        </div>
      )}

      {pred && (
        <>
          {/* Prediction result */}
          <div style={{
            padding: '20px', borderRadius: 10,
            background: `${directionColor}10`,
            border: `1px solid ${directionColor}30`,
            textAlign: 'center',
          }}>
            <p style={{ color: 'var(--text-3)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 8 }}>
              Previsão — Próximo Período
            </p>
            <p className="font-display" style={{ fontSize: 28, fontWeight: 800, color: directionColor }}>
              {pred.prediction.direction}
            </p>
            <p style={{ color: 'var(--text-2)', fontSize: 13, marginTop: 6 }}>
              Confiança: <strong style={{ color: directionColor }}>{pred.prediction.confidence.toFixed(1)}%</strong>
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 24, marginTop: 12 }}>
              <div>
                <p style={{ color: '#10b981', fontSize: 18, fontWeight: 700 }}>{(pred.prediction.prob_up * 100).toFixed(1)}%</p>
                <p style={{ color: 'var(--text-3)', fontSize: 11 }}>Prob. Subir</p>
              </div>
              <div>
                <p style={{ color: '#ef4444', fontSize: 18, fontWeight: 700 }}>{(pred.prediction.prob_down * 100).toFixed(1)}%</p>
                <p style={{ color: 'var(--text-3)', fontSize: 11 }}>Prob. Cair</p>
              </div>
            </div>
          </div>

          {/* Model comparison */}
          <div>
            <p style={{ color: 'var(--text-2)', fontSize: 12, fontWeight: 600, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
              Comparação de Modelos
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {pred.model_comparison.map((m) => (
                <div key={m.name} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '8px 12px', borderRadius: 8,
                  background: m.is_best ? 'rgba(59,130,246,0.1)' : 'var(--bg-surface)',
                  border: `1px solid ${m.is_best ? 'rgba(59,130,246,0.3)' : 'var(--border)'}`,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {m.is_best && <span style={{ fontSize: 12 }}>🥇</span>}
                    <p style={{ color: 'var(--text-1)', fontSize: 12, fontWeight: m.is_best ? 600 : 400 }}>{m.name}</p>
                  </div>
                  <div style={{ display: 'flex', gap: 16 }}>
                    {[['AUC', m.auc], ['Acc', m.accuracy], ['F1', m.f1]].map(([label, val]) => (
                      <div key={label} style={{ textAlign: 'right' }}>
                        <p className="font-mono" style={{ color: 'var(--text-1)', fontSize: 12 }}>{val.toFixed(3)}</p>
                        <p style={{ color: 'var(--text-3)', fontSize: 10 }}>{label}</p>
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
              <p style={{ color: 'var(--text-2)', fontSize: 12, fontWeight: 600, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                Top Features
              </p>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={pred.top_features.slice(0,8)} layout="vertical"
                  margin={{ top: 0, right: 10, left: 10, bottom: 0 }}>
                  <XAxis type="number" tick={{ fill: 'var(--text-3)', fontSize: 10 }} />
                  <YAxis type="category" dataKey="feature" tick={{ fill: 'var(--text-2)', fontSize: 10 }} width={100} />
                  <Tooltip
                    contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
                    labelStyle={{ color: 'var(--text-1)' }}
                  />
                  <Bar dataKey="importance" name="Importância" radius={[0,3,3,0]}>
                    {pred.top_features.slice(0,8).map((_, i) => (
                      <Cell key={i} fill={`hsl(${210 + i * 8}, 70%, ${60 - i * 3}%)`} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          <p style={{ color: 'var(--text-3)', fontSize: 11, textAlign: 'center' }}>
            ⚠️ Apenas para fins educacionais. Não é recomendação de investimento.
          </p>
        </>
      )}
    </div>
  )
}
