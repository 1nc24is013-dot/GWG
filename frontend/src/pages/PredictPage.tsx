import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  RotateCcw,
  AlertCircle,
  ShieldCheck,
  Check,
  Zap,
  ArrowRight
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../i18n/useTranslation';
import { PredictResponse } from '../types';

export const PredictPage: React.FC = () => {
  const { user } = useAuth();
  const { t, translateBranch, translateCategoryName } = useTranslation();
  const navigate = useNavigate();

  const [kcetRank, setKcetRank] = useState<string>('12000');
  const [examYear] = useState<number>(2026);
  const [category, setCategory] = useState<string>('GM');
  const [annualBudget, setAnnualBudget] = useState<string>('150000');
  const [budgetScope, setBudgetScope] = useState<'tuition_only' | 'total_annual'>('tuition_only');
  const [willingToRelocate, setWillingToRelocate] = useState<boolean>(true);
  const [saveToProfile] = useState<boolean>(true);

  const [selectedBranches, setSelectedBranches] = useState<string[]>([
    'Computer Science & Engineering',
    'Information Science & Engineering'
  ]);

  // Metadata
  const [categories, setCategories] = useState<any[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorKey, setErrorKey] = useState<'invalidRank' | 'invalidBudget' | 'failed' | null>(null);
  const [customError, setCustomError] = useState<string | null>(null);

  useEffect(() => {
    const fetchInit = async () => {
      try {
        const [cats, profile] = await Promise.all([
          api.getCategories().catch(() => []),
          user ? api.getProfile().catch(() => null) : Promise.resolve(null)
        ]);
        setCategories(cats);

        if (profile) {
          if (profile.kcet_rank) setKcetRank(String(profile.kcet_rank));
          if (profile.category_code) setCategory(profile.category_code);
          if (profile.annual_budget) setAnnualBudget(String(profile.annual_budget));
          if (profile.budget_scope) setBudgetScope(profile.budget_scope);
          if (profile.willing_to_relocate !== undefined) setWillingToRelocate(profile.willing_to_relocate);
          if (profile.preferred_branches && profile.preferred_branches.length > 0) {
            setSelectedBranches(profile.preferred_branches);
          }
        }
      } catch (e) {
        console.error(e);
      }
    };
    fetchInit();
  }, [user]);

  const handleBranchToggle = (branchName: string) => {
    if (selectedBranches.includes(branchName)) {
      setSelectedBranches(selectedBranches.filter(b => b !== branchName));
    } else {
      setSelectedBranches([...selectedBranches, branchName]);
    }
  };

  const handleSelectBranchPreset = (preset: 'circuit' | 'core' | 'all' | 'clear') => {
    if (preset === 'circuit') {
      setSelectedBranches([
        'Computer Science & Engineering',
        'Information Science & Engineering',
        'Electronics & Communication Engineering',
        'Artificial Intelligence & Machine Learning'
      ]);
    } else if (preset === 'core') {
      setSelectedBranches([
        'Mechanical Engineering',
        'Civil Engineering',
        'Electrical & Electronics Engineering'
      ]);
    } else if (preset === 'all') {
      setSelectedBranches([
        'Computer Science & Engineering',
        'Information Science & Engineering',
        'Electronics & Communication Engineering',
        'Artificial Intelligence & Machine Learning',
        'Mechanical Engineering',
        'Civil Engineering',
        'Electrical & Electronics Engineering',
        'Biotechnology'
      ]);
    } else {
      setSelectedBranches([]);
    }
  };

  const handleReset = () => {
    setKcetRank('15000');
    setCategory('GM');
    setAnnualBudget('150000');
    setBudgetScope('tuition_only');
    setSelectedBranches(['Computer Science & Engineering']);
    setWillingToRelocate(true);
    setErrorKey(null);
    setCustomError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorKey(null);
    setCustomError(null);

    const rankNum = parseInt(kcetRank, 10);
    const budgetNum = parseFloat(annualBudget);

    if (isNaN(rankNum) || rankNum <= 0) {
      setErrorKey('invalidRank');
      return;
    }
    if (isNaN(budgetNum) || budgetNum <= 0) {
      setErrorKey('invalidBudget');
      return;
    }

    setSubmitting(true);
    try {
      const response: PredictResponse = await api.predict({
        kcet_rank: rankNum,
        exam_year: examYear,
        category,
        annual_budget: budgetNum,
        budget_scope: budgetScope,
        preferred_branches: selectedBranches,
        preferred_districts: [],
        willing_to_relocate: willingToRelocate,
        save_to_profile: user ? saveToProfile : false
      });

      navigate('/results', { state: { results: response } });
    } catch (err: any) {
      if (err.message) {
        setCustomError(err.message);
      } else {
        setErrorKey('failed');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const getRankBadgeInfo = () => {
    const r = parseInt(kcetRank, 10);
    if (isNaN(r) || r <= 0) return { title: t.predict.rankBadgeEmpty, color: 'text-slate-400 bg-slate-800' };
    if (r <= 3000) return { title: t.predict.rankBadgeTier1, color: 'text-amber-300 bg-amber-950/60 border-amber-500/40' };
    if (r <= 15000) return { title: t.predict.rankBadgeTier2, color: 'text-cyan-300 bg-cyan-950/60 border-cyan-500/40' };
    if (r <= 40000) return { title: t.predict.rankBadgeTier3, color: 'text-emerald-300 bg-emerald-950/60 border-emerald-500/40' };
    return { title: t.predict.rankBadgeTier4, color: 'text-indigo-300 bg-indigo-950/60 border-indigo-500/40' };
  };

  const rankInfo = getRankBadgeInfo();

  const activeError =
    errorKey === 'invalidRank'
      ? t.predict.errInvalidRank
      : errorKey === 'invalidBudget'
      ? t.predict.errInvalidBudget
      : errorKey === 'failed'
      ? t.predict.errFailed
      : customError;

  return (
    <div className="min-h-screen bg-[#080d1a] text-slate-100 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="glow-orb-blue top-10 left-10 opacity-60"></div>
      <div className="glow-orb-teal top-1/3 right-10 opacity-50"></div>
      <div className="glow-orb-purple bottom-10 left-1/3 opacity-40"></div>

      <div className="max-w-4xl mx-auto relative z-10">
        {/* Page Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-cyan-500/30 text-cyan-300 text-xs font-bold tracking-wide shadow-xs backdrop-blur-md mb-3">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{t.predict.badge}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
            {t.predict.titleMain}{' '}
            <span className="gradient-text">{t.predict.titleAccent}</span>
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 mt-3 leading-relaxed">
            {t.predict.subtitle}
          </p>
        </div>

        {activeError && (
          <div className="mb-8 p-4 bg-red-950/40 border border-red-500/40 text-red-200 rounded-2xl text-xs flex items-center gap-3 backdrop-blur-md shadow-lg">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
            <span className="font-medium">{activeError}</span>
          </div>
        )}

        {/* Prediction Form Container */}
        <form
          onSubmit={handleSubmit}
          className="glass-card rounded-3xl bg-slate-900/80 backdrop-blur-xl border border-slate-800 p-6 sm:p-10 shadow-2xl space-y-8"
        >
          {/* Section 1: Rank & Category */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-blue-600/30 border border-blue-500/40 text-blue-400 font-bold flex items-center justify-center text-xs">
                  1
                </div>
                <h2 className="text-base sm:text-lg font-bold text-white">
                  {t.predict.sec1Title}
                </h2>
              </div>
              <div className={`hidden sm:inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full border ${rankInfo.color}`}>
                <Zap className="w-3.5 h-3.5 shrink-0" />
                <span>{rankInfo.title}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* KCET Rank Input */}
              <div>
                <label className="block text-xs font-bold text-slate-200 uppercase tracking-wider mb-2">
                  {t.predict.rankLabel}
                </label>
                <div className="relative">
                  <input
                    type="number"
                    required
                    min={1}
                    max={500000}
                    value={kcetRank}
                    onChange={(e) => setKcetRank(e.target.value)}
                    placeholder={t.predict.rankPlaceholder}
                    className="glass-input w-full px-4 py-3.5 rounded-xl font-mono text-lg font-bold text-white placeholder-slate-500 focus:border-cyan-400"
                  />
                  <div className="absolute right-3.5 top-3.5 text-xs text-slate-400 font-mono">
                    UGCET-26
                  </div>
                </div>
                <span className="text-[11px] text-slate-400 mt-1.5 block">
                  {t.predict.rankHint}
                </span>
              </div>

              {/* Reservation Category */}
              <div>
                <label className="block text-xs font-bold text-slate-200 uppercase tracking-wider mb-2">
                  {t.predict.categoryLabel}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="glass-input w-full px-4 py-3.5 rounded-xl font-semibold text-white bg-slate-900 focus:border-cyan-400 text-sm"
                >
                  {categories.length > 0 ? (
                    categories.map((c) => (
                      <option key={c.id} value={c.category_code} className="bg-slate-900 text-white">
                        {c.category_code} — {translateCategoryName(c.category_code, c.category_name)}
                      </option>
                    ))
                  ) : (
                    <>
                      <option value="GM" className="bg-slate-900 text-white">GM — {translateCategoryName('GM', 'General Merit')}</option>
                      <option value="2A" className="bg-slate-900 text-white">2A — {translateCategoryName('2AG', 'Category 2A')}</option>
                      <option value="3A" className="bg-slate-900 text-white">3A — {translateCategoryName('3AG', 'Category 3A')}</option>
                      <option value="3B" className="bg-slate-900 text-white">3B — {translateCategoryName('3BG', 'Category 3B')}</option>
                      <option value="SC" className="bg-slate-900 text-white">SC — {translateCategoryName('S1G', 'Scheduled Caste')}</option>
                      <option value="ST" className="bg-slate-900 text-white">ST — {translateCategoryName('STG', 'Scheduled Tribe')}</option>
                    </>
                  )}
                </select>
                <span className="text-[11px] text-slate-400 mt-1.5 block">
                  {t.predict.categoryHint}
                </span>
              </div>
            </div>
          </div>

          {/* Section 2: Budget & Financial Limit */}
          <div className="space-y-4 pt-4 border-t border-slate-800/80">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-teal-600/30 border border-teal-500/40 text-teal-400 font-bold flex items-center justify-center text-xs">
                  2
                </div>
                <h2 className="text-base sm:text-lg font-bold text-white">
                  {t.predict.sec2Title}
                </h2>
              </div>
              <span className="text-base sm:text-xl font-mono font-extrabold text-emerald-400 bg-emerald-950/50 border border-emerald-500/30 px-3 py-1 rounded-xl">
                ₹{parseFloat(annualBudget || '0').toLocaleString('en-IN')}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-start">
              <div className="space-y-3">
                <div className="relative">
                  <input
                    type="number"
                    required
                    min={10000}
                    step={5000}
                    value={annualBudget}
                    onChange={(e) => setAnnualBudget(e.target.value)}
                    className="glass-input w-full px-4 py-3 rounded-xl font-mono text-base font-bold text-white focus:border-cyan-400"
                  />
                  <div className="absolute right-3.5 top-3 text-xs text-slate-400 font-mono">
                    {t.predict.inrPerYear}
                  </div>
                </div>
              </div>

              {/* Budget Scope Radio Cards */}
              <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800 space-y-2.5">
                <span className="text-xs font-bold text-slate-300 block mb-1">
                  {t.predict.budgetScopeLabel}
                </span>

                <label className="flex items-center gap-3 p-2 rounded-xl cursor-pointer hover:bg-slate-900/60 transition-colors">
                  <input
                    type="radio"
                    name="budget_scope"
                    value="tuition_only"
                    checked={budgetScope === 'tuition_only'}
                    onChange={() => setBudgetScope('tuition_only')}
                    className="w-4 h-4 text-cyan-500 bg-slate-900 border-slate-700 focus:ring-cyan-500"
                  />
                  <div className="text-xs">
                    <span className="font-semibold text-white block">{t.predict.tuitionOnlyTitle}</span>
                    <span className="text-[10px] text-slate-400">{t.predict.tuitionOnlySub}</span>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-2 rounded-xl cursor-pointer hover:bg-slate-900/60 transition-colors">
                  <input
                    type="radio"
                    name="budget_scope"
                    value="total_annual"
                    checked={budgetScope === 'total_annual'}
                    onChange={() => setBudgetScope('total_annual')}
                    className="w-4 h-4 text-cyan-500 bg-slate-900 border-slate-700 focus:ring-cyan-500"
                  />
                  <div className="text-xs">
                    <span className="font-semibold text-white block">{t.predict.totalAnnualTitle}</span>
                    <span className="text-[10px] text-slate-400">{t.predict.totalAnnualSub}</span>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Section 3: Branch Preferences */}
          <div className="space-y-4 pt-4 border-t border-slate-800/80">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-indigo-600/30 border border-indigo-500/40 text-indigo-400 font-bold flex items-center justify-center text-xs">
                  3
                </div>
                <h2 className="text-base sm:text-lg font-bold text-white">
                  {t.predict.sec3Title}
                </h2>
              </div>

              {/* Preset Buttons */}
              <div className="flex items-center gap-2 text-xs flex-wrap">
                <button
                  type="button"
                  onClick={() => handleSelectBranchPreset('circuit')}
                  className="px-2.5 py-1 rounded-lg bg-blue-950/60 text-blue-300 border border-blue-800/60 hover:bg-blue-900/80 transition-colors"
                >
                  {t.predict.presetCircuit}
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectBranchPreset('core')}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
                >
                  {t.predict.presetCore}
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectBranchPreset('all')}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
                >
                  {t.predict.presetAll}
                </button>
              </div>
            </div>

            {/* Branch Chips Grid */}
            <div>
              <span className="text-xs font-bold text-slate-300 block mb-2">
                {t.predict.preferredBranchesLabel} ({selectedBranches.length} {t.predict.selectedCountSuffix}):
              </span>
              <div className="flex flex-wrap gap-2">
                {[
                  'Computer Science & Engineering',
                  'Information Science & Engineering',
                  'Electronics & Communication Engineering',
                  'Artificial Intelligence & Machine Learning',
                  'Mechanical Engineering',
                  'Civil Engineering',
                  'Electrical & Electronics Engineering',
                  'Biotechnology',
                  'Aerospace Engineering'
                ].map((bName) => {
                  const isChecked = selectedBranches.includes(bName);
                  return (
                    <button
                      key={bName}
                      type="button"
                      onClick={() => handleBranchToggle(bName)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                        isChecked
                          ? 'bg-cyan-950/70 border-cyan-500/50 text-cyan-300 shadow-sm shadow-cyan-500/20'
                          : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      {isChecked && <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0" />}
                      <span>{translateBranch(bName)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Action Footer */}
          <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-semibold text-slate-400 hover:text-white flex items-center gap-1.5 transition-colors self-start sm:self-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.predict.resetDefaults}</span>
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-8 py-4 gradient-btn text-white font-extrabold rounded-2xl shadow-xl hover:shadow-cyan-500/25 flex items-center justify-center gap-2.5 text-sm transition-all group disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>{t.predict.evaluatingCutoffs}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300 animate-pulse shrink-0" />
                  <span>{t.predict.computeButton}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform shrink-0" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
