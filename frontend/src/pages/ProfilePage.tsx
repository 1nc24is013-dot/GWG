import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Save,
  CheckCircle2,
  AlertCircle,
  Check
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../i18n/useTranslation';

export const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const { t, translateBranch, translateDistrict, translateCategoryName } = useTranslation();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorKey, setErrorKey] = useState<'invalidRank' | 'invalidBudget' | 'failedLoad' | 'failedSave' | null>(null);
  const [customError, setCustomError] = useState<string | null>(null);

  // Form Fields
  const [pucYear, setPucYear] = useState<number>(2026);
  const [kcetRank, setKcetRank] = useState<string>('18500');
  const [examYear, setExamYear] = useState<number>(2026);
  const [categoryCode, setCategoryCode] = useState<string>('3A');
  const [annualBudget, setAnnualBudget] = useState<string>('120000');
  const [budgetScope, setBudgetScope] = useState<'tuition_only' | 'total_annual'>('tuition_only');
  const [willingToRelocate, setWillingToRelocate] = useState<boolean>(true);

  const [selectedBranches, setSelectedBranches] = useState<string[]>([
    'Computer Science & Engineering',
    'Information Science & Engineering',
    'Electronics & Communication Engineering'
  ]);
  const [selectedDistricts, setSelectedDistricts] = useState<string[]>([]);

  // Metadata options
  const [categories, setCategories] = useState<any[]>([]);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const loadData = async () => {
      try {
        const [profData, catList] = await Promise.all([
          api.getProfile().catch(() => null),
          api.getCategories().catch(() => [])
        ]);

        setCategories(catList);

        if (profData) {
          setPucYear(profData.puc_completion_year || 2026);
          setKcetRank(profData.kcet_rank ? String(profData.kcet_rank) : '');
          setExamYear(profData.kcet_exam_year || 2026);
          setCategoryCode(profData.category_code || 'GM');
          setAnnualBudget(String(profData.annual_budget || 100000));
          setBudgetScope(profData.budget_scope || 'tuition_only');
          setWillingToRelocate(profData.willing_to_relocate ?? true);
          if (profData.preferred_branches && profData.preferred_branches.length > 0) {
            setSelectedBranches(profData.preferred_branches);
          }
          if (profData.preferred_districts && profData.preferred_districts.length > 0) {
            setSelectedDistricts(profData.preferred_districts);
          }
        }
      } catch (err: any) {
        if (err.message) setCustomError(err.message);
        else setErrorKey('failedLoad');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [user, navigate]);

  const handleBranchToggle = (branchName: string) => {
    if (selectedBranches.includes(branchName)) {
      setSelectedBranches(selectedBranches.filter(b => b !== branchName));
    } else {
      setSelectedBranches([...selectedBranches, branchName]);
    }
  };

  const handleDistrictToggle = (district: string) => {
    if (selectedDistricts.includes(district)) {
      setSelectedDistricts(selectedDistricts.filter(d => d !== district));
    } else {
      setSelectedDistricts([...selectedDistricts, district]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorKey(null);
    setCustomError(null);
    setSuccess(false);

    const rankNum = kcetRank ? parseInt(kcetRank, 10) : undefined;
    const budgetNum = parseFloat(annualBudget);

    if (rankNum !== undefined && (isNaN(rankNum) || rankNum <= 0)) {
      setErrorKey('invalidRank');
      return;
    }
    if (isNaN(budgetNum) || budgetNum <= 0) {
      setErrorKey('invalidBudget');
      return;
    }

    setSaving(true);
    try {
      await api.updateProfile({
        puc_completion_year: pucYear,
        kcet_rank: rankNum,
        kcet_exam_year: examYear,
        category_code: categoryCode,
        annual_budget: budgetNum,
        budget_scope: budgetScope,
        willing_to_relocate: willingToRelocate,
        preferred_branches: selectedBranches,
        preferred_districts: selectedDistricts
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 5000);
    } catch (err: any) {
      if (err.message) setCustomError(err.message);
      else setErrorKey('failedSave');
    } finally {
      setSaving(false);
    }
  };

  const activeError =
    errorKey === 'invalidRank'
      ? t.profile.errInvalidRank
      : errorKey === 'invalidBudget'
      ? t.profile.errInvalidBudget
      : errorKey === 'failedLoad'
      ? t.profile.errFailedLoad
      : errorKey === 'failedSave'
      ? t.profile.errFailedSave
      : customError;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080d1a] flex flex-col items-center justify-center text-slate-400 text-sm gap-3">
        <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
        <span>{t.profile.loadingText}</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080d1a] text-slate-100 py-10 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="glow-orb-blue top-10 left-10 opacity-50"></div>
      <div className="glow-orb-teal top-1/2 right-10 opacity-40"></div>

      <div className="max-w-4xl mx-auto relative z-10">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-cyan-500/30 text-cyan-300 text-xs font-bold tracking-wide mb-2">
            <User className="w-3.5 h-3.5 text-cyan-400" />
            <span>{t.profile.badge}</span>
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            {t.profile.title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {t.profile.subtitle}
          </p>
        </div>

        {success && (
          <div className="mb-6 p-4 bg-emerald-950/50 border border-emerald-500/40 text-emerald-300 rounded-2xl text-xs flex items-center gap-2 shadow-lg">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{t.profile.saveSuccess}</span>
          </div>
        )}

        {activeError && (
          <div className="mb-6 p-4 bg-red-950/50 border border-red-500/40 text-red-300 rounded-2xl text-xs flex items-center gap-2 shadow-lg">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{activeError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="glass-card rounded-3xl bg-slate-900/80 border border-slate-800 p-6 sm:p-8 shadow-2xl space-y-6 text-xs">
          {/* Basic Student Credentials */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-300 mb-1">{t.profile.fullName}</label>
              <input
                type="text"
                disabled
                value={user?.full_name || ''}
                className="glass-input w-full px-3.5 py-2.5 rounded-xl border border-slate-700/60 bg-slate-950/60 text-slate-400 cursor-not-allowed text-sm"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1">{t.profile.emailAddress}</label>
              <input
                type="text"
                disabled
                value={user?.email || ''}
                className="glass-input w-full px-3.5 py-2.5 rounded-xl border border-slate-700/60 bg-slate-950/60 text-slate-400 cursor-not-allowed text-sm"
              />
            </div>
          </div>

          {/* Academic & Rank Information */}
          <div className="pt-4 border-t border-slate-800">
            <h3 className="text-sm font-bold text-white mb-3">
              {t.profile.examSectionTitle}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-bold text-slate-300 mb-1">{t.profile.kcetRank}</label>
                <input
                  type="number"
                  required
                  min={1}
                  max={500000}
                  value={kcetRank}
                  onChange={(e) => setKcetRank(e.target.value)}
                  placeholder={t.profile.rankPlaceholder}
                  className="glass-input w-full px-3.5 py-2.5 rounded-xl font-mono text-white text-sm"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">{t.profile.rankHint}</span>
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">{t.profile.reservationCategory}</label>
                <select
                  value={categoryCode}
                  onChange={(e) => setCategoryCode(e.target.value)}
                  className="glass-input w-full px-3.5 py-2.5 rounded-xl text-white bg-slate-900 text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.category_code} className="bg-slate-900 text-white">
                      {c.category_code} — {translateCategoryName(c.category_code, c.category_name)}
                    </option>
                  ))}
                </select>
                <span className="text-[10px] text-slate-400 mt-1 block">{t.profile.categoryHint}</span>
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">{t.profile.kcetExamYear}</label>
                <input
                  type="number"
                  value={examYear}
                  onChange={(e) => setExamYear(parseInt(e.target.value, 10))}
                  className="glass-input w-full px-3.5 py-2.5 rounded-xl font-mono text-white text-sm"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">{t.profile.examCycleHint}</span>
              </div>
            </div>
          </div>

          {/* Financial Budget Preferences */}
          <div className="pt-4 border-t border-slate-800">
            <h3 className="text-sm font-bold text-white mb-3">
              {t.profile.financeSectionTitle}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
              <div>
                <label className="block font-bold text-slate-300 mb-1">{t.profile.annualBudget}</label>
                <input
                  type="number"
                  required
                  min={10000}
                  step={5000}
                  value={annualBudget}
                  onChange={(e) => setAnnualBudget(e.target.value)}
                  className="glass-input w-full px-3.5 py-2.5 rounded-xl font-mono text-white text-sm"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  {t.profile.budgetHint}
                </span>
              </div>

              <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 space-y-2">
                <span className="font-bold text-slate-300 block mb-1">{t.profile.budgetScopeLabel}</span>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="profile_scope"
                    value="tuition_only"
                    checked={budgetScope === 'tuition_only'}
                    onChange={() => setBudgetScope('tuition_only')}
                    className="text-cyan-500"
                  />
                  <span className="text-slate-200">{t.profile.scopeTuitionOnly}</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="profile_scope"
                    value="total_annual"
                    checked={budgetScope === 'total_annual'}
                    onChange={() => setBudgetScope('total_annual')}
                    className="text-cyan-500"
                  />
                  <span className="text-slate-200">{t.profile.scopeTotalAnnual}</span>
                </label>
              </div>
            </div>
          </div>

          {/* Branch & District Preferences */}
          <div className="pt-4 border-t border-slate-800">
            <h3 className="text-sm font-bold text-white mb-3">
              {t.profile.branchGeoSectionTitle}
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block font-bold text-slate-300 mb-2">
                  {t.profile.targetBranches}
                </label>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Computer Science & Engineering',
                    'Information Science & Engineering',
                    'Electronics & Communication Engineering',
                    'Artificial Intelligence & Machine Learning',
                    'Mechanical Engineering',
                    'Civil Engineering',
                    'Electrical & Electronics Engineering'
                  ].map((bName) => {
                    const isChecked = selectedBranches.includes(bName);
                    return (
                      <button
                        key={bName}
                        type="button"
                        onClick={() => handleBranchToggle(bName)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                          isChecked
                            ? 'bg-cyan-950/80 border-cyan-500/50 text-cyan-300 shadow-sm'
                            : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {isChecked && <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0" />}
                        <span>{translateBranch(bName)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-2">
                  {t.profile.preferredDistricts} ({selectedDistricts.length === 0 ? t.profile.all31Districts : `${selectedDistricts.length} ${t.profile.selectedSuffix}`}):
                </label>
                <div className="flex flex-wrap gap-2">
                  {['Bengaluru Urban', 'Mysuru', 'Dakshina Kannada', 'Dharwad', 'Belagavi', 'Tumakuru'].map((dist) => {
                    const isChecked = selectedDistricts.includes(dist);
                    return (
                      <button
                        key={dist}
                        type="button"
                        onClick={() => handleDistrictToggle(dist)}
                        className={`px-3 py-1 rounded-lg text-xs font-medium border transition-colors ${
                          isChecked
                            ? 'bg-blue-900/60 border-blue-500/60 text-blue-200'
                            : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        {translateDistrict(dist)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Submit Action */}
          <div className="pt-4 border-t border-slate-800 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3.5 gradient-btn text-white font-extrabold rounded-2xl shadow-xl hover:shadow-cyan-500/25 flex items-center gap-2 text-xs sm:text-sm disabled:opacity-50"
            >
              {saving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>{t.profile.savingProfile}</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>{t.profile.saveProfile}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
