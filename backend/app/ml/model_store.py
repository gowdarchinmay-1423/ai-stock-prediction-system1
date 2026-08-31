"""
Model Store module for saving and loading trained stock prediction models, scalers, and evaluation metadata.
"""

import os
import json
import numpy as np
from typing import Dict, Any, Optional, Tuple
from app.services.supabase_storage import upload_file_to_supabase, download_file_from_supabase

SAVED_MODELS_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "saved_models")

# In-memory model cache to avoid re-downloading or re-reading from disk
_MODEL_CACHE: Dict[str, Tuple[Dict[str, np.ndarray], Dict[str, Any], Dict[str, Any]]] = {}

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

def restore_model_from_supabase(symbol: str) -> bool:
    """
    Attempt to download and restore model files (weights, metadata, scaler) from Supabase Storage.
    Returns True if successfully restored, False otherwise.
    """
    clean_sym = symbol.upper().replace(".NS", "").replace(".BO", "")
    paths = get_symbol_paths(clean_sym)

    print(f"[DOWNLOAD MODEL] Checking and downloading model files for '{clean_sym}' from Supabase Storage...")

    remote_weights = f"{clean_sym}/weights.npz"
    remote_meta = f"{clean_sym}/metadata.json"
    remote_scaler = f"{clean_sym}/scaler.json"

    w_ok = download_file_from_supabase(remote_weights, paths["weights"])
    m_ok = download_file_from_supabase(remote_meta, paths["metadata"])
    s_ok = download_file_from_supabase(remote_scaler, paths["scaler"])

    if w_ok and m_ok and s_ok:
        print(f"[MODEL RESTORED] Model bundle for '{clean_sym}' successfully downloaded and restored locally.")
        return True
    else:
        print(f"[MODEL NOT FOUND] Model files for '{clean_sym}' do not exist in Supabase Storage.")
        return False

def has_trained_model(symbol: str) -> bool:
    """
    Check if a trained model exists in memory cache, local disk, or Supabase Storage.
    """
    clean_sym = symbol.upper().replace(".NS", "").replace(".BO", "")
    if clean_sym in _MODEL_CACHE:
        return True

    paths = get_symbol_paths(clean_sym)
    if os.path.exists(paths["metadata"]) and os.path.exists(paths["scaler"]) and os.path.exists(paths["weights"]):
        return True

    # Local missing -> attempt download from Supabase Storage
    return restore_model_from_supabase(clean_sym)

def save_model_bundle(
    symbol: str,
    weights_dict: Dict[str, np.ndarray],
    scaler_params: Dict[str, Any],
    metadata: Dict[str, Any]
):
    """
    Save model weights, scaler parameters, and metadata locally, update memory cache,
    and automatically upload all files to Supabase Storage.
    """
    clean_sym = symbol.upper().replace(".NS", "").replace(".BO", "")
    paths = get_symbol_paths(clean_sym)

    # 1. Update memory cache
    _MODEL_CACHE[clean_sym] = (weights_dict, scaler_params, metadata)

    # 2. Save locally
    with open(paths["metadata"], "w") as f:
        json.dump(metadata, f, indent=2)

    with open(paths["scaler"], "w") as f:
        json.dump(scaler_params, f, indent=2)

    np.savez_compressed(paths["weights"], **weights_dict)
    print(f"[MODEL STORE] Model files for '{clean_sym}' saved locally in '{SAVED_MODELS_DIR}'.")

    # 3. Upload to Supabase Storage
    remote_weights = f"{clean_sym}/weights.npz"
    remote_meta = f"{clean_sym}/metadata.json"
    remote_scaler = f"{clean_sym}/scaler.json"

    print(f"[UPLOAD MODEL] Automatically syncing model files for '{clean_sym}' to Supabase Storage...")
    upload_file_to_supabase(paths["weights"], remote_weights)
    upload_file_to_supabase(paths["metadata"], remote_meta)
    upload_file_to_supabase(paths["scaler"], remote_scaler)

def load_model_bundle(symbol: str) -> Optional[Tuple[Dict[str, np.ndarray], Dict[str, Any], Dict[str, Any]]]:
    """
    Load weights dictionary, scaler parameters, and metadata for symbol.
    Checks memory cache first, then disk, downloading from Supabase Storage if needed.
    Returns None if model does not exist.
    """
    clean_sym = symbol.upper().replace(".NS", "").replace(".BO", "")

    # 1. Check in-memory cache first
    if clean_sym in _MODEL_CACHE:
        print(f"[MODEL CACHE] Model for '{clean_sym}' retrieved directly from memory cache.")
        return _MODEL_CACHE[clean_sym]

    # 2. Check if available locally or via Supabase Storage download
    if not has_trained_model(clean_sym):
        print(f"[MODEL NOT FOUND] Model for '{clean_sym}' not found in memory, local disk, or Supabase Storage.")
        return None

    paths = get_symbol_paths(clean_sym)

    try:
        with open(paths["metadata"], "r") as f:
            metadata = json.load(f)

        with open(paths["scaler"], "r") as f:
            scaler_params = json.load(f)

        weights_data = np.load(paths["weights"])
        weights_dict = {key: weights_data[key] for key in weights_data.files}

        bundle = (weights_dict, scaler_params, metadata)
        _MODEL_CACHE[clean_sym] = bundle
        print(f"[MODEL LOADED] Successfully loaded and reconstructed model for '{clean_sym}' into memory.")
        return bundle
    except Exception as e:
        print(f"[Model Store Error] Failed to load model bundle for '{clean_sym}': {e}")
        return None

def clear_model_cache(symbol: Optional[str] = None):
    """Clear memory cache for a specific symbol or all symbols."""
    global _MODEL_CACHE
    if symbol:
        clean_sym = symbol.upper().replace(".NS", "").replace(".BO", "")
        _MODEL_CACHE.pop(clean_sym, None)
    else:
        _MODEL_CACHE.clear()
