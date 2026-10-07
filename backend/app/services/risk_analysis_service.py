"""
Quantitative Risk Analysis Service.
Calculates real historical risk metrics (Sharpe ratio, Beta against NIFTY 50,
Maximum Drawdown, Historical 1-Day VaR 95%, Stress Testing, Composite Risk Score)
using real NSE historical market data.
"""

import math
import logging
import numpy as np
import pandas as pd
from typing import List, Dict, Any, Tuple

from app.services.market_data_service import MarketDataService

logger = logging.getLogger("risk_analysis_service")
market_data_service = MarketDataService()

# Risk-free rate: Indian 10-Year Government Bond Yield (6.5% annualized)
RISK_FREE_RATE_ANNUAL = 0.065

# Primary benchmark ticker for Indian equities (NIFTY 50 index)
BENCHMARK_TICKER = "^NSEI"
FALLBACK_BENCHMARKS = ["NIFTYBEES.NS", "^BSESN"]

class RiskAnalysisService:
    """
    Evaluates real market risk and downside volatility for an actual optimized portfolio.
    """

    def analyze_portfolio_risk(self, capital: float, allocations: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Executes quantitative risk assessment using 1-year historical daily returns from NSE.
        
        Args:
            capital: Total portfolio capital in INR (> 0)
            allocations: List of dicts with 'symbol' (str) and 'weight' (float >= 0)
            
        Returns:
            Dict conforming to RiskAnalysisResponse schema.
        """
        if capital <= 0:
            raise ValueError("Capital must be strictly positive.")

        if not allocations:
            raise ValueError("Allocations list cannot be empty.")

        # 1. Normalize and filter allocations
        positive_allocations: Dict[str, float] = {}
        for item in allocations:
            sym = str(item.get("symbol", "")).strip().upper()
            weight = float(item.get("weight", 0.0))
            if sym and weight > 0:
                positive_allocations[sym] = positive_allocations.get(sym, 0.0) + weight

        if not positive_allocations:
            raise ValueError("At least one stock in the portfolio must have a positive allocation weight.")

        total_weight = sum(positive_allocations.values())
        if total_weight <= 0:
            raise ValueError("Sum of allocation weights must be greater than zero.")

        # Re-normalize weights so they sum exactly to 1.0
        normalized_weights: Dict[str, float] = {
            s: w / total_weight for s, w in positive_allocations.items()
        }

        # 2. Fetch historical daily closing prices for each stock (approx 1 year: 252 trading days)
        closing_prices: Dict[str, pd.Series] = {}
        for sym in normalized_weights.keys():
            try:
                df, _ = market_data_service.get_historical_data_df(sym, period="1y")
                if not df.empty and len(df) >= 20 and "Close" in df.columns:
                    closing_prices[sym] = df["Close"].astype(float)
                else:
                    logger.warning(f"[Risk] Insufficient historical data rows ({len(df)}) for {sym}")
            except Exception as err:
                logger.warning(f"[Risk] Error retrieving history for {sym}: {err}")

        valid_symbols = [s for s in normalized_weights.keys() if s in closing_prices]
        if not valid_symbols:
            raise ValueError("Unable to retrieve sufficient historical market data for the allocated portfolio assets.")

        # Re-normalize weights across symbols that have verified historical data
        active_weight_sum = sum(normalized_weights[s] for s in valid_symbols)
        if active_weight_sum <= 0:
            raise ValueError("Allocated assets with historical data have zero cumulative weight.")

        final_weights: Dict[str, float] = {
            s: normalized_weights[s] / active_weight_sum for s in valid_symbols
        }

        # 3. Fetch benchmark historical data (NIFTY 50: ^NSEI)
        benchmark_series: pd.Series = pd.Series(dtype=float)
        candidate_benchmarks = [BENCHMARK_TICKER] + FALLBACK_BENCHMARKS
        for b_ticker in candidate_benchmarks:
            try:
                b_df, _ = market_data_service.get_historical_data_df(b_ticker, period="1y")
                if not b_df.empty and len(b_df) >= 20 and "Close" in b_df.columns:
                    benchmark_series = b_df["Close"].astype(float)
                    logger.info(f"[Risk] Using benchmark {b_ticker} with {len(benchmark_series)} data points.")
                    break
            except Exception as b_err:
                logger.debug(f"[Risk] Benchmark {b_ticker} retrieval failed: {b_err}")

        if benchmark_series.empty:
            raise ValueError("Unable to retrieve benchmark market data (NIFTY 50) for beta and scenario modeling.")

        # 4. Align prices to common dates and calculate daily percentage returns
        price_dict = {s: closing_prices[s] for s in valid_symbols}
        price_dict["__BENCHMARK__"] = benchmark_series
        aligned_df = pd.DataFrame(price_dict).ffill().bfill().dropna()

        if len(aligned_df) < 15:
            raise ValueError("Insufficient overlapping trading days between portfolio assets and benchmark index.")

        returns_df = aligned_df.pct_change().dropna()
        if len(returns_df) < 10:
            raise ValueError("Insufficient return data points to compute risk metrics.")

        # 5. Compute portfolio daily returns: R_{p,t} = sum(w_i * R_{i,t})
        weight_vector = np.array([final_weights[s] for s in valid_symbols], dtype=float)
        asset_returns_matrix = returns_df[valid_symbols].values  # shape (T, n)
        port_daily_returns = np.dot(asset_returns_matrix, weight_vector)  # shape (T,)
        bench_daily_returns = returns_df["__BENCHMARK__"].values  # shape (T,)

        # 6. Annualized Portfolio Return & Volatility
        mean_daily_return = float(np.mean(port_daily_returns))
        port_annualized_return = mean_daily_return * 252.0
        daily_volatility = float(np.std(port_daily_returns, ddof=1))
        annualized_volatility = daily_volatility * math.sqrt(252.0)
        annualized_volatility_pct = round(annualized_volatility * 100.0, 2)
        annualized_return_pct = round(port_annualized_return * 100.0, 2)

        # 7. Annualized Sharpe Ratio (Rf = 6.5%)
        sharpe_ratio = round((port_annualized_return - RISK_FREE_RATE_ANNUAL) / max(annualized_volatility, 1e-6), 2)

        # 8. Portfolio Beta relative to NIFTY 50: Beta = Cov(Rp, Rm) / Var(Rm)
        bench_variance = float(np.var(bench_daily_returns, ddof=1))
        cov_port_bench = float(np.cov(port_daily_returns, bench_daily_returns)[0, 1])
        portfolio_beta = round(cov_port_bench / max(bench_variance, 1e-8), 2)

        # Calculate individual asset betas and volatilities
        asset_betas: Dict[str, float] = {}
        asset_vols_pct: Dict[str, float] = {}
        for s in valid_symbols:
            asset_ret_series = returns_df[s].values
            cov_i_m = float(np.cov(asset_ret_series, bench_daily_returns)[0, 1])
            asset_beta = round(cov_i_m / max(bench_variance, 1e-8), 2)
            asset_betas[s] = asset_beta
            asset_vol = float(np.std(asset_ret_series, ddof=1)) * math.sqrt(252.0) * 100.0
            asset_vols_pct[s] = round(asset_vol, 2)

        # 9. Maximum Historical Drawdown (MDD) from cumulative equity curve
        cum_equity_curve = np.cumprod(1.0 + port_daily_returns)
        running_max = np.maximum.accumulate(cum_equity_curve)
        drawdowns = (cum_equity_curve - running_max) / running_max
        max_drawdown_dec = float(np.min(drawdowns))  # negative decimal, e.g. -0.124
        max_drawdown_pct = round(max_drawdown_dec * 100.0, 2)

        # 10. Historical 1-Day Value at Risk (VaR 95%)
        # 5th percentile of daily portfolio returns distribution
        var_5th_pctile_dec = float(np.percentile(port_daily_returns, 5))
        var95_percent = round(var_5th_pctile_dec * 100.0, 2)  # negative percentage, e.g. -2.1%
        var95_amount = round(capital * abs(var_5th_pctile_dec), 2)

        # 11. Deterministic Scenario Stress Tests
        # A. Market Shock: NIFTY 50 falls by 15%
        shock_15_ret_pct = round(portfolio_beta * (-15.0), 2)
        shock_15_amount = round(capital * (shock_15_ret_pct / 100.0), 2)

        # B. Bull Rally: NIFTY 50 rises by 15%
        rally_15_ret_pct = round(portfolio_beta * 15.0, 2)
        rally_15_amount = round(capital * (rally_15_ret_pct / 100.0), 2)

        # C. Severe Market Stress: NIFTY 50 falls by 25%
        shock_25_ret_pct = round(portfolio_beta * (-25.0), 2)
        shock_25_amount = round(capital * (shock_25_ret_pct / 100.0), 2)

        stress_tests = [
            {
                "name": "Market Shock (-15%)",
                "marketShockPercent": -15.0,
                "portfolioImpactPercent": shock_15_ret_pct,
                "portfolioImpactAmount": shock_15_amount,
                "explanation": f"Simulates a broad -15% correction in NIFTY 50 based on historical portfolio beta ({portfolio_beta}).",
            },
            {
                "name": "Bull Rally (+15%)",
                "marketShockPercent": 15.0,
                "portfolioImpactPercent": rally_15_ret_pct,
                "portfolioImpactAmount": rally_15_amount,
                "explanation": f"Simulates a +15% expansion in NIFTY 50 based on portfolio upside participation (beta: {portfolio_beta}).",
            },
            {
                "name": "Severe Market Stress (-25%)",
                "marketShockPercent": -25.0,
                "portfolioImpactPercent": shock_25_ret_pct,
                "portfolioImpactAmount": shock_25_amount,
                "explanation": f"Simulates acute market distress with a -25% drawdown in the NIFTY 50 benchmark index.",
            },
        ]

        # 12. Composite Risk Score (0 to 100)
        # Methodology:
        # - Annualized Volatility (0-40 pts): maps 10% -> 0 pts, 35% -> 40 pts
        # - Max Drawdown (0-30 pts): maps 5% -> 0 pts, 30% -> 30 pts
        # - 1-Day VaR 95% (0-20 pts): maps 1.0% -> 0 pts, 3.5% -> 20 pts
        # - Portfolio Beta (0-10 pts): maps 0.7 -> 0 pts, 1.5 -> 10 pts
        vol_pts = min(max((annualized_volatility_pct - 10.0) / 25.0 * 40.0, 0.0), 40.0)
        mdd_pts = min(max((abs(max_drawdown_pct) - 5.0) / 25.0 * 30.0, 0.0), 30.0)
        var_pts = min(max((abs(var95_percent) - 1.0) / 2.5 * 20.0, 0.0), 20.0)
        beta_pts = min(max((portfolio_beta - 0.7) / 0.8 * 10.0, 0.0), 10.0)
        composite_score = int(round(vol_pts + mdd_pts + var_pts + beta_pts))
        composite_score = max(0, min(100, composite_score))

        if composite_score < 35:
            risk_level = "Low Risk"
        elif composite_score <= 65:
            risk_level = "Moderate Risk"
        else:
            risk_level = "High Risk"

        # 13. Analyzed Holdings breakdown
        analyzed_holdings = [
            {
                "symbol": s,
                "weight": round(final_weights[s], 4),
                "allocationAmount": round(capital * final_weights[s], 2),
                "assetBeta": asset_betas.get(s, 1.0),
                "annualizedVolatilityPercent": asset_vols_pct.get(s, 0.0),
            }
            for s in valid_symbols
        ]

        return {
            "status": "SUCCESS",
            "capital": capital,
            "metrics": {
                "sharpeRatio": sharpe_ratio,
                "portfolioBeta": portfolio_beta,
                "maxDrawdownPercent": max_drawdown_pct,
                "var95Percent": var95_percent,
                "var95Amount": var95_amount,
                "annualizedVolatilityPercent": annualized_volatility_pct,
                "annualizedReturnPercent": annualized_return_pct,
            },
            "riskAssessment": {
                "riskScore": composite_score,
                "riskLevel": risk_level,
                "methodologyNote": "Internal composite index (0-100) combining annualized volatility, historical maximum drawdown, 1-day 95% VaR, and beta relative to NIFTY 50.",
            },
            "stressTests": stress_tests,
            "analyzedHoldings": analyzed_holdings,
            "message": f"Risk assessment successfully calculated from {len(returns_df)} daily historical trading returns.",
        }

risk_analysis_service = RiskAnalysisService()
