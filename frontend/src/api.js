// API base URL — troque pela URL do Railway após o deploy
const BASE_URL = import.meta.env.VITE_API_URL || '/api'

async function apiFetch(path) {
  const res = await fetch(`${BASE_URL}${path}`)
  if (!res.ok) throw new Error(`API error: ${res.status}`)
  return res.json()
}

export const api = {
  assets:  ()                              => apiFetch('/assets'),
  quote:   (assetType, ticker, days=730)   => apiFetch(`/quote/${encodeURIComponent(assetType)}/${ticker}?days=${days}`),
  chart:   (assetType, ticker, days=365)   => apiFetch(`/chart/${encodeURIComponent(assetType)}/${ticker}?days=${days}`),
  signals: (assetType, ticker)             => apiFetch(`/signals/${encodeURIComponent(assetType)}/${ticker}`),
  predict: (assetType, ticker)             => apiFetch(`/predict/${encodeURIComponent(assetType)}/${ticker}`),
}
