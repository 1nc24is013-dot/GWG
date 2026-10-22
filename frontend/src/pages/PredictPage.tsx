import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  RotateCcw,
  AlertCircle,
  HelpCircle,
  CheckCircle2,
  Compass,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PredictResponse } from '../types';

export const PredictPage: React.FC = () => {
  const { user, language } = useAuth();
  const navigate = useNavigate();

  const [kcetRank, setKcetRank] = useState<string>('12000');
  const [examYear, setExamYear] = useState<number>(2026);
  const [category, setCategory] = useState<string>('GM');
  const [annualBudget, setAnnualBudget] = useState<string>('150000');
  const [budgetScope, setBudgetScope] = useState<'tuition_only' | 'total_annual'>('tuition_only');
  const [willingToRelocate, setWillingToRelocate] = useState<boolean>(true);
  const [saveToProfile, setSaveToProfile] = useState<boolean>(true);

  const [selectedBranches, setSelectedBranches] = useState<string[]>([
    'Computer Science & Engineering',
    'Information Science & Engineering'
  ]);
  const [selectedDistricts, setSelectedDistricts] = useState<string[]>([]);

  // Metadata
  const [categories, setCategories] = useState<any[]>([]);
  const [availableDistricts, setAvailableDistricts] = useState<string[]>([]);
  const [loadingMetadata, setLoadingMetadata] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchInit = async () => {
      try {
        const [cats, dists, profile] = await Promise.all([
          api.getCategories().catch(() => []),
          api.getDistricts().catch(() => []),
          user ? api.getProfile().catch(() => null) : Promise.resolve(null)
        ]);
        setCategories(cats);
        setAvailableDistricts(dists);

        if (profile) {
          if (profile.kcet_rank) setKcetRank(String(profile.kcet_rank));
          if (profile.category_code) setCategory(profile.category_code);
          if (profile.annual_budget) setAnnualBudget(String(profile.annual_budget));
          if (profile.budget_scope) setBudgetScope(profile.budget_scope);
          if (profile.willing_to_relocate !== undefined) setWillingToRelocate(profile.willing_to_relocate);
          if (profile.preferred_branches && profile.preferred_branches.length > 0) {
            setSelectedBranches(profile.preferred_branches);
          }
          if (profile.preferred_districts && profile.preferred_districts.length > 0) {
            setSelectedDistricts(profile.preferred_districts);
          }
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoadingMetadata(false);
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

  const handleReset = () => {
    setKcetRank('');
    setCategory('GM');
    setAnnualBudget('100000');
    setBudgetScope('tuition_only');
    setSelectedBranches(['Computer Science & Engineering']);
    setSelectedDistricts([]);
    setWillingToRelocate(true);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const rankNum = parseInt(kcetRank, 10);
    const budgetNum = parseFloat(annualBudget);

    if (isNaN(rankNum) || rankNum <= 0) {
      setError("Please enter a valid KCET rank greater than 0.");
      return;
    }
    if (isNaN(budgetNum) || budgetNum <= 0) {
      setError("Please enter a valid annual budget in rupees.");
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
        preferred_districts: selectedDistricts,
        willing_to_relocate: willingToRelocate,
        save_to_profile: user ? saveToProfile : false
      });

      // Navigate to results page with response data
      navigate('/results', { state: { results: response } });
    } catch (err: any) {
      setError(err.message || "Prediction failed. Please verify your inputs.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="text-center max-w-2xl mx-auto mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold mb-3">
          <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
          <span>Rule-Based Deterministic Matching • Zero AI Invention</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Find My Top 5 KCET Engineering Colleges
        </h1>
        <p className="text-xs text-slate-600 mt-2">
          Enter your KCET rank, category quota, budget, and branch choices. Our engine queries verified historical allotment ranks to find your best options.
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-md space-y-6 text-xs">
        {/* Core Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* KCET Rank */}
          <div>
            <label className="block font-bold text-slate-900 mb-1">
              Your KCET Rank *
            </label>
            <input
              type="number"
              required
              min={1}
              max={500000}
              value={kcetRank}
              onChange={(e) => setKcetRank(e.target.value)}
              placeholder="e.g. 15000"
              className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-base font-semibold text-slate-900"
            />
            <span className="text-[11px] text-slate-400 mt-1 block">
              In KCET, lower rank number = higher merit.
            </span>
          </div>

          {/* Reservation Category */}
          <div>
            <label className="block font-bold text-slate-900 mb-1">
              Reservation Category *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-base font-semibold text-slate-900 bg-white"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.category_code}>
                  {c.category_code} — {c.category_name}
                </option>
              ))}
            </select>
            <span className="text-[11px] text-slate-400 mt-1 block">
              Direct match against official KEA category quota.
            </span>
          </div>
        </div>

        {/* Budget Section */}
        <div className="pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between mb-2">
            <label className="block font-bold text-slate-900">
              Annual College Financial Budget (INR) *
            </label>
            <span className="text-sm font-bold text-teal-700">
              ₹{parseFloat(annualBudget || '0').toLocaleString('en-IN')}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
            <div>
              <input
                type="number"
                required
                min={10000}
                step={5000}
                value={annualBudget}
                onChange={(e) => setAnnualBudget(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-base font-semibold text-slate-900"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">
                Govt college tuition: ~₹43,500 - ₹56,500. Private VTU: ~₹96,574 - ₹1,21,610.
              </span>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
              <span className="font-semibold text-slate-700 block mb-1">Budget Coverage:</span>
              <div className="space-y-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="budget_scope"
                    value="tuition_only"
                    checked={budgetScope === 'tuition_only'}
                    onChange={() => setBudgetScope('tuition_only')}
                    className="text-blue-600"
                  />
                  <span>Tuition & mandatory fees only</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="budget_scope"
                    value="total_annual"
                    checked={budgetScope === 'total_annual'}
                    onChange={() => setBudgetScope('total_annual')}
                    className="text-blue-600"
                  />
                  <span>Total cost (including hostel & mess)</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Preferred Engineering Branches */}
        <div className="pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between mb-2">
            <span className="font-bold text-slate-900">
              Preferred Engineering Branches ({selectedBranches.length} selected)
            </span>
            <button
              type="button"
              onClick={() => setSelectedBranches([])}
              className="text-blue-600 text-[11px] hover:underline"
            >
              Clear / Select All
            </button>
          </div>
          <p className="text-[11px] text-slate-500 mb-3">
            Choose specific disciplines or leave clear to search all available engineering branches across Karnataka.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
            {[
              "Computer Science & Engineering",
              "Information Science & Engineering",
              "Artificial Intelligence & Machine Learning",
              "Artificial Intelligence & Data Science",
              "Computer Science & Engineering (Cyber Security)",
              "Computer Science & Engineering (Data Science)",
              "Electronics & Communication Engineering",
              "Electrical & Electronics Engineering",
              "Mechanical Engineering",
              "Civil Engineering",
              "Aerospace Engineering",
              "Biotechnology Engineering",
              "Robotics & Artificial Intelligence"
            ].map((bName) => {
              const isChecked = selectedBranches.includes(bName);
              return (
                <label
                  key={bName}
                  className={`p-2.5 rounded-xl border flex items-center gap-2 cursor-pointer transition-colors ${
                    isChecked
                      ? 'border-blue-600 bg-blue-50/70 text-blue-900 font-semibold'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => handleBranchToggle(bName)}
                    className="rounded-sm border-slate-300 text-blue-600"
                  />
                  <span className="truncate">{bName}</span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Location & Relocation */}
        <div className="pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between mb-2">
            <span className="font-bold text-slate-900">
              District Preferences & Relocation
            </span>
          </div>

          <label className="flex items-center gap-2 cursor-pointer bg-slate-50 p-3 rounded-xl border border-slate-200 mb-3">
            <input
              type="checkbox"
              checked={willingToRelocate}
              onChange={(e) => setWillingToRelocate(e.target.checked)}
              className="rounded-sm border-slate-300 text-blue-600"
            />
            <span className="font-semibold text-slate-800">
              Willing to relocate anywhere in Karnataka (Recommended for best quality options)
            </span>
          </label>

          {user && (
            <label className="flex items-center gap-2 cursor-pointer pt-2">
              <input
                type="checkbox"
                checked={saveToProfile}
                onChange={(e) => setSaveToProfile(e.target.checked)}
                className="rounded-sm border-slate-300 text-blue-600"
              />
              <span className="text-slate-600">
                Save these details to my student profile
              </span>
            </label>
          )}
        </div>

        {/* Action Buttons */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="w-full sm:w-auto px-5 py-3 border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Form</span>
          </button>

          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-blue-700 via-blue-600 to-teal-500 hover:from-blue-600 hover:to-teal-400 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all text-sm flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>{submitting ? 'Querying KEA Dataset...' : 'Find My Top 5 Colleges'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
