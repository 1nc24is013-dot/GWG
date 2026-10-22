import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Sparkles,
  Bookmark,
  History,
  Compass,
  ArrowRight,
  Trash2,
  Scale,
  Award,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { StudentProfile, SavedCollegeItem } from '../types';

export const DashboardPage: React.FC = () => {
  const { user, language } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [savedColleges, setSavedColleges] = useState<SavedCollegeItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    const loadDashboardData = async () => {
      try {
        const [profData, histData, savedData] = await Promise.all([
          api.getProfile().catch(() => null),
          api.getPredictionHistory().catch(() => []),
          api.getSavedColleges().catch(() => [])
        ]);
        setProfile(profData);
        setHistory(histData || []);
        setSavedColleges(savedData || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadDashboardData();
  }, [user]);

  const handleDeleteSaved = async (id: number) => {
    try {
      await api.deleteSavedCollege(id);
      setSavedColleges(prev => prev.filter(c => c.id !== id));
    } catch (e) {
      alert("Failed to remove saved college");
    }
  };

  const formatCurrency = (val: number) => '₹' + Math.round(val).toLocaleString('en-IN');

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center text-slate-500 text-sm">
          <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          Loading your student dashboard...
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Top Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-lg mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-xs uppercase font-bold tracking-wider text-teal-400 bg-teal-500/10 px-2.5 py-1 rounded-full">
            {language === 'kn' ? 'ವಿದ್ಯಾರ್ಥಿ ಪೋರ್ಟಲ್' : 'KCET Student Portal'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
            Welcome back, {user?.full_name}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
            Review your admission profile, previously generated college predictions, and saved college combinations.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/predict"
            className="px-5 py-3 bg-gradient-to-r from-blue-500 to-teal-400 hover:from-blue-600 hover:to-teal-500 text-white font-bold rounded-xl shadow-md transition-transform hover:scale-105 flex items-center gap-2 text-sm shrink-0"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Predict My Colleges</span>
          </Link>
          <Link
            to="/profile"
            className="px-4 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl text-sm transition-colors shrink-0"
          >
            Edit Profile
          </Link>
        </div>
      </div>

      {/* Main Grid: Profile Summary + Saved Colleges */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Card */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs h-fit">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <User className="w-4 h-4 text-blue-600" />
              <span>Admission Profile</span>
            </h2>
            <Link to="/profile" className="text-xs font-semibold text-blue-700 hover:underline">
              Update
            </Link>
          </div>

          <div className="space-y-3.5 text-xs">
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">Saved KCET Rank</span>
              <span className="font-bold text-slate-900">
                {profile?.kcet_rank ? profile.kcet_rank.toLocaleString('en-IN') : 'Not set'}
              </span>
            </div>

            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">Reservation Category</span>
              <span className="font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                {profile?.category_code || 'GM'}
              </span>
            </div>

            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">Annual Budget</span>
              <span className="font-bold text-slate-900">
                {profile?.annual_budget ? formatCurrency(profile.annual_budget) : '₹1,00,000'}
                <span className="text-[10px] text-slate-400 font-normal block text-right">
                  ({profile?.budget_scope === 'total_annual' ? 'Total with Hostel' : 'Tuition & Fees'})
                </span>
              </span>
            </div>

            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">Willing to Relocate</span>
              <span className="font-medium text-slate-700">
                {profile?.willing_to_relocate ? 'Anywhere in Karnataka' : 'Preferred Districts Only'}
              </span>
            </div>

            <div className="pt-2">
              <span className="text-slate-500 block mb-1.5 font-medium">Preferred Branches:</span>
              <div className="flex flex-wrap gap-1">
                {profile?.preferred_branches && profile.preferred_branches.length > 0 ? (
                  profile.preferred_branches.map((b, i) => (
                    <span key={i} className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-medium">
                      {b}
                    </span>
                  ))
                ) : (
                  <span className="text-slate-400 italic">All branches considered</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Center / Right: Recent Runs & Saved Colleges */}
        <div className="lg:col-span-2 space-y-8">
          {/* Saved Colleges */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Bookmark className="w-5 h-5 text-teal-600" />
                <h2 className="text-base font-bold text-slate-900">
                  Saved Colleges ({savedColleges.length})
                </h2>
              </div>
              {savedColleges.length > 1 && (
                <Link
                  to="/compare"
                  className="text-xs font-bold text-blue-700 hover:text-blue-800 flex items-center gap-1"
                >
                  <Scale className="w-3.5 h-3.5" />
                  Compare All
                </Link>
              )}
            </div>

            {savedColleges.length === 0 ? (
              <div className="p-6 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50 text-xs text-slate-500">
                No colleges saved yet. Click the bookmark icon on any recommendation card to save it for quick review.
              </div>
            ) : (
              <div className="space-y-3">
                {savedColleges.map((sc) => (
                  <div
                    key={sc.id}
                    className="p-3.5 bg-slate-50/70 border border-slate-200/80 rounded-xl flex items-center justify-between gap-4 text-xs hover:bg-slate-50 transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-blue-700">{sc.college_code}</span>
                        <h4 className="font-semibold text-slate-900 text-sm">{sc.college_name}</h4>
                      </div>
                      <div className="text-slate-500 mt-0.5">
                        {sc.branch_name} • <span className="text-teal-700 font-medium">{formatCurrency(sc.govt_fee || 96574)}/yr</span> • {sc.district}
                      </div>
                    </div>

                    <button
                      onClick={() => handleDeleteSaved(sc.id)}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Remove"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Previous Recommendations History */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs">
            <div className="flex items-center gap-2 mb-4">
              <History className="w-5 h-5 text-blue-600" />
              <h2 className="text-base font-bold text-slate-900">
                Previous Recommendation Runs
              </h2>
            </div>

            {history.length === 0 ? (
              <div className="p-6 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50 text-xs text-slate-500">
                You haven't run any predictions yet.{' '}
                <Link to="/predict" className="text-blue-700 font-bold underline">
                  Run your first prediction now!
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {history.map((run) => (
                  <div
                    key={run.id}
                    className="p-4 border border-slate-200 rounded-xl bg-slate-50/40 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2 mb-3">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800">
                          Rank: {run.kcet_rank.toLocaleString('en-IN')}
                        </span>
                        <span className="bg-blue-100 text-blue-800 font-semibold px-2 py-0.5 rounded-sm">
                          {run.category_code}
                        </span>
                        <span className="text-slate-500">Budget: {formatCurrency(run.annual_budget)}</span>
                      </div>
                      <span className="text-slate-400 text-[10px]">
                        {new Date(run.created_at).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      {run.recommendations.map((rec: any, idx: number) => (
                        <div key={idx} className="flex justify-between items-center text-[11px] text-slate-600">
                          <span>
                            {idx + 1}. <strong>{rec.college_name}</strong> ({rec.branch_name})
                          </span>
                          <span className="font-medium text-slate-800">
                            Cutoff: {Math.round(rec.historical_cutoff_rank).toLocaleString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
