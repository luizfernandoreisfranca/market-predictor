"""
Módulo de coleta de dados — Ações (B3 / NYSE) e Criptomoedas.
"""

import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from typing import Literal

# ── Ativos pré-definidos ───────────────────────────────────────────────────────

ASSETS = {
    "B3 (Brasil)": {
        "PETR4": "Petrobras",
        "VALE3": "Vale",
        "ITUB4": "Itaú Unibanco",
        "BBDC4": "Bradesco",
        "WEGE3": "WEG",
        "ABEV3": "Ambev",
        "MGLU3": "Magazine Luiza",
    },
    "NYSE/NASDAQ (EUA)": {
        "AAPL": "Apple",
        "MSFT": "Microsoft",
        "GOOGL": "Alphabet",
        "AMZN": "Amazon",
        "NVDA": "NVIDIA",
        "TSLA": "Tesla",
        "META": "Meta",
    },
    "Criptomoedas": {
        "BTC-USD": "Bitcoin",
        "ETH-USD": "Ethereum",
        "BNB-USD": "BNB",
        "SOL-USD": "Solana",
        "ADA-USD": "Cardano",
        "XRP-USD": "XRP",
    },
}

AssetType = Literal["B3 (Brasil)", "NYSE/NASDAQ (EUA)", "Criptomoedas"]


def get_ticker_symbol(ticker: str, asset_type: AssetType) -> str:
    """Retorna o símbolo correto para o yfinance."""
    if asset_type == "B3 (Brasil)" and not ticker.endswith(".SA"):
        return f"{ticker}.SA"
    return ticker


def load_data(
    ticker: str,
    asset_type: AssetType,
    period_days: int = 730,
) -> pd.DataFrame:
    """
    Carrega dados históricos via yfinance.
    Fallback para dados simulados se indisponível.
    """
    try:
        import yfinance as yf
        symbol = get_ticker_symbol(ticker, asset_type)
        end = datetime.today()
        start = end - timedelta(days=period_days)
        df = yf.download(symbol, start=start.strftime("%Y-%m-%d"), progress=False, auto_adjust=True)
        if df.empty:
            raise ValueError(f"Sem dados para {symbol}.")
        if hasattr(df.columns, "levels"):
            df.columns = df.columns.get_level_values(0)
        df.index = pd.to_datetime(df.index)
        return df
    except Exception:
        return _simulate_data(ticker, period_days, asset_type)


def _simulate_data(ticker: str, period_days: int, asset_type: AssetType) -> pd.DataFrame:
    """Gera dados OHLCV simulados realistas."""
    np.random.seed(abs(hash(ticker)) % (2**31))
    freq = "h" if asset_type == "Criptomoedas" else "B"
    dates = pd.date_range(end=datetime.today(), periods=period_days, freq=freq)
    n = len(dates)

    base_price = {"B3 (Brasil)": 30, "NYSE/NASDAQ (EUA)": 150, "Criptomoedas": 40_000}.get(asset_type, 100)
    drift = 0.0002 if asset_type != "Criptomoedas" else 0.0005
    vol = 0.015 if asset_type != "Criptomoedas" else 0.035

    returns = np.random.normal(drift, vol, n)
    returns += 0.3 * np.sin(np.linspace(0, 6 * np.pi, n)) * vol  # ciclos
    price = base_price * np.exp(np.cumsum(returns))

    noise = np.random.normal(0, vol * 0.3, n)
    return pd.DataFrame({
        "Open":   price * (1 + noise),
        "High":   price * (1 + np.abs(np.random.normal(0, vol * 0.5, n))),
        "Low":    price * (1 - np.abs(np.random.normal(0, vol * 0.5, n))),
        "Close":  price,
        "Volume": np.random.randint(500_000, 20_000_000, n).astype(float),
    }, index=dates)


def list_assets(asset_type: AssetType) -> dict:
    return ASSETS.get(asset_type, {})
