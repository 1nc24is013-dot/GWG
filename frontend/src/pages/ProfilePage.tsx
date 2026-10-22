import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Save,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Sparkles,
  Info
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { StudentProfile } from '../types';

export const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
  const [availableBranches, setAvailableBranches] = useState<any[]>([]);
  const [availableDistricts, setAvailableDistricts] = useState<string[]>([]);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const loadData = async () => {
      try {
        const [profData, catList, branchList, distList] = await Promise.all([
          api.getProfile().catch(() => null),
          api.getCategories().catch(() => []),
          api.getBranches().catch(() => []),
          api.getDistricts().catch(() => [])
        ]);

        setCategories(catList);
        setAvailableBranches(branchList);
        setAvailableDistricts(distList);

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
        setError(err.message || "Failed to load profile data.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [user]);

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
    setSaving(true);
    setSuccess(false);
    setError(null);

    const rankNum = kcetRank ? parseInt(kcetRank, 10) : null;
    const budgetNum = parseFloat(annualBudget) || 100000;

    try {
      await api.updateProfile({
        puc_completion_year: pucYear,
        kcet_rank: rankNum,
        kcet_exam_year: examYear,
        category_code: categoryCode,
        annual_budget: budgetNum,
        budget_scope: budgetScope,
        preferred_branches: selectedBranches,
        preferred_districts: selectedDistricts,
        willing_to_relocate: willingToRelocate
      });
      setSuccess(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      setError(err.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center text-slate-500 text-sm">
        <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
        Loading admission profile...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Student Admission Profile
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Maintain your KCET credentials, financial constraints, and branch preferences
          </p>
        </div>
      </div>

      {success && (
        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Your student profile has been saved successfully! Your preferences will pre-fill future predictions.</span>
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6 text-xs">
        {/* Basic Student Credentials */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              disabled
              value={user?.full_name || ''}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-600 cursor-not-allowed text-sm"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Email Address</label>
            <input
              type="text"
              disabled
              value={user?.email || ''}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-600 cursor-not-allowed text-sm"
            />
          </div>
        </div>

        {/* Academic & Rank Information */}
        <div className="pt-4 border-t border-slate-100">
          <h3 className="text-sm font-bold text-slate-900 mb-3">
            KCET Examination & Category Details
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">KCET Rank *</label>
              <input
                type="number"
                required
                min={1}
                max={500000}
                value={kcetRank}
                onChange={(e) => setKcetRank(e.target.value)}
                placeholder="e.g. 18500"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-blue-600 focus:outline-hidden text-sm"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">Your overall engineering rank</span>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Reservation Category *</label>
              <select
                value={categoryCode}
                onChange={(e) => setCategoryCode(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-blue-600 focus:outline-hidden text-sm bg-white"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.category_code}>
                    {c.category_code} — {c.category_name}
                  </option>
                ))}
              </select>
              <span className="text-[10px] text-slate-400 mt-1 block">Matches exact official KEA category quota</span>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">PUC Passing Year</label>
              <input
                type="number"
                value={pucYear}
                onChange={(e) => setPucYear(parseInt(e.target.value, 10))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-blue-600 focus:outline-hidden text-sm"
              />
            </div>
          </div>
        </div>

        {/* Financial Budget Constraints */}
        <div className="pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-bold text-slate-900">
              Annual Financial Budget (INR)
            </h3>
            <span className="text-xs font-bold text-teal-700">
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
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-blue-600 focus:outline-hidden text-sm"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">
                Standard Karnataka government-quota tuition is ₹56,500 (Govt) or ₹96,574 (Private).
              </span>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <span className="font-semibold text-slate-700 block mb-1.5">What does your budget include?</span>
              <div className="space-y-1.5">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="budget_scope"
                    value="tuition_only"
                    checked={budgetScope === 'tuition_only'}
                    onChange={() => setBudgetScope('tuition_only')}
                    className="text-blue-600"
                  />
                  <span>Tuition and mandatory college fees only</span>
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
                  <span>Total annual cost (including hostel & mess estimate)</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Preferred Engineering Branches */}
        <div className="pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-bold text-slate-900">
              Preferred Engineering Branches
            </h3>
            <span className="text-[11px] text-slate-500">
              {selectedBranches.length} selected
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mb-3">
            Select the disciplines you want to study. Leave blank to consider all available engineering branches across Karnataka.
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
            ].map((branchName) => {
              const isChecked = selectedBranches.includes(branchName);
              return (
                <label
                  key={branchName}
                  className={`p-2.5 rounded-xl border flex items-center gap-2 cursor-pointer transition-colors ${
                    isChecked
                      ? 'border-blue-600 bg-blue-50/60 text-blue-900 font-medium'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => handleBranchToggle(branchName)}
                    className="rounded-sm border-slate-300 text-blue-600"
                  />
                  <span className="text-xs truncate">{branchName}</span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Location & Relocation Preferences */}
        <div className="pt-4 border-t border-slate-100">
          <h3 className="text-sm font-bold text-slate-900 mb-2">
            District & Relocation Preferences
          </h3>

          <div className="mb-3">
            <label className="flex items-center gap-2 cursor-pointer bg-slate-50 p-3 rounded-xl border border-slate-200">
              <input
                type="checkbox"
                checked={willingToRelocate}
                onChange={(e) => setWillingToRelocate(e.target.checked)}
                className="rounded-sm border-slate-300 text-blue-600"
              />
              <span className="text-xs font-semibold text-slate-800">
                Willing to relocate anywhere in Karnataka (Recommended)
              </span>
            </label>
            <span className="text-[10px] text-slate-400 mt-1 block pl-1">
              If checked, top options from all 31 Karnataka districts will be considered while prioritizing your chosen districts.
            </span>
          </div>

          <span className="font-semibold text-slate-700 block mb-2">
            Select Preferred Districts (Optional):
          </span>
          <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-2 bg-slate-50 rounded-xl border border-slate-200">
            {availableDistricts.map((d) => {
              const isSelected = selectedDistricts.includes(d);
              return (
                <button
                  type="button"
                  key={d}
                  onClick={() => handleDistrictToggle(d)}
                  className={`px-2.5 py-1 rounded-lg text-xs transition-colors ${
                    isSelected
                      ? 'bg-blue-600 text-white font-medium shadow-2xs'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {d}
                </button>
              );
            })}
          </div>
        </div>

        {/* Submit */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-xl shadow-md transition-all text-xs flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Profile Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
