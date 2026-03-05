# 📈 Market Predictor — Web App

> Aplicação web completa de análise e previsão de preços de **ações (B3 & NYSE/NASDAQ)** e **criptomoedas**, com dashboard React e API FastAPI com Machine Learning.

![FastAPI](https://img.shields.io/badge/FastAPI-0.110-009688?logo=fastapi)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)
![scikit-learn](https://img.shields.io/badge/scikit--learn-1.3-F7931E?logo=scikit-learn)
![Railway](https://img.shields.io/badge/Deploy-Railway-0B0D0E?logo=railway)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel)

---

## 🏗️ Arquitetura

```
market-predictor-web/
├── backend/                 ← FastAPI (Python)
│   ├── main.py              ← API REST com endpoints de cotação, sinais e ML
│   ├── data_loader.py       ← Coleta via yfinance (B3, NYSE, Cripto)
│   ├── features.py          ← 30+ indicadores técnicos (RSI, MACD, Bollinger...)
│   ├── model.py             ← Treinamento e previsão com scikit-learn
│   ├── requirements.txt
│   └── Procfile             ← Railway deploy
│
└── frontend/                ← React + Recharts
    ├── src/
    │   ├── App.jsx           ← Dashboard principal
    │   ├── api.js            ← Serviço HTTP para a API
    │   └── components/
    │       ├── Charts.jsx        ← Gráficos (Preço, MACD, RSI, Volume)
    │       ├── SignalsPanel.jsx  ← Painel de sinais de compra/venda
    │       ├── PredictionPanel.jsx ← Resultado do modelo ML
    │       └── MetricCard.jsx    ← Cards de KPIs
    └── package.json
```

---

## 🚀 Executar Localmente

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Linux/Mac
.venv\Scripts\activate      # Windows

pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

API disponível em: [http://localhost:8000](http://localhost:8000)  
Docs interativos: [http://localhost:8000/docs](http://localhost:8000/docs)

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend em: [http://localhost:5173](http://localhost:5173)

---

## ☁️ Deploy Gratuito

### 1. Backend → Railway

1. Acesse [railway.app](https://railway.app) e faça login com GitHub
2. Clique em **New Project → Deploy from GitHub Repo**
3. Selecione o repositório e a pasta `backend/`
4. O Railway detecta o `Procfile` automaticamente
5. Copie a URL gerada (ex: `https://market-predictor-api.up.railway.app`)

### 2. Frontend → Vercel

1. Acesse [vercel.com](https://vercel.com) e faça login com GitHub
2. Clique em **New Project → Import Git Repository**
3. Selecione o repositório e defina **Root Directory** como `frontend/`
4. Adicione a variável de ambiente:
   ```
   VITE_API_URL=https://sua-api.up.railway.app
   ```
5. Clique em **Deploy**

---

## 🔌 Endpoints da API

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/` | Health check |
| GET | `/assets` | Lista todos os ativos por mercado |
| GET | `/quote/{asset_type}/{ticker}` | Cotação + indicadores atuais |
| GET | `/chart/{asset_type}/{ticker}?days=365` | Série histórica para gráficos |
| GET | `/signals/{asset_type}/{ticker}` | Sinais de compra/venda |
| GET | `/predict/{asset_type}/{ticker}` | Treina modelo e retorna previsão ML |

**Exemplo:**
```bash
curl http://localhost:8000/quote/B3%20(Brasil)/PETR4
curl http://localhost:8000/signals/Criptomoedas/BTC-USD
curl http://localhost:8000/predict/NYSE%2FNASDAQ%20(EUA)/AAPL
```

---

## 📊 Funcionalidades

| Feature | Detalhe |
|---|---|
| 🌍 Multi-mercado | B3 (Brasil), NYSE/NASDAQ (EUA), Criptomoedas |
| 📈 Gráficos interativos | Preço + Bollinger + SMA · MACD · RSI · Volume |
| 🔔 Sinais automáticos | 5 indicadores → sinal consolidado |
| 🤖 Modelo ML | Random Forest · Gradient Boosting · Logistic Regression |
| ✅ Validação temporal | `TimeSeriesSplit` sem data leakage |
| 🎯 Previsão | Probabilidade de alta/baixa no próximo período |
| 📥 Cache | Respostas cacheadas em memória no backend |

---

## ⚠️ Disclaimer

Este projeto tem fins **exclusivamente educacionais**. Nenhuma análise ou previsão constitui recomendação de investimento. Mercados financeiros envolvem riscos e resultados passados não garantem retornos futuros.

---

## 📄 Licença

MIT License
