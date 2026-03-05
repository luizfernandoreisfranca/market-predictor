"""
Engenharia de features — Indicadores técnicos para ações e cripto.
"""

import pandas as pd
import numpy as np


def add_indicators(df: pd.DataFrame) -> pd.DataFrame:
    """Calcula todos os indicadores técnicos e retorna DataFrame enriquecido."""
    d = df.copy()
    close = d["Close"]
    high = d["High"]
    low = d["Low"]
    volume = d["Volume"]

    # ── Médias Móveis ──────────────────────────────────────────────────────────
    for w in [7, 14, 21, 50, 200]:
        d[f"SMA_{w}"] = close.rolling(w).mean()
        d[f"EMA_{w}"] = close.ewm(span=w, adjust=False).mean()

    # ── MACD ──────────────────────────────────────────────────────────────────
    ema12 = close.ewm(span=12, adjust=False).mean()
    ema26 = close.ewm(span=26, adjust=False).mean()
    d["MACD"] = ema12 - ema26
    d["MACD_signal"] = d["MACD"].ewm(span=9, adjust=False).mean()
    d["MACD_hist"] = d["MACD"] - d["MACD_signal"]

    # ── RSI ────────────────────────────────────────────────────────────────────
    delta = close.diff()
    gain = delta.clip(lower=0).rolling(14).mean()
    loss = (-delta.clip(upper=0)).rolling(14).mean()
    d["RSI"] = 100 - (100 / (1 + gain / loss.replace(0, np.nan)))

    # ── Bollinger Bands ────────────────────────────────────────────────────────
    bb_mid = close.rolling(20).mean()
    bb_std = close.rolling(20).std()
    d["BB_upper"] = bb_mid + 2 * bb_std
    d["BB_lower"] = bb_mid - 2 * bb_std
    d["BB_middle"] = bb_mid
    d["BB_pct"] = (close - d["BB_lower"]) / (d["BB_upper"] - d["BB_lower"])
    d["BB_width"] = (d["BB_upper"] - d["BB_lower"]) / bb_mid

    # ── Stochastic Oscillator ─────────────────────────────────────────────────
    low14 = low.rolling(14).min()
    high14 = high.rolling(14).max()
    d["Stoch_K"] = 100 * (close - low14) / (high14 - low14).replace(0, np.nan)
    d["Stoch_D"] = d["Stoch_K"].rolling(3).mean()

    # ── ATR (Average True Range) ───────────────────────────────────────────────
    tr = pd.concat([
        high - low,
        (high - close.shift()).abs(),
        (low - close.shift()).abs(),
    ], axis=1).max(axis=1)
    d["ATR"] = tr.rolling(14).mean()
    d["ATR_pct"] = d["ATR"] / close

    # ── Retornos e Volatilidade ────────────────────────────────────────────────
    d["Returns"] = close.pct_change()
    d["Log_returns"] = np.log(close / close.shift())
    for w in [7, 14, 21, 30]:
        d[f"Volatility_{w}d"] = d["Returns"].rolling(w).std()

    # ── Volume ────────────────────────────────────────────────────────────────
    d["Volume_SMA_14"] = volume.rolling(14).mean()
    d["Volume_ratio"] = volume / d["Volume_SMA_14"]
    d["OBV"] = (np.sign(d["Returns"]) * volume).cumsum()

    # ── Price features ────────────────────────────────────────────────────────
    d["HL_range_pct"] = (high - low) / close
    d["Gap"] = (d["Open"] - close.shift()) / close.shift()

    # ── Lags de retorno ───────────────────────────────────────────────────────
    for lag in [1, 2, 3, 5, 7, 14]:
        d[f"Return_lag_{lag}"] = d["Returns"].shift(lag)

    # ── Target: preço sobe amanhã? ────────────────────────────────────────────
    d["Target"] = (close.shift(-1) > close).astype(int)
    d["Future_return"] = close.shift(-1).pct_change()

    return d.dropna()


FEATURE_COLS = [
    "SMA_7", "SMA_14", "SMA_21", "SMA_50",
    "EMA_7", "EMA_14", "EMA_21",
    "MACD", "MACD_signal", "MACD_hist",
    "RSI", "Stoch_K", "Stoch_D",
    "BB_pct", "BB_width",
    "ATR_pct",
    "Volatility_7d", "Volatility_14d", "Volatility_21d",
    "Volume_ratio",
    "HL_range_pct", "Gap",
    "Return_lag_1", "Return_lag_2", "Return_lag_3",
    "Return_lag_5", "Return_lag_7", "Return_lag_14",
]


def get_signals(df: pd.DataFrame) -> dict:
    """Gera sinais de compra/venda baseados em indicadores técnicos."""
    last = df.iloc[-1]
    signals = []

    # RSI
    if last["RSI"] < 30:
        signals.append(("RSI", "COMPRA", f"RSI sobrevendido ({last['RSI']:.1f})"))
    elif last["RSI"] > 70:
        signals.append(("RSI", "VENDA", f"RSI sobrecomprado ({last['RSI']:.1f})"))
    else:
        signals.append(("RSI", "NEUTRO", f"RSI neutro ({last['RSI']:.1f})"))

    # MACD
    if last["MACD"] > last["MACD_signal"] and last["MACD_hist"] > 0:
        signals.append(("MACD", "COMPRA", "MACD acima da linha de sinal"))
    elif last["MACD"] < last["MACD_signal"] and last["MACD_hist"] < 0:
        signals.append(("MACD", "VENDA", "MACD abaixo da linha de sinal"))
    else:
        signals.append(("MACD", "NEUTRO", "MACD cruzando linha de sinal"))

    # Bollinger Bands
    if last["BB_pct"] < 0.1:
        signals.append(("Bollinger", "COMPRA", "Preço próximo à banda inferior"))
    elif last["BB_pct"] > 0.9:
        signals.append(("Bollinger", "VENDA", "Preço próximo à banda superior"))
    else:
        signals.append(("Bollinger", "NEUTRO", f"Preço no meio das bandas ({last['BB_pct']:.2f})"))

    # Médias Móveis (Golden/Death Cross)
    if last["SMA_7"] > last["SMA_21"] > last["SMA_50"]:
        signals.append(("Médias Móveis", "COMPRA", "SMA curta > média > longa (tendência alta)"))
    elif last["SMA_7"] < last["SMA_21"] < last["SMA_50"]:
        signals.append(("Médias Móveis", "VENDA", "SMA curta < média < longa (tendência baixa)"))
    else:
        signals.append(("Médias Móveis", "NEUTRO", "Médias sem tendência clara"))

    # Stochastic
    if last["Stoch_K"] < 20:
        signals.append(("Estocástico", "COMPRA", f"Estocástico sobrevendido ({last['Stoch_K']:.1f})"))
    elif last["Stoch_K"] > 80:
        signals.append(("Estocástico", "VENDA", f"Estocástico sobrecomprado ({last['Stoch_K']:.1f})"))
    else:
        signals.append(("Estocástico", "NEUTRO", f"Estocástico neutro ({last['Stoch_K']:.1f})"))

    buys = sum(1 for s in signals if s[1] == "COMPRA")
    sells = sum(1 for s in signals if s[1] == "VENDA")

    if buys >= 3:
        overall = "FORTE COMPRA"
    elif buys == 2:
        overall = "COMPRA"
    elif sells >= 3:
        overall = "FORTE VENDA"
    elif sells == 2:
        overall = "VENDA"
    else:
        overall = "NEUTRO"

    return {"signals": signals, "overall": overall, "buys": buys, "sells": sells}
