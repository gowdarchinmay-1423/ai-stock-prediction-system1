"""
Predictor Module for multi-step stock price forecasting using trained LSTM models.
"""

import numpy as np
import pandas as pd
from typing import Dict, Any, List, Optional
from app.services.market_data_service import market_data_service
from app.ml.features import calculate_technical_features, FEATURE_COLUMNS
from app.ml.model import LSTMPredictorEngine
from app.ml.model_store import load_model_bundle, has_trained_model

def get_stock_prediction(symbol: str, horizon_days: int = 30) -> Dict[str, Any]:
    """
    Generate a genuine multi-step LSTM stock forecast for the requested horizon (7, 30, or 90 days).
    """
    clean_sym = symbol.strip().upper().replace(".NS", "").replace(".BO", "")

    # 1. Check if model bundle exists
    bundle = load_model_bundle(clean_sym)
    if not bundle:
        return {
            "status": "MODEL_NOT_TRAINED",
            "symbol": clean_sym,
            "message": f"LSTM prediction model for '{clean_sym}' has not been trained yet."
        }

    weights_dict, scaler_params, metadata = bundle

    # 2. Reconstitute LSTM model engine
    n_features = metadata.get("inputDim", len(FEATURE_COLUMNS))
    hidden_dim = metadata.get("hiddenDim", 32)
    seq_len = scaler_params.get("seq_len", 60)

    engine = LSTMPredictorEngine(input_dim=n_features, hidden_dim=hidden_dim)
    engine.import_weights(weights_dict)

    # 3. Fetch recent OHLCV history to construct latest sequence window
    df, resolved_symbol = market_data_service.get_historical_data_df(clean_sym, period="1y")
    if df.empty or len(df) < 60:
        return {
            "status": "ERROR",
            "symbol": clean_sym,
            "message": f"Could not fetch sufficient recent market data for '{clean_sym}'."
        }

    feat_df = calculate_technical_features(df)
    if len(feat_df) < seq_len:
        return {
            "status": "ERROR",
            "symbol": clean_sym,
            "message": f"Insufficient clean features ({len(feat_df)}) to fill sequence length {seq_len}."
        }

    # Extract scaler bounds
    x_min = np.array(scaler_params["x_min"])
    x_max = np.array(scaler_params["x_max"])
    x_denom = np.where((x_max - x_min) == 0, 1e-8, x_max - x_min)

    y_min = float(scaler_params["y_min"])
    y_max = float(scaler_params["y_max"])
    y_denom = (y_max - y_min) if (y_max - y_min) != 0 else 1e-8

    # Scale latest feature window
    feature_matrix = feat_df[FEATURE_COLUMNS].values
    scaled_matrix = (feature_matrix - x_min) / x_denom

    # Extract last seq_len days
    seq_window = scaled_matrix[-seq_len:].copy()  # shape: (seq_len, n_features)

    # 4. Multi-step recursive forecasting
    forecast_points = []
    current_price = float(feat_df["Close"].iloc[-1])
    latest_close = current_price

    # Clone recent dataframe tail for updating technical features recursively
    history_tail = feat_df.copy().tail(100)

    close_idx = FEATURE_COLUMNS.index("Close")

    valid_horizon = min(max(int(horizon_days), 1), 90)

    for step in range(1, valid_horizon + 1):
        # Predict next scaled close
        y_pred_scaled, _ = engine.forward(seq_window)
        pred_scaled_val = float(y_pred_scaled[0, 0])

        # Unscale price
        pred_price = float(pred_scaled_val * y_denom + y_min)
        pred_price = round(max(pred_price, 0.01), 2)

        forecast_points.append({
            "step": step,
            "predictedPrice": pred_price
        })

        # Append predicted price to recursive features dataframe to calculate updated indicators
        last_row = history_tail.iloc[-1].copy()
        last_row["Close"] = pred_price
        # Estimate high/low/open around predicted close
        last_row["Open"] = pred_price
        last_row["High"] = max(pred_price, float(last_row["High"]))
        last_row["Low"] = min(pred_price, float(last_row["Low"]))

        # Append row
        new_row_df = pd.DataFrame([last_row])
        history_tail = pd.concat([history_tail, new_row_df], ignore_index=True)

        # Recalculate indicators on tail
        updated_features_df = calculate_technical_features(history_tail)
        next_feature_row = updated_features_df[FEATURE_COLUMNS].iloc[-1].values
        next_scaled_row = (next_feature_row - x_min) / x_denom

        # Slide sequence window
        seq_window = np.vstack((seq_window[1:], next_scaled_row.reshape(1, -1)))

    final_predicted_price = forecast_points[-1]["predictedPrice"]
    predicted_return_pct = round(((final_predicted_price - current_price) / current_price) * 100.0, 2)

    # Derived Signal Rule:
    # >= +3.0% -> BUY
    # <= -3.0% -> SELL
    # else -> HOLD
    if predicted_return_pct >= 3.0:
        signal = "BUY"
    elif predicted_return_pct <= -3.0:
        signal = "SELL"
    else:
        signal = "HOLD"

    return {
        "status": "SUCCESS",
        "symbol": clean_sym,
        "resolvedSymbol": resolved_symbol,
        "currentPrice": round(current_price, 2),
        "horizon": valid_horizon,
        "forecast": forecast_points,
        "finalPredictedPrice": final_predicted_price,
        "predictedReturnPercent": predicted_return_pct,
        "signal": signal,
        "modelType": metadata.get("modelType", "LSTM (Sequential)"),
        "sequenceLength": seq_len,
        "featuresUsed": metadata.get("featuresUsed", FEATURE_COLUMNS),
        "trainingDate": metadata.get("trainingDate", "N/A"),
        "trainingEpochs": metadata.get("trainingEpochs", 0),
        "trainingSamples": metadata.get("trainingSamples", 0),
        "metrics": metadata.get("metrics", {"mae": 0.0, "rmse": 0.0, "r2": 0.0, "mape": 0.0}),
    }
