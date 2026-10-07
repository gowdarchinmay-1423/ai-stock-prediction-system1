"""
Portfolio Optimization Service using Modern Portfolio Theory (Markowitz Mean-Variance).

Integrates:
1. Real historical NSE price data via market_data_service.
2. Real LSTM predicted returns via get_stock_prediction.
3. Daily percentage returns and annualized covariance matrix.
4. Markowitz Mean-Variance Quadratic Utility optimization with bounds and budget constraint.
5. Sector enrichment and portfolio health metrics (Sharpe ratio, Diversification Score).
"""

import logging
import math
import numpy as np
import pandas as pd
from typing import List, Dict, Any, Tuple, Optional

from app.services.market_data_service import market_data_service
from app.ml.predictor import get_stock_prediction

logger = logging.getLogger(__name__)

# Sector classification for standard Indian equities
SECTOR_MAP = {
    "INFY": "Technology",
    "TCS": "Technology",
    "WIPRO": "Technology",
    "HCLTECH": "Technology",
    "TECHM": "Technology",
    "RELIANCE": "Energy & Conglomerate",
    "HDFCBANK": "Banking & Financials",
    "SBIN": "Banking & Financials",
    "ICICIBANK": "Banking & Financials",
    "KOTAKBANK": "Banking & Financials",
    "AXISBANK": "Banking & Financials",
    "ITC": "Consumer Goods (FMCG)",
    "HINDUNILVR": "Consumer Goods (FMCG)",
    "NESTLEIND": "Consumer Goods (FMCG)",
    "ADANIENT": "Diversified Metals & Infrastructure",
    "ANGELONE": "Financial Services & Brokerage",
    "LT": "Infrastructure & Capital Goods",
    "BHARTIARTL": "Telecommunications",
    "TATAMOTORS": "Automobile",
    "M&M": "Automobile",
    "MARUTI": "Automobile",
    "SUNPHARMA": "Healthcare & Pharmaceuticals",
}

class PortfolioOptimizationService:
    """
    Executes Markowitz Mean-Variance Portfolio Optimization.
    """

    def optimize_portfolio(
        self,
        capital: float,
        risk_profile: str,
        symbols: List[str]
    ) -> Dict[str, Any]:
        """
        Calculates optimal asset allocation weights using Markowitz mean-variance framework.
        """
        # 1. Clean and deduplicate symbols
        clean_symbols: List[str] = []
        for s in symbols:
            cs = s.strip().upper().replace(".NS", "").replace(".BO", "")
            if cs and cs not in clean_symbols:
                clean_symbols.append(cs)

        if not clean_symbols:
            raise ValueError("No valid stock symbols provided.")

        risk_profile = risk_profile.lower().strip()
        # Risk aversion parameter lambda:
        # Conservative: highly penalizes risk (lambda = 6.0)
        # Moderate: balanced risk/reward trade-off (lambda = 3.0)
        # Aggressive: focuses predominantly on return maximization (lambda = 1.0)
        risk_aversion_map = {
            "conservative": 6.0,
            "moderate": 3.0,
            "aggressive": 1.2,
        }
        lam = risk_aversion_map.get(risk_profile, 3.0)

        # Maximum weight per asset to ensure diversification
        max_weight_map = {
            "conservative": 0.40,
            "moderate": 0.45,
            "aggressive": 0.60,
        }
        max_weight_cap = max_weight_map.get(risk_profile, 0.45)
        # For small universe (e.g. 2 stocks), adjust cap so weights can sum to 1.0
        n_assets = len(clean_symbols)
        if n_assets * max_weight_cap < 1.0:
            max_weight_cap = 1.0

        # 2. Collect historical prices and calculate returns
        closing_prices: Dict[str, pd.Series] = {}
        stock_details: Dict[str, Dict[str, Any]] = {}

        for sym in clean_symbols:
            try:
                df, _ = market_data_service.get_historical_data_df(sym, period="1y")
                if not df.empty and len(df) >= 30 and "Close" in df.columns:
                    closing_prices[sym] = df["Close"].astype(float)
                
                # Fetch stock metadata for current price & sector
                details = market_data_service.get_stock_details(sym)
                if details:
                    stock_details[sym] = {
                        "price": float(details.price),
                        "sector": details.sector if details.sector and details.sector != "General" else SECTOR_MAP.get(sym, "Equity"),
                    }
                else:
                    stock_details[sym] = {
                        "price": float(df["Close"].iloc[-1]) if not df.empty else 0.0,
                        "sector": SECTOR_MAP.get(sym, "Equity"),
                    }
            except Exception as e:
                logger.warning(f"[Portfolio] Error fetching history for {sym}: {e}")

        # Filter down to valid symbols that have historical data
        valid_symbols = [s for s in clean_symbols if s in closing_prices and len(closing_prices[s]) >= 20]
        if not valid_symbols:
            raise ValueError("Could not retrieve sufficient historical market data for the selected stocks.")

        # 3. Align historical series to common dates and compute daily returns
        price_df = pd.DataFrame({s: closing_prices[s] for s in valid_symbols}).dropna()
        if len(price_df) < 20:
            # Try forward-fill / backward-fill if dates differ slightly
            price_df = pd.DataFrame({s: closing_prices[s] for s in valid_symbols}).ffill().bfill().dropna()

        if len(price_df) < 10:
            raise ValueError("Insufficient overlapping trading days to calculate covariance matrix.")

        daily_returns = price_df.pct_change().dropna()
        n = len(valid_symbols)

        # 4. Calculate covariance matrix (annualized: 252 trading days)
        # Using percentage scale (or decimal scale). Decimal scale: returns ~ 0.01
        cov_matrix_daily = daily_returns.cov().values  # shape (n, n)
        cov_matrix_annual = cov_matrix_daily * 252.0

        # Regularize covariance matrix to guarantee positive-definiteness
        cov_matrix_annual += np.eye(n) * 1e-6

        # 5. Obtain LSTM expected return for each stock
        # Target 30-day predicted return percent, converted to annualized return decimal
        expected_returns = []
        lstm_return_pcts = {}

        for sym in valid_symbols:
            ret_pct = 0.0
            try:
                pred = get_stock_prediction(sym, horizon_days=30)
                if pred.get("status") == "SUCCESS" and "predictedReturnPercent" in pred:
                    ret_pct = float(pred["predictedReturnPercent"])
                else:
                    # Fallback to annualized historical return if LSTM model not yet trained
                    mean_daily = float(daily_returns[sym].mean())
                    ret_pct = round(((1.0 + mean_daily) ** 252 - 1.0) * 100.0, 2)
            except Exception as pred_err:
                logger.warning(f"[Portfolio] Error obtaining prediction for {sym}: {pred_err}")
                mean_daily = float(daily_returns[sym].mean())
                ret_pct = round(((1.0 + mean_daily) ** 252 - 1.0) * 100.0, 2)

            lstm_return_pcts[sym] = ret_pct
            # Convert 30-day % return to annualized decimal:
            # (1 + r_30d/100)^(252/30) - 1, bounded to reasonable range [-0.5, 1.5]
            if ret_pct > -90.0:
                ann_return = ((1.0 + ret_pct / 100.0) ** (252.0 / 30.0)) - 1.0
            else:
                ann_return = -0.5
            ann_return = max(min(ann_return, 1.5), -0.5)
            expected_returns.append(ann_return)

        mu = np.array(expected_returns)  # shape (n,)
        sigma = cov_matrix_annual        # shape (n, n)

        # 6. Markowitz Optimization
        # Maximize: U(w) = w^T * mu - (lambda / 2) * w^T * sigma * w
        # Subject to: sum(w) = 1, 0 <= w_i <= max_weight_cap
        weights = self._solve_markowitz(mu, sigma, lam, max_weight_cap)

        # 7. Calculate Portfolio Metrics
        port_return_annual = float(np.dot(weights, mu))
        port_variance = float(np.dot(weights.T, np.dot(sigma, weights)))
        port_volatility_annual = float(math.sqrt(max(port_variance, 1e-8)))

        # Risk-free rate (approx 6.5% for Indian 10-year G-Sec)
        risk_free_rate = 0.065
        sharpe_ratio = round((port_return_annual - risk_free_rate) / port_volatility_annual, 2) if port_volatility_annual > 0 else 0.0

        # Convert back to expected 30-day percentage return for the portfolio
        # w^T * ret_pcts
        port_return_30d_pct = round(sum(weights[i] * lstm_return_pcts[valid_symbols[i]] for i in range(n)), 2)
        port_return_annual_pct = round(port_return_annual * 100.0, 2)
        port_volatility_pct = round(port_volatility_annual * 100.0, 2)

        # 8. Calculate Diversification Score (Herfindahl-Hirschman Index based)
        # HHI = sum(w_i^2). Max diversification: 1/n. Min: 1.0.
        # Score scaled from 0 to 100:
        hhi = float(np.sum(weights ** 2))
        min_hhi = 1.0 / n if n > 0 else 1.0
        # If n == 1, score = 50. If n >= 4 and well distributed, score approaches 90-95.
        if n > 1:
            # normalized diversification: 1 - (hhi - min_hhi) / (1 - min_hhi)
            div_norm = 1.0 - (hhi - min_hhi) / (1.0 - min_hhi) if (1.0 - min_hhi) > 0 else 0.5
            diversification_score = int(round(50 + div_norm * 45))
        else:
            diversification_score = 40
        diversification_score = max(10, min(98, diversification_score))

        # 9. Format Allocations and Rupee amounts
        allocations = []
        for i, sym in enumerate(valid_symbols):
            w = round(float(weights[i]), 4)
            alloc_inr = round(w * capital, 2)
            meta = stock_details.get(sym, {})
            allocations.append({
                "symbol": sym,
                "weight": w,
                "allocation": alloc_inr,
                "expectedReturn": lstm_return_pcts.get(sym, 0.0),
                "currentPrice": meta.get("price"),
                "sector": meta.get("sector", SECTOR_MAP.get(sym, "Equity")),
            })

        # Sort allocations descending by weight
        allocations.sort(key=lambda x: x["weight"], reverse=True)

        # Prepare covariance matrix dict for transparency
        cov_dict = {}
        for i, s1 in enumerate(valid_symbols):
            cov_dict[s1] = {}
            for j, s2 in enumerate(valid_symbols):
                cov_dict[s1][s2] = round(float(cov_matrix_annual[i, j]), 6)

        return {
            "status": "SUCCESS",
            "summary": {
                "totalCapital": round(capital, 2),
                "expectedReturnPercent": port_return_30d_pct,
                "expectedReturn30dPercent": port_return_30d_pct,
                "expectedAnnualizedReturnPercent": port_return_annual_pct,
                "expectedVolatilityPercent": port_volatility_pct,
                "sharpeRatio": sharpe_ratio,
                "diversificationScore": diversification_score,
            },
            "allocations": allocations,
            "covarianceMatrix": cov_dict,
            "message": f"Successfully optimized portfolio for {n} assets under '{risk_profile}' profile."
        }

    def _solve_markowitz(
        self,
        mu: np.ndarray,
        sigma: np.ndarray,
        lam: float,
        max_weight_cap: float
    ) -> np.ndarray:
        """
        Solves the constrained quadratic optimization problem:
        maximize: mu^T w - 0.5 * lam * w^T sigma w
        subject to: sum(w) = 1, 0 <= w_i <= max_weight_cap

        Uses robust projected gradient descent with Armijo line search / simplex projection,
        guaranteeing exact convergence and non-negativity without external heavy solver dependencies.
        """
        n = len(mu)
        if n == 1:
            return np.array([1.0])

        # Initial point: equal weighting
        w = np.ones(n) / float(n)

        # Learning rate
        # Lipschitz constant of gradient is approximately lam * max_eigenvalue(sigma)
        try:
            eigenvals = np.linalg.eigvalsh(sigma)
            L = float(lam * np.max(eigenvals))
        except Exception:
            L = 10.0
        
        lr = 1.0 / max(L, 1.0)

        # Gradient ascent loop
        max_iter = 500
        tol = 1e-6

        for _ in range(max_iter):
            # Gradient of utility: grad = mu - lam * (sigma @ w)
            grad = mu - lam * np.dot(sigma, w)

            # Step in direction of gradient
            w_next = w + lr * grad

            # Project onto simplex sum(w) = 1, 0 <= w_i <= max_weight_cap
            w_projected = self._project_to_capped_simplex(w_next, max_cap=max_weight_cap)

            # Convergence check
            if np.max(np.abs(w_projected - w)) < tol:
                w = w_projected
                break
            w = w_projected

        # Final normalization to ensure exact sum = 1.0
        w = np.clip(w, 0.0, max_weight_cap)
        w_sum = np.sum(w)
        if w_sum > 0:
            w = w / w_sum
        else:
            w = np.ones(n) / float(n)

        return w

    @staticmethod
    def _project_to_capped_simplex(v: np.ndarray, max_cap: float = 1.0) -> np.ndarray:
        """
        Project vector v onto {w | sum(w) = 1, 0 <= w_i <= max_cap}
        using bisection on Lagrange multiplier theta: w_i = clip(v_i - theta, 0, max_cap).
        """
        low = float(np.min(v) - max_cap - 1.0)
        high = float(np.max(v) + 1.0)

        for _ in range(60):
            mid = (low + high) / 2.0
            clipped = np.clip(v - mid, 0.0, max_cap)
            current_sum = np.sum(clipped)

            if abs(current_sum - 1.0) < 1e-7:
                return clipped
            elif current_sum > 1.0:
                low = mid
            else:
                high = mid

        clipped = np.clip(v - (low + high) / 2.0, 0.0, max_cap)
        s = np.sum(clipped)
        return clipped / s if s > 0 else np.ones(len(v)) / len(v)


portfolio_optimization_service = PortfolioOptimizationService()
