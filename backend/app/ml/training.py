"""
Training Pipeline Module for Stock Price Prediction LSTM Engine.
Executes data preprocessing, chronological train/val/test splitting, scaler fitting without leakage,
model training, evaluation, and artifact persistence.
"""

import datetime
import numpy as np
import pandas as pd
from typing import Dict, Any, Tuple
from app.services.market_data_service import market_data_service
from app.ml.features import calculate_technical_features, FEATURE_COLUMNS
from app.ml.model import LSTMPredictorEngine, calculate_metrics
from app.ml.model_store import save_model_bundle

def train_stock_model(symbol: str, epochs: int = 35) -> Dict[str, Any]:
    """
    Train an LSTM prediction model for a given stock symbol.
    Returns metadata dict containing real metrics and training specifications.
    """
    clean_sym = symbol.strip().upper().replace(".NS", "").replace(".BO", "")
    
    # 1. Fetch historical OHLCV data
    df, resolved_symbol = market_data_service.get_historical_data_df(symbol, period="5y")
    if df.empty or len(df) < 100:
        raise ValueError(f"Insufficient historical data for symbol '{symbol}'. Required at least 100 trading days.")

    # 2. Extract technical feature matrix
    feat_df = calculate_technical_features(df)
    N = len(feat_df)
    if N < 80:
        raise ValueError(f"Insufficient clean feature samples ({N}) for symbol '{symbol}'.")

    feature_matrix = feat_df[FEATURE_COLUMNS].values
    close_index = FEATURE_COLUMNS.index("Close")
    target_vector = feat_df["Close"].values

    # 3. Chronological Train / Val / Test Split (70% Train, 15% Val, 15% Test)
    train_end = int(N * 0.70)
    val_end = int(N * 0.85)

    X_train_raw = feature_matrix[:train_end]
    X_val_raw = feature_matrix[train_end:val_end]
    X_test_raw = feature_matrix[val_end:]

    y_train_raw = target_vector[:train_end]
    y_val_raw = target_vector[train_end:val_end]
    y_test_raw = target_vector[val_end:]

    # 4. Fit Scaler ONLY on Training Data (Prevent Data Leakage)
    x_min = np.min(X_train_raw, axis=0)
    x_max = np.max(X_train_raw, axis=0)
    x_denom = np.where((x_max - x_min) == 0, 1e-8, x_max - x_min)

    y_min = float(np.min(y_train_raw))
    y_max = float(np.max(y_train_raw))
    y_denom = (y_max - y_min) if (y_max - y_min) != 0 else 1e-8

    # Transform data
    X_scaled = (feature_matrix - x_min) / x_denom
    y_scaled = (target_vector - y_min) / y_denom

    # 5. Create Sequences (Sequence Length S = 60 days, or 30 days if small sample)
    seq_len = 60 if N >= 200 else 30

    def create_sequences(X_data: np.ndarray, y_data: np.ndarray) -> Tuple[np.ndarray, np.ndarray]:
        X_seq, y_seq = [], []
        for i in range(len(X_data) - seq_len):
            X_seq.append(X_data[i : i + seq_len])
            y_seq.append(y_data[i + seq_len])
        return np.array(X_seq), np.array(y_seq)

    X_all_seq, y_all_seq = create_sequences(X_scaled, y_scaled)
    if len(X_all_seq) < 30:
        raise ValueError("Insufficient sequence samples after windowing.")

    # Split sequences chronologically based on sequence end indices
    num_seqs = len(X_all_seq)
    seq_train_end = int(num_seqs * 0.70)
    seq_val_end = int(num_seqs * 0.85)

    X_train_seq = X_all_seq[:seq_train_end]
    y_train_seq = y_all_seq[:seq_train_end]

    X_val_seq = X_all_seq[seq_train_end:seq_val_end]
    y_val_seq = y_all_seq[seq_train_end:seq_val_end]

    X_test_seq = X_all_seq[seq_val_end:]
    y_test_seq = y_all_seq[seq_val_end:]

    # 6. Instantiate & Train LSTM Model
    n_features = len(FEATURE_COLUMNS)
    engine = LSTMPredictorEngine(input_dim=n_features, hidden_dim=32, seed=42)
    
    fit_summary = engine.fit(
        X_train_seq, y_train_seq,
        X_val_seq, y_val_seq,
        epochs=epochs,
        lr=0.005
    )

    # 7. Evaluate Model on Unseen Test Dataset
    if len(X_test_seq) > 0:
        y_test_pred_scaled = engine.predict_sequences(X_test_seq)
        # Unscale test predictions to real stock price INR
        y_test_pred_real = y_test_pred_scaled * y_denom + y_min
        y_test_real = y_test_seq * y_denom + y_min
        eval_metrics = calculate_metrics(y_test_real, y_test_pred_real)
    else:
        eval_metrics = {"mae": 0.0, "rmse": 0.0, "r2": 0.0, "mape": 0.0}

    # 8. Prepare Metadata & Scaler Objects
    scaler_params = {
        "x_min": x_min.tolist(),
        "x_max": x_max.tolist(),
        "y_min": y_min,
        "y_max": y_max,
        "seq_len": seq_len,
        "feature_columns": FEATURE_COLUMNS,
    }

    metadata = {
        "symbol": clean_sym,
        "resolved_symbol": resolved_symbol,
        "modelType": "LSTM (Sequential)",
        "inputDim": n_features,
        "hiddenDim": 32,
        "sequenceLength": seq_len,
        "trainingSamples": len(X_train_seq),
        "validationSamples": len(X_val_seq),
        "testSamples": len(X_test_seq),
        "trainingEpochs": fit_summary["epochs_run"],
        "trainingDate": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC"),
        "metrics": eval_metrics,
        "featuresUsed": FEATURE_COLUMNS,
    }

    # 9. Save Bundle to Disk
    weights_dict = engine.export_weights()
    save_model_bundle(clean_sym, weights_dict, scaler_params, metadata)

    return metadata
