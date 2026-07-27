/**
 * @file pages/RegisterPage.tsx
 * Professional FinTech Account Registration UI Page connected with React Hook Form, Zod Validation,
 * Supabase Auth / AuthContext, Risk Preference & Investment Experience parameters, and Loading/Error States.
 */

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { PageRoute, RiskPreference, InvestmentExperience } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { registerSchema, RegisterFormData } from '../utils/validationSchemas';
import { User, Mail, Lock, BrainCircuit, ArrowRight, CheckCircle2, AlertCircle, Loader2, Award } from 'lucide-react';

interface RegisterPageProps {
  onNavigate: (route: PageRoute) => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({ onNavigate }) => {
  const { register: registerAuth, error: authError, clearError } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      riskPreference: 'Moderate',
      investmentExperience: 'Intermediate',
    },
  });

  const selectedRisk = watch('riskPreference');
  const selectedExp = watch('investmentExperience');

  const onSubmit = async (data: RegisterFormData) => {
    setIsSubmitting(true);
    setFormError(null);
    clearError();

    try {
      await registerAuth({
        name: data.name,
        email: data.email,
        password: data.password,
        confirmPassword: data.confirmPassword,
        riskPreference: data.riskPreference as RiskPreference,
        investmentExperience: data.investmentExperience as InvestmentExperience,
      });
      onNavigate('dashboard');
    } catch (err: any) {
      setFormError(err.message || 'Registration failed. Please check form inputs.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-between font-sans">
      <Header currentRoute="register" onNavigate={onNavigate} />

      <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-6 bg-white p-8 rounded-3xl border border-slate-200/90 shadow-xl relative overflow-hidden">
          {/* Top Decorative Blue Accent Bar */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#2563EB] to-[#38BDF8]" />

          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#0F172A] text-white flex items-center justify-center mx-auto shadow-md">
              <BrainCircuit className="w-7 h-7 text-sky-400" />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Create FinAI Account</h2>
            <p className="text-xs text-slate-500">
              Major Project Architecture • Register User & Set Initial AI Model Parameters
            </p>
          </div>

          {/* Error Banner */}
          {(formError || authError) && (
            <div className="p-3 bg-red-50 rounded-xl border border-red-200 text-xs text-red-700 flex items-start gap-2 animate-fadeIn">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{formError || authError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Full Name"
              type="text"
              placeholder="e.g. Chinmay Gowda"
              icon={<User className="w-4 h-4" />}
              {...register('name')}
              error={errors.name?.message}
            />

            <Input
              label="Academic Email Address"
              type="email"
              placeholder="name@project.edu"
              icon={<Mail className="w-4 h-4" />}
              {...register('email')}
              error={errors.email?.message}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Password"
                type="password"
                placeholder="Password"
                icon={<Lock className="w-4 h-4" />}
                {...register('password')}
                error={errors.password?.message}
              />
              <Input
                label="Confirm Password"
                type="password"
                placeholder="Confirm"
                icon={<Lock className="w-4 h-4" />}
                {...register('confirmPassword')}
                error={errors.confirmPassword?.message}
              />
            </div>

            {/* Risk Preference Select */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Initial Risk Profile (For Markowitz Engine)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['Conservative', 'Moderate', 'Aggressive'] as const).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setValue('riskPreference', level, { shouldValidate: true })}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                      selectedRisk === level
                        ? 'bg-blue-50 border-blue-600 text-blue-700 shadow-2xs'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
              {errors.riskPreference && (
                <p className="text-[11px] text-red-500 mt-1">{errors.riskPreference.message}</p>
              )}
            </div>

            {/* Investment Experience Select */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-blue-600" />
                <span>Investment Experience Level</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['Beginner', 'Intermediate', 'Advanced'] as const).map((exp) => (
                  <button
                    key={exp}
                    type="button"
                    onClick={() => setValue('investmentExperience', exp, { shouldValidate: true })}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                      selectedExp === exp
                        ? 'bg-slate-900 border-slate-900 text-white shadow-2xs'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {exp}
                  </button>
                ))}
              </div>
              {errors.investmentExperience && (
                <p className="text-[11px] text-red-500 mt-1">{errors.investmentExperience.message}</p>
              )}
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={isSubmitting}
              className="w-full mt-2 flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Complete Registration & Launch UI</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </Button>
          </form>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>Registration initializes Supabase Auth profile & stores risk preference parameters.</span>
          </div>

          <div className="text-center pt-2 border-t border-slate-100 text-xs text-slate-500">
            Already registered?{' '}
            <button
              onClick={() => onNavigate('login')}
              className="text-blue-600 font-bold hover:underline"
            >
              Sign in here
            </button>
          </div>
        </div>
      </div>

      <Footer onNavigate={onNavigate} />
    </div>
  );
};
