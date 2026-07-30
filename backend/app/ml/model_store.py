"""
Model Store module for saving and loading trained stock prediction models, scalers, and evaluation metadata.
"""

import os
import json
import numpy as np
from typing import Dict, Any, Optional, Tuple

SAVED_MODELS_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "saved_models")

def ensure_model_dir():
    """Ensure the model persistence directory exists."""
    os.makedirs(SAVED_MODELS_DIR, exist_ok=True)

def get_symbol_paths(symbol: str) -> Dict[str, str]:
    """Get file paths for a given symbol's model artifacts."""
    clean_sym = symbol.upper().replace(".NS", "").replace(".BO", "")
    ensure_model_dir()
    return {
        "metadata": os.path.join(SAVED_MODELS_DIR, f"{clean_sym}_metadata.json"),
        "scaler": os.path.join(SAVED_MODELS_DIR, f"{clean_sym}_scaler.json"),
        "weights": os.path.join(SAVED_MODELS_DIR, f"{clean_sym}_weights.npz"),
    }

def has_trained_model(symbol: str) -> bool:
    """Check if a trained model bundle exists for the symbol."""
    paths = get_symbol_paths(symbol)
    return os.path.exists(paths["metadata"]) and os.path.exists(paths["scaler"]) and os.path.exists(paths["weights"])

def save_model_bundle(
    symbol: str,
    weights_dict: Dict[str, np.ndarray],
    scaler_params: Dict[str, Any],
    metadata: Dict[str, Any]
):
    """Save model weights, scaler parameters, and metadata."""
    paths = get_symbol_paths(symbol)

    # Save metadata JSON
    with open(paths["metadata"], "w") as f:
        json.dump(metadata, f, indent=2)

    # Save scaler parameters JSON
    with open(paths["scaler"], "w") as f:
        json.dump(scaler_params, f, indent=2)

    # Save weights compressed NPZ
    np.savez_compressed(paths["weights"], **weights_dict)

def load_model_bundle(symbol: str) -> Optional[Tuple[Dict[str, np.ndarray], Dict[str, Any], Dict[str, Any]]]:
    """
    Load weights dictionary, scaler parameters, and metadata for symbol.
    Returns None if model does not exist.
    """
    if not has_trained_model(symbol):
        return None

    paths = get_symbol_paths(symbol)

    try:
        with open(paths["metadata"], "r") as f:
            metadata = json.load(f)

        with open(paths["scaler"], "r") as f:
            scaler_params = json.load(f)

        weights_data = np.load(paths["weights"])
        weights_dict = {key: weights_data[key] for key in weights_data.files}

        return weights_dict, scaler_params, metadata
    except Exception as e:
        print(f"[Model Store Error] Failed to load model bundle for '{symbol}': {e}")
        return None
