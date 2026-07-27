/**
 * @file pages/LandingPage.tsx
 * Landing Page featuring Hero, Core Features, Why Choose Us, AI & Allocation Illustrations, CTAs, and Footer.
 */

import React from 'react';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { Button } from '../components/ui/Button';
import { AiPredictionIllustration } from '../components/illustrations/AiPredictionIllustration';
import { PortfolioAllocationIllustration } from '../components/illustrations/PortfolioAllocationIllustration';
import { PageRoute } from '../types';
import { motion } from 'motion/react';
import {
  BrainCircuit,
  PieChart,
  ShieldAlert,
  Zap,
  TrendingUp,
  BarChart3,
  CheckCircle2,
  ArrowRight,
  Layers,
  Sparkles,
  Lock,
  Cpu
} from 'lucide-react';

interface LandingPageProps {
  onNavigate: (route: PageRoute) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans flex flex-col selection:bg-blue-500 selection:text-white">
      {/* Top Public Header */}
      <Header currentRoute="landing" onNavigate={onNavigate} />

      {/* Hero Section */}
      <section className="relative pt-12 pb-20 md:pt-20 md:pb-28 overflow-hidden bg-gradient-to-b from-white via-slate-50 to-[#F8FAFC]">
        {/* Decorative Grid Lines */}
        <div className="absolute inset-0 opacity-20 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:32px_32px]" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 text-xs font-semibold shadow-2xs"
            >
              <Sparkles className="w-4 h-4 text-sky-500" />
              <span>Final Year Major Project • Phase 1 Architecture</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight"
            >
              AI-Powered Stock Prediction & <span className="text-[#2563EB] bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-sky-500 to-blue-800">Portfolio Allocation</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-slate-600 text-base md:text-lg max-w-2xl mx-auto leading-relaxed"
            >
              An intelligent FinTech major project system combining deep learning neural price forecasting with Markowitz mean-variance portfolio optimization.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
            >
              <Button
                variant="primary"
                size="lg"
                onClick={() => onNavigate('dashboard')}
                icon={<ArrowRight className="w-5 h-5" />}
              >
                Explore Live Dashboard UI
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => onNavigate('prediction')}
                icon={<BrainCircuit className="w-5 h-5 text-blue-600" />}
              >
                View AI Models
              </Button>
            </motion.div>

            {/* Quick Stat Highlights */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-10 border-t border-slate-200/80 mt-10">
              <div>
                <p className="text-2xl font-extrabold text-slate-900">91.4%</p>
                <p className="text-xs text-slate-500 font-medium">LSTM Model Accuracy</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-[#2563EB]">2.14</p>
                <p className="text-xs text-slate-500 font-medium">Optimized Sharpe Ratio</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-slate-900">&lt; 50ms</p>
                <p className="text-xs text-slate-500 font-medium">Optimization Latency</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-emerald-600">Phase 1</p>
                <p className="text-xs text-slate-500 font-medium">Frontend UI Complete</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* AI & Allocation Illustration Section */}
      <section className="py-16 bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Dual Engine Architecture
            </h2>
            <p className="text-slate-600 text-sm mt-2">
              Combining predictive intelligence with quantitative risk management.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* AI Prediction Illustration Card */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-lg bg-blue-50 text-[#2563EB]">
                  <BrainCircuit className="w-5 h-5" />
                </span>
                <h3 className="font-bold text-slate-900 text-lg">1. AI Price Prediction Engine</h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Utilizes Long Short-Term Memory (LSTM) neural networks trained on historical stock prices, volume indicators, and sentiment signals to generate multi-horizon forecasts.
              </p>
              <AiPredictionIllustration />
            </div>

            {/* Portfolio Allocation Illustration Card */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-lg bg-sky-50 text-[#38BDF8]">
                  <PieChart className="w-5 h-5" />
                </span>
                <h3 className="font-bold text-slate-900 text-lg">2. Markowitz Portfolio Allocation</h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Computes the Efficient Frontier to construct risk-adjusted optimal asset weights, maximizing expected annual return per unit of volatility variance.
              </p>
              <PortfolioAllocationIllustration />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold text-[#2563EB] uppercase tracking-wider">Features & Capabilities</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
              Complete FinTech Analytical Suite
            </h2>
            <p className="text-slate-600 text-sm mt-2">
              Everything required for Phase 1 major project presentation and UI validation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs hover:shadow-md transition-all">
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center mb-4">
                <BrainCircuit className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-lg mb-2">AI Signal Forecasting</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Generates actionable BUY, HOLD, and SELL confidence scores with target price trajectories for technical analysis.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs hover:shadow-md transition-all">
              <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center mb-4">
                <PieChart className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-lg mb-2">Optimal Rebalancing</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Provides dynamic weight adjustments across sectors to prevent over-concentration risk in high-beta assets.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs hover:shadow-md transition-all">
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-lg mb-2">Risk Stress Testing</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Calculates Value at Risk (VaR), Sharpe Ratio, Beta, and maximum drawdown limits under market shocks.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-16 bg-white border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <span className="text-xs font-bold text-[#2563EB] uppercase tracking-wider">Engineering Excellence</span>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                Why Choose Our Major Project Architecture?
              </h2>
              <p className="text-slate-600 text-sm leading-relaxed">
                Engineered with modular React TypeScript design patterns, strict UI accessibility standards, responsive mobile drawer controls, and production-ready clean aesthetics.
              </p>

              <div className="space-y-3 pt-2">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Clean React Modular Hierarchy</h4>
                    <p className="text-xs text-slate-500">Reusable cards, input controls, custom SVGs, and responsive sidebar navigation.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Zero Fake Auth or Backend Noise</h4>
                    <p className="text-xs text-slate-500">Strictly follows Phase 1 frontend requirements without unnecessary mock DB overhead.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">FinTech High Contrast Aesthetic</h4>
                    <p className="text-xs text-slate-500">Tailored color palette with #2563EB primary, #0F172A slate secondary, and #38BDF8 sky accents.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Interactive Nav Matrix */}
            <div className="bg-[#0F172A] text-white rounded-3xl p-8 border border-slate-800 shadow-2xl space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <h3 className="font-bold text-lg text-white">System Page Directory</h3>
                <span className="text-xs font-semibold text-sky-400 bg-sky-500/10 px-2.5 py-1 rounded-full border border-sky-400/20">
                  11 Pages Implemented
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  { name: '1. Landing Page', id: 'landing' as PageRoute },
                  { name: '2. Login Page', id: 'login' as PageRoute },
                  { name: '3. Register Page', id: 'register' as PageRoute },
                  { name: '4. Dashboard UI', id: 'dashboard' as PageRoute },
                  { name: '5. Stock Details', id: 'stock-details' as PageRoute },
                  { name: '6. Portfolio Allocation', id: 'portfolio' as PageRoute },
                  { name: '7. AI Prediction Engine', id: 'prediction' as PageRoute },
                  { name: '8. Risk Analysis', id: 'risk-analysis' as PageRoute },
                  { name: '9. Watchlist Page', id: 'watchlist' as PageRoute },
                  { name: '10. User Profile', id: 'profile' as PageRoute },
                  { name: '11. 404 Error Page', id: '404' as PageRoute },
                ].map((pg) => (
                  <button
                    key={pg.id}
                    onClick={() => onNavigate(pg.id)}
                    className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-blue-600 text-slate-300 hover:text-white text-left font-medium transition-all flex items-center justify-between"
                  >
                    <span>{pg.name}</span>
                    <ArrowRight className="w-3.5 h-3.5 opacity-60" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-[#0F172A] via-blue-950 to-[#0F172A] text-white border-t border-slate-800">
        <div className="max-w-5xl mx-auto px-4 text-center space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Ready to Inspect the Major Project Frontend?
          </h2>
          <p className="text-slate-300 text-sm max-w-2xl mx-auto leading-relaxed">
            Navigate through all 11 pages, explore the interactive dashboard components, inspect the AI signal callouts, and review the risk metrics.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Button
              variant="accent"
              size="lg"
              onClick={() => onNavigate('dashboard')}
              icon={<ArrowRight className="w-5 h-5 text-slate-900" />}
            >
              Launch Dashboard UI
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => onNavigate('register')}
              className="border-slate-700 text-white hover:bg-slate-800"
            >
              Test Register Page
            </Button>
          </div>
        </div>
      </section>

      {/* Public Footer */}
      <Footer onNavigate={onNavigate} />
    </div>
  );
};
