/**
 * @file pages/ProfilePage.tsx
 * User Profile & Model Preference Settings Page connected to AuthContext, Supabase, and UserService.
 */

import React, { useState, useEffect } from 'react';
import { AppLayout } from '../components/layout/AppLayout';
import { PlaceholderCard } from '../components/ui/PlaceholderCard';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { PageRoute, RiskPreference, InvestmentExperience } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { User, Mail, Shield, Bell, CheckCircle2, Save, LogOut, Award, Calendar, AlertCircle } from 'lucide-react';

interface Props {
  onNavigate: (route: PageRoute) => void;
}

export const ProfilePage: React.FC<Props> = ({ onNavigate }) => {
  const { user, updateProfile, logout } = useAuth();

  const [userName, setUserName] = useState(user?.name || '');
  const [userEmail, setUserEmail] = useState(user?.email || '');
  const [riskPreference, setRiskPreference] = useState<RiskPreference>(user?.riskPreference || user?.riskTolerance || 'Moderate');
  const [investmentExperience, setInvestmentExperience] = useState<InvestmentExperience>(user?.investmentExperience || 'Intermediate');
  
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setUserName(user.name);
      setUserEmail(user.email);
      setRiskPreference(user.riskPreference || user.riskTolerance || 'Moderate');
      setInvestmentExperience(user.investmentExperience || 'Intermediate');
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setUpdateError(null);
    try {
      await updateProfile({
        name: userName,
        email: userEmail,
        riskPreference,
        riskTolerance: riskPreference,
        investmentExperience,
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      setUpdateError(err.message || 'Failed to update preferences.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    onNavigate('login');
  };

  return (
    <AppLayout currentRoute="profile" onNavigate={onNavigate}>
      <PlaceholderCard
        title="User Account & Model Preferences"
        category="Profile Module"
        description="Manage project user identity, risk tolerance parameters for Markowitz allocation optimization, and investment experience baseline."
        icon={<User className="w-6 h-6" />}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* User Card Header */}
          <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 flex flex-col items-center text-center space-y-3">
            <img
              src={user?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250'}
              alt={userName}
              className="w-20 h-20 rounded-full object-cover ring-4 ring-blue-500/30"
            />
            <div>
              <h3 className="font-bold text-lg text-white">{userName}</h3>
              <p className="text-xs text-slate-400">{user?.role || 'Academic Researcher'}</p>
            </div>
            <div className="px-3 py-1 bg-blue-500/20 text-sky-300 rounded-full text-xs font-mono border border-sky-400/30 flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              <span>Created: {user?.joinedDate || 'Major Project'}</span>
            </div>

            {/* Logout Action */}
            <div className="pt-4 w-full border-t border-slate-800">
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="w-full text-red-400 border-slate-700 hover:bg-red-500/10 hover:border-red-500/30"
                icon={<LogOut className="w-4 h-4" />}
              >
                Sign Out Session
              </Button>
            </div>
          </div>

          {/* Form Controls */}
          <form onSubmit={handleSave} className="md:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 space-y-5">
            <h4 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100 flex items-center justify-between">
              <span>Personal Information & Account State</span>
              {savedSuccess && (
                <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Preferences Updated!
                </span>
              )}
            </h4>

            {updateError && (
              <div className="p-3 bg-red-50 text-red-700 border border-red-200 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{updateError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                icon={<User className="w-4 h-4" />}
                required
              />
              <Input
                label="Academic Email"
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
                icon={<Mail className="w-4 h-4" />}
                required
              />
            </div>

            {/* Risk Tolerance Tuning */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                Allocation Risk Preference Setting
              </label>
              <div className="grid grid-cols-3 gap-3">
                {(['Conservative', 'Moderate', 'Aggressive'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRiskPreference(r)}
                    className={`p-3 rounded-xl border text-xs font-bold transition-all ${
                      riskPreference === r
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {/* Investment Experience */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-blue-600" />
                <span>Investment Experience Level</span>
              </label>
              <div className="grid grid-cols-3 gap-3">
                {(['Beginner', 'Intermediate', 'Advanced'] as const).map((exp) => (
                  <button
                    key={exp}
                    type="button"
                    onClick={() => setInvestmentExperience(exp)}
                    className={`p-3 rounded-xl border text-xs font-bold transition-all ${
                      investmentExperience === exp
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {exp}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={isSaving}
                icon={<Save className="w-4 h-4" />}
              >
                {isSaving ? 'Saving...' : 'Save Preferences'}
              </Button>
            </div>
          </form>
        </div>
      </PlaceholderCard>
    </AppLayout>
  );
};
