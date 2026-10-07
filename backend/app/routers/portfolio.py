"""
FastAPI Router for Real Portfolio Optimization and Asset Allocation Endpoints.
"""

from fastapi import APIRouter, HTTPException
from app.models.portfolio import PortfolioOptimizeRequest, PortfolioOptimizationResponse
from app.services.portfolio_optimization_service import portfolio_optimization_service

router = APIRouter(prefix="/api/v1/portfolio", tags=["Portfolio"])

@router.post("/optimize", response_model=PortfolioOptimizationResponse)
def optimize_portfolio_endpoint(request: PortfolioOptimizeRequest):
    """
    Executes Markowitz Mean-Variance Portfolio Optimization for a basket of stocks.
    
    Inputs:
    - capital: Total investment capital in INR.
    - risk_profile: 'conservative', 'moderate', or 'aggressive'.
    - symbols: List of stock symbols to allocate across.
    
    Calculates:
    - Historical daily returns & annualized covariance matrix.
    - Expected returns from real LSTM price predictions.
    - Quadratic utility optimization with long-only constraints and budget constraint sum(w)=1.
    - Optimal weights, rupee allocation amounts, expected return, volatility, Sharpe ratio, and diversification score.
    """
    try:
        if not request.symbols:
            raise HTTPException(
                status_code=400,
                detail="At least one stock symbol must be provided for portfolio optimization."
            )
        
        result = portfolio_optimization_service.optimize_portfolio(
            capital=request.capital,
            risk_profile=request.risk_profile,
            symbols=request.symbols
        )
        return PortfolioOptimizationResponse(**result)
    except ValueError as val_err:
        raise HTTPException(
            status_code=400,
            detail=str(val_err)
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to execute portfolio optimization: {str(e)}"
        )
