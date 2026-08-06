"""
Supabase Storage Service for uploading, downloading, and restoring custom NumPy LSTM model artifacts.
"""

import os
import json
import urllib.request
from typing import Optional, List, Tuple

def get_supabase_config() -> Tuple[str, str, str]:
    """Retrieve and sanitize Supabase URL, Key, and Storage Bucket name."""
    raw_url = os.environ.get("SUPABASE_URL") or os.environ.get("VITE_SUPABASE_URL", "")
    base_url = raw_url.split("/rest/v1")[0].rstrip("/") if raw_url else ""
    
    key = (
        os.environ.get("SUPABASE_SERVICE_ROLE_KEY") or
        os.environ.get("SUPABASE_ANON_KEY") or
        os.environ.get("VITE_SUPABASE_ANON_KEY", "")
    )
    
    bucket = os.environ.get("SUPABASE_STORAGE_BUCKET", "ml-models")
    return base_url, key, bucket

def upload_file_to_supabase(local_file_path: str, remote_path: str) -> bool:
    """
    Upload a local artifact to Supabase Storage at remote_path (e.g. 'INFY/weights.npz').
    """
    if not os.path.exists(local_file_path):
        print(f"[UPLOAD MODEL] ERROR: Local file '{local_file_path}' does not exist.")
        return False

    base_url, key, bucket = get_supabase_config()
    if not base_url or not key:
        print("[UPLOAD MODEL] WARNING: Supabase configuration missing. Skipping cloud upload.")
        return False

    print(f"[UPLOAD MODEL] Uploading '{remote_path}' to Supabase Storage bucket '{bucket}'...")
    upload_url = f"{base_url}/storage/v1/object/{bucket}/{remote_path}"

    with open(local_file_path, "rb") as f:
        file_bytes = f.read()

    content_type = "application/json" if local_file_path.endswith(".json") else "application/octet-stream"

    req = urllib.request.Request(
        upload_url,
        data=file_bytes,
        headers={
            "Authorization": f"Bearer {key}",
            "apikey": key,
            "Content-Type": content_type,
            "x-upsert": "true",
        },
        method="POST"
    )

    try:
        with urllib.request.urlopen(req) as resp:
            print(f"[UPLOAD MODEL] SUCCESS: Uploaded '{remote_path}' to Supabase Storage.")
            return True
    except Exception as e:
        print(f"[UPLOAD MODEL] ERROR uploading '{remote_path}': {e}")
        if hasattr(e, "read"):
            try:
                err_body = e.read().decode("utf-8")
                print(f"[UPLOAD MODEL] Details: {err_body}")
            except Exception:
                pass
        return False

def download_file_from_supabase(remote_path: str, local_file_path: str) -> bool:
    """
    Download a remote artifact from Supabase Storage at remote_path to local_file_path.
    """
    base_url, key, bucket = get_supabase_config()
    if not base_url:
        print("[DOWNLOAD MODEL] WARNING: Supabase URL missing.")
        return False

    print(f"[DOWNLOAD MODEL] Downloading '{remote_path}' from Supabase Storage bucket '{bucket}'...")
    
    # 1. Try authenticated object endpoint
    download_url = f"{base_url}/storage/v1/object/{bucket}/{remote_path}"
    headers = {}
    if key:
        headers["Authorization"] = f"Bearer {key}"
        headers["apikey"] = key

    file_bytes = None
    try:
        req = urllib.request.Request(download_url, headers=headers)
        with urllib.request.urlopen(req) as resp:
            file_bytes = resp.read()
    except Exception as e_auth:
        # 2. Fallback to public bucket endpoint
        public_url = f"{base_url}/storage/v1/object/public/{bucket}/{remote_path}"
        try:
            req_pub = urllib.request.Request(public_url)
            with urllib.request.urlopen(req_pub) as resp_pub:
                file_bytes = resp_pub.read()
        except Exception as e_pub:
            print(f"[MODEL NOT FOUND] File '{remote_path}' not found in Supabase Storage.")
            return False

    if file_bytes is not None and len(file_bytes) > 0:
        os.makedirs(os.path.dirname(local_file_path), exist_ok=True)
        with open(local_file_path, "wb") as f:
            f.write(file_bytes)
        print(f"[MODEL RESTORED] Downloaded '{remote_path}' and restored locally at '{local_file_path}'.")
        return True

    return False

def list_supabase_model_symbols() -> List[str]:
    """
    List distinct symbol names stored in Supabase Storage bucket.
    """
    base_url, key, bucket = get_supabase_config()
    if not base_url or not key:
        return []

    list_url = f"{base_url}/storage/v1/object/list/{bucket}"
    req = urllib.request.Request(
        list_url,
        data=json.dumps({"prefix": "", "limit": 1000}).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {key}",
            "apikey": key,
            "Content-Type": "application/json"
        },
        method="POST"
    )

    try:
        with urllib.request.urlopen(req) as resp:
            items = json.loads(resp.read().decode("utf-8"))
            symbols = set()
            for item in items:
                name = item.get("name", "")
                if "/" in name:
                    sym = name.split("/")[0]
                    symbols.add(sym)
                elif item.get("id") and "/" in item.get("id", ""):
                    sym = item.get("id", "").split("/")[0]
                    symbols.add(sym)
            return sorted(list(symbols))
    except Exception as e:
        print(f"[SUPABASE STORAGE] Error listing models: {e}")
        return []
