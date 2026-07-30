"""
Pydantic Schemas for AI Prediction Endpoint Payloads.
"""

from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional

class ForecastPoint(BaseModel):
    step: int
    predictedPrice: float

class EvaluationMetrics(BaseModel):
    mae: float = Field(..., description="Mean Absolute Error in stock price units")
    rmse: float = Field(..., description="Root Mean Squared Error")
    r2: float = Field(..., description="Coefficient of Determination R²")
    mape: float = Field(..., description="Mean Absolute Percentage Error (%)")

class PredictionResponse(BaseModel):
    status: str
    symbol: str
    resolvedSymbol: Optional[str] = None
    currentPrice: Optional[float] = None
    horizon: Optional[int] = None
    forecast: Optional[List[ForecastPoint]] = None
    finalPredictedPrice: Optional[float] = None
    predictedReturnPercent: Optional[float] = None
    signal: Optional[str] = None
    modelType: Optional[str] = None
    sequenceLength: Optional[int] = None
    featuresUsed: Optional[List[str]] = None
    trainingDate: Optional[str] = None
    trainingEpochs: Optional[int] = None
    trainingSamples: Optional[int] = None
    metrics: Optional[EvaluationMetrics] = None
    message: Optional[str] = None

class TrainResponse(BaseModel):
    status: str
    message: str
    metadata: Optional[Dict[str, Any]] = None
