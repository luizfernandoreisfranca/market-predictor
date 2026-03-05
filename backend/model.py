"""
Módulo de Machine Learning — Treinamento, avaliação e previsão.
"""

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import TimeSeriesSplit, cross_val_score
from sklearn.metrics import accuracy_score, roc_auc_score, f1_score, classification_report
import joblib, os

from features import FEATURE_COLS


def prepare_xy(df: pd.DataFrame):
    cols = [c for c in FEATURE_COLS if c in df.columns]
    X = df[cols].values
    y = df["Target"].values
    return X, y, cols


def temporal_split(X, y, test_size=0.2):
    idx = int(len(X) * (1 - test_size))
    return X[:idx], X[idx:], y[:idx], y[idx:]


def train_and_evaluate(df: pd.DataFrame) -> dict:
    """Treina 3 modelos, compara e retorna o melhor."""
    X, y, cols = prepare_xy(df)
    X_train, X_test, y_train, y_test = temporal_split(X, y)

    scaler = StandardScaler()
    X_tr = scaler.fit_transform(X_train)
    X_te = scaler.transform(X_test)

    candidates = {
        "Random Forest": RandomForestClassifier(
            n_estimators=300, max_depth=8,
            min_samples_leaf=10, random_state=42, n_jobs=-1
        ),
        "Gradient Boosting": GradientBoostingClassifier(
            n_estimators=200, max_depth=4,
            learning_rate=0.05, subsample=0.8, random_state=42
        ),
        "Logistic Regression": LogisticRegression(
            C=0.1, max_iter=1000, random_state=42
        ),
    }

    tscv = TimeSeriesSplit(n_splits=5)
    results = {}
    best_name, best_auc = None, 0

    for name, model in candidates.items():
        cv = cross_val_score(model, X_tr, y_train, cv=tscv, scoring="roc_auc")
        model.fit(X_tr, y_train)
        y_pred = model.predict(X_te)
        y_prob = model.predict_proba(X_te)[:, 1]

        metrics = {
            "accuracy":  accuracy_score(y_test, y_pred),
            "roc_auc":   roc_auc_score(y_test, y_prob),
            "f1":        f1_score(y_test, y_pred, zero_division=0),
            "cv_mean":   cv.mean(),
            "cv_std":    cv.std(),
            "y_pred":    y_pred,
            "y_prob":    y_prob,
            "report":    classification_report(y_test, y_pred, target_names=["Desce","Sobe"]),
        }
        results[name] = {"model": model, "scaler": scaler, "metrics": metrics, "features": cols}

        if metrics["roc_auc"] > best_auc:
            best_auc, best_name = metrics["roc_auc"], name

    results["best"] = best_name
    results["X_test"] = X_test
    results["y_test"] = y_test
    return results


def get_feature_importance(results: dict) -> pd.Series | None:
    best = results[results["best"]]
    model = best["model"]
    if hasattr(model, "feature_importances_"):
        return pd.Series(model.feature_importances_, index=best["features"]).sort_values(ascending=False)
    return None


def predict_next(df: pd.DataFrame, results: dict) -> dict:
    """Gera previsão para o próximo período."""
    best = results[results["best"]]
    cols = [c for c in best["features"] if c in df.columns]
    last = df[cols].iloc[[-1]].values
    X_sc = best["scaler"].transform(last)
    prob = best["model"].predict_proba(X_sc)[0]
    direction = "📈 SOBE" if prob[1] > 0.5 else "📉 DESCE"
    confidence = max(prob) * 100
    return {"direction": direction, "prob_up": prob[1], "prob_down": prob[0], "confidence": confidence}


def save_model(results: dict, path: str = "models/model.pkl"):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    best = results[results["best"]]
    joblib.dump({"model": best["model"], "scaler": best["scaler"], "features": best["features"]}, path)


def load_model(path: str):
    return joblib.load(path)
