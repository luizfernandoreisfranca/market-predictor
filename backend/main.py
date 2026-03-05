"""
Market Predictor API — FastAPI Backend
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from typing import Optional
import warnings
warnings.filterwarnings("ignore")

from data_loader import load_data, ASSETS
from features import add_indicators, get_signals
from model import train_and_evaluate, predict_next, get_feature_importance

app = FastAPI(
    title="Market Predictor API",
    description="API de previsão de ações e criptomoedas com ML",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Cache simples em memória ──────────────────────────────────────────────────
_cache: dict = {}

def cache_key(ticker, asset_type, days):
    return f"{ticker}:{asset_type}:{days}"

def get_df(ticker: str, asset_type: str, days: int = 730) -> pd.DataFrame:
    key = cache_key(ticker, asset_type, days)
    if key not in _cache:
        raw = load_data(ticker, asset_type, days)
        df  = add_indicators(raw)
        _cache[key] = df
    return _cache[key]


# ── Endpoints ─────────────────────────────────────────────────────────────────

@app.get("/")
def root():
    return {"status": "ok", "message": "Market Predictor API v1.0"}


@app.get("/assets")
def list_assets():
    """Retorna todos os ativos disponíveis organizados por mercado."""
    return ASSETS


@app.get("/quote/{asset_type}/{ticker}")
def get_quote(asset_type: str, ticker: str, days: int = 730):
    """Retorna dados de mercado + indicadores técnicos."""
    try:
        df = get_df(ticker, asset_type, days)
        last = df.iloc[-1]
        prev = df.iloc[-2]
        price_chg = ((last["Close"] - prev["Close"]) / prev["Close"]) * 100
        week_chg  = ((last["Close"] - df.iloc[-6]["Close"])  / df.iloc[-6]["Close"]) * 100  if len(df) > 6  else 0
        month_chg = ((last["Close"] - df.iloc[-22]["Close"]) / df.iloc[-22]["Close"]) * 100 if len(df) > 22 else 0

        return {
            "ticker": ticker,
            "asset_type": asset_type,
            "records": len(df),
            "from": str(df.index[0].date()),
            "to": str(df.index[-1].date()),
            "price": round(float(last["Close"]), 4),
            "change_pct": round(price_chg, 2),
            "week_pct": round(week_chg, 2),
            "month_pct": round(month_chg, 2),
            "rsi": round(float(last["RSI"]), 2),
            "macd": round(float(last["MACD"]), 4),
            "macd_signal": round(float(last["MACD_signal"]), 4),
            "volume": int(last["Volume"]),
            "volatility_7d": round(float(last["Volatility_7d"]) * 100, 2),
            "bb_pct": round(float(last["BB_pct"]), 3),
            "sma_14": round(float(last["SMA_14"]), 4),
            "sma_50": round(float(last["SMA_50"]), 4),
            "stoch_k": round(float(last["Stoch_K"]), 2),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/chart/{asset_type}/{ticker}")
def get_chart(asset_type: str, ticker: str, days: int = 365):
    """Retorna série histórica para renderizar gráficos no frontend."""
    try:
        df = get_df(ticker, asset_type, days)
        recent = df.tail(days)

        def clean(series):
            return [round(float(v), 4) if not np.isnan(v) else None for v in series]

        dates = [str(d.date()) for d in recent.index]
        return {
            "dates":       dates,
            "close":       clean(recent["Close"]),
            "open":        clean(recent["Open"]),
            "high":        clean(recent["High"]),
            "low":         clean(recent["Low"]),
            "volume":      [int(v) for v in recent["Volume"]],
            "sma_14":      clean(recent["SMA_14"]),
            "sma_50":      clean(recent["SMA_50"]),
            "ema_21":      clean(recent["EMA_21"]),
            "bb_upper":    clean(recent["BB_upper"]),
            "bb_lower":    clean(recent["BB_lower"]),
            "bb_middle":   clean(recent["BB_middle"]),
            "rsi":         clean(recent["RSI"]),
            "macd":        clean(recent["MACD"]),
            "macd_signal": clean(recent["MACD_signal"]),
            "macd_hist":   clean(recent["MACD_hist"]),
            "returns":     clean(recent["Returns"]),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/signals/{asset_type}/{ticker}")
def get_signals_endpoint(asset_type: str, ticker: str):
    """Retorna sinais de compra/venda por indicador."""
    try:
        df = get_df(ticker, asset_type)
        signals = get_signals(df)
        return signals
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/predict/{asset_type}/{ticker}")
def predict(asset_type: str, ticker: str):
    """Treina o modelo e retorna previsão + métricas."""
    try:
        df = get_df(ticker, asset_type)
        results = train_and_evaluate(df)
        pred = predict_next(df, results)
        best = results["best"]
        metrics = results[best]["metrics"]
        importance = get_feature_importance(results)

        top_features = []
        if importance is not None:
            for feat, imp in importance.head(10).items():
                top_features.append({"feature": feat, "importance": round(float(imp), 4)})

        model_comparison = []
        for name in [k for k in results if k not in ("best", "X_test", "y_test")]:
            m = results[name]["metrics"]
            model_comparison.append({
                "name": name,
                "auc": round(m["roc_auc"], 4),
                "accuracy": round(m["accuracy"], 4),
                "f1": round(m["f1"], 4),
                "cv_mean": round(m["cv_mean"], 4),
                "cv_std": round(m["cv_std"], 4),
                "is_best": name == best,
            })

        return {
            "ticker": ticker,
            "best_model": best,
            "prediction": {
                "direction": pred["direction"],
                "prob_up": round(pred["prob_up"], 4),
                "prob_down": round(pred["prob_down"], 4),
                "confidence": round(pred["confidence"], 1),
            },
            "metrics": {
                "auc": round(metrics["roc_auc"], 4),
                "accuracy": round(metrics["accuracy"], 4),
                "f1": round(metrics["f1"], 4),
            },
            "model_comparison": model_comparison,
            "top_features": top_features,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
