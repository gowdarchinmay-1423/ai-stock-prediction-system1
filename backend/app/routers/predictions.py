"""
FastAPI Router for Real LSTM Stock Price Prediction Endpoints.
"""

import os
from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
from app.models.prediction import PredictionResponse, TrainResponse
from app.ml.training import train_stock_model
from app.ml.predictor import get_stock_prediction
from app.ml.model_store import load_model_bundle, has_trained_model, SAVED_MODELS_DIR
from app.services.supabase_storage import list_supabase_model_symbols

router = APIRouter(prefix="/api/v1/predictions", tags=["Predictions"])

@router.get("/health")
def prediction_health():
    """
    Check the operational status of the ML prediction engine.
    """
    trained_count = 0
    if os.path.exists(SAVED_MODELS_DIR):
        files = os.listdir(SAVED_MODELS_DIR)
        meta_files = [f for f in files if f.endswith("_metadata.json")]
        trained_count = len(meta_files)

    if trained_count == 0:
        remote_symbols = list_supabase_model_symbols()
        trained_count = len(remote_symbols)

    return {
        "status": "online",
        "engine": "LSTM Neural Network",
        "saved_models_count": trained_count,
        "feature_count": 13,
    }

@router.post("/train/{symbol}", response_model=TrainResponse)
def train_prediction_model(
    symbol: str,
    epochs: int = Query(35, ge=5, le=100, description="Number of training epochs")
):
    """
    Train a genuine LSTM sequence prediction model for the specified stock symbol.
    Executes chronological train/val/test split, scaler fitting, BPTT optimization, and evaluation.
    """
    try:
        metadata = train_stock_model(symbol, epochs=epochs)
        return TrainResponse(
            status="SUCCESS",
            message=f"LSTM model for '{symbol}' successfully trained and stored.",
            metadata=metadata
        )
    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=f"Failed to train prediction model for '{symbol}': {str(e)}"
        )

@router.get("/{symbol}", response_model=PredictionResponse)
def predict_stock_price(
    symbol: str,
    horizon: int = Query(30, description="Prediction horizon in trading days: 7, 30, or 90")
):
    """
    Retrieve real multi-step LSTM price forecast for a stock symbol.
    If the model has not been trained yet, returns status 'MODEL_NOT_TRAINED'.
    """
    result = get_stock_prediction(symbol, horizon_days=horizon)
    if result.get("status") == "MODEL_NOT_TRAINED":
        return PredictionResponse(
            status="MODEL_NOT_TRAINED",
            symbol=symbol.upper(),
            message=result.get("message", f"Model for '{symbol}' has not been trained yet.")
        )
    elif result.get("status") == "ERROR":
        raise HTTPException(
            status_code=400,
            detail=result.get("message", "Prediction error occurred.")
        )
    
    return PredictionResponse(**result)

@router.get("/models/{symbol}")
def get_model_metadata(symbol: str):
    """
    Retrieve trained model metadata and evaluation metrics for a specific symbol.
    """
    clean_sym = symbol.strip().upper().replace(".NS", "").replace(".BO", "")
    bundle = load_model_bundle(clean_sym)
    if not bundle:
        raise HTTPException(
            status_code=404,
            detail=f"No trained model metadata found for symbol '{symbol}'."
        )
    
    _, _, metadata = bundle
    return metadata
