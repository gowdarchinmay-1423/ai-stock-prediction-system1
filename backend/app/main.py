"""
FastAPI Application Entry Point for Real Indian Stock Market Data Service.
"""

import os
import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import stocks, predictions, portfolio, risk

app = FastAPI(
    title="FinAI Stock Market API",
    description="FastAPI Backend providing real Indian Stock Market Data & LSTM Predictions via yfinance.",
    version="1.0.0",
)

# Configure CORS for Vite frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(stocks.router)
app.include_router(predictions.router)
app.include_router(portfolio.router)
app.include_router(risk.router)

@app.get("/")
def root():
    return {
        "status": "online",
        "service": "FinAI Stock Market Data Backend",
        "version": "1.0.0",
        "docs": "/docs"
    }

@app.get("/api/v1/health")
def health_check():
    return {"status": "ok", "environment": os.getenv("ENVIRONMENT", "development")}

if __name__ == "__main__":
    host = os.getenv("HOST", "127.0.0.1")
    port = int(os.getenv("PORT", "8001"))
    uvicorn.run("app.main:app", host=host, port=port, reload=True)
