import React, { useState } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  ArrowLeft,
  Scale,
  ShieldCheck,
  AlertTriangle,
  Info,
  CheckCircle2,
  Bookmark,
  Share2
} from 'lucide-react';
import { PredictResponse, RecommendationItem } from '../types';
import { CollegeCard } from '../components/CollegeCard';
import { useAuth } from '../context/AuthContext';

export const ResultsPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { language } = useAuth();

  const results = location.state?.results as PredictResponse | undefined;

  const [comparingList, setComparingList] = useState<RecommendationItem[]>([]);

  if (!results) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-slate-800">No active recommendation session found</h2>
        <p className="text-xs text-slate-500 mt-2">
          Please run the prediction form with your KCET rank, category, and budget.
        </p>
        <Link
          to="/predict"
          className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 bg-blue-700 text-white font-semibold rounded-xl text-xs"
        >
          Go to Predict Form
        </Link>
      </div>
    );
  }

  const { inputs, recommendations, total_eligible_found, explanation_summary, algorithm_info } = results;

  const handleCompareToggle = (item: RecommendationItem) => {
    const exists = comparingList.some(
      c => c.college_id === item.college_id && c.branch_id === item.branch_id
    );
    if (exists) {
      setComparingList(prev => prev.filter(c => !(c.college_id === item.college_id && c.branch_id === item.branch_id)));
    } else {
      if (comparingList.length >= 5) {
        alert("You can compare up to 5 colleges at once.");
        return;
      }
      setComparingList(prev => [...prev, item]);
    }
  };

  const handleGoToCompare = () => {
    navigate('/compare', { state: { preselected: comparingList } });
  };

  const formatCurrency = (val: number) => '₹' + Math.round(val).toLocaleString('en-IN');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 pb-24">
      {/* Header & Back link */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to="/predict"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800 mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Modify Prediction Inputs</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <span>Your Top 5 KCET College Recommendations</span>
            <span className="text-xs font-bold text-teal-700 bg-teal-50 border border-teal-200 px-2.5 py-1 rounded-full">
              {recommendations.length} Options
            </span>
          </h1>
        </div>

        {comparingList.length > 0 && (
          <button
            onClick={handleGoToCompare}
            className="px-4 py-2.5 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-2 self-start sm:self-auto transition-transform hover:scale-105"
          >
            <Scale className="w-4 h-4" />
            <span>Compare ({comparingList.length}) Selected</span>
          </button>
        )}
      </div>

      {/* Inputs Recap Pill-Bar */}
      <div className="bg-slate-900 text-white rounded-2xl p-4 sm:p-5 mb-8 shadow-sm text-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold text-slate-400">Inputs Used:</span>
            <span className="bg-blue-600/40 border border-blue-500/50 px-3 py-1 rounded-lg">
              Rank: <strong className="text-white">{inputs.kcet_rank.toLocaleString('en-IN')}</strong>
            </span>
            <span className="bg-teal-600/40 border border-teal-500/50 px-3 py-1 rounded-lg">
              Category: <strong className="text-white">{inputs.category}</strong>
            </span>
            <span className="bg-slate-800 border border-slate-700 px-3 py-1 rounded-lg">
              Budget: <strong className="text-white">{formatCurrency(inputs.annual_budget)}</strong>{' '}
              <span className="text-slate-400 text-[10px]">({inputs.budget_scope === 'total_annual' ? 'Total' : 'Tuition'})</span>
            </span>
            <span className="bg-slate-800 border border-slate-700 px-3 py-1 rounded-lg">
              Exam Year: <strong className="text-white">{inputs.exam_year}</strong>
            </span>
          </div>

          <div className="text-slate-400 text-[11px] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Dataset: {algorithm_info.data_source}</span>
          </div>
        </div>

        {inputs.preferred_branches && inputs.preferred_branches.length > 0 && (
          <div className="mt-3 pt-3 border-t border-slate-800 flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="text-slate-400">Branches:</span>
            {inputs.preferred_branches.map((b, i) => (
              <span key={i} className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md">
                {b}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Summary Alert */}
      <div className="bg-blue-50/70 border border-blue-200/90 rounded-2xl p-4 mb-8 text-xs text-blue-900 flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <div>
          <p className="leading-relaxed font-medium">
            {explanation_summary}
          </p>
          <p className="text-[11px] text-blue-700 mt-1">
            Total eligible combinations found across Karnataka: <strong>{total_eligible_found}</strong>. Showing top 5 deterministic matches based on ranking score, verified fee constraints, and selectivity.
          </p>
        </div>
      </div>

      {/* Recommendations Cards or Empty State */}
      {recommendations.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center max-w-2xl mx-auto space-y-4">
          <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">
            No verified college options matched all your selected criteria in the available dataset.
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Because Grow With Gyan uses strict deterministic filtering without fabricating results, no colleges matched your exact rank, category, and budget combination.
          </p>

          <div className="pt-2 text-left bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs text-slate-700 space-y-2">
            <span className="font-bold text-slate-900 block">Practical Next Steps:</span>
            <ul className="list-disc pl-5 space-y-1">
              <li>Expand your engineering branch preferences (e.g. consider ISE, ECE, AI&ML, EEE).</li>
              <li>Increase your annual budget threshold if searching for VTU-affiliated institutions.</li>
              <li>Ensure "Willing to relocate anywhere in Karnataka" is selected.</li>
              <li>Check cutoffs under another reservation quota if eligible (e.g. Kannada Medium or Rural sub-quotas).</li>
            </ul>
          </div>

          <div className="pt-3">
            <Link
              to="/predict"
              className="px-6 py-2.5 bg-blue-700 text-white font-bold rounded-xl text-xs inline-block"
            >
              Adjust Criteria
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {recommendations.map((item, index) => {
            const isComparing = comparingList.some(
              c => c.college_id === item.college_id && c.branch_id === item.branch_id
            );
            return (
              <CollegeCard
                key={`${item.college_id}-${item.branch_id}`}
                item={item}
                rankIndex={index + 1}
                isComparing={isComparing}
                onCompareToggle={handleCompareToggle}
              />
            );
          })}
        </div>
      )}

      {/* Floating Bottom Comparison Drawer if items selected */}
      {comparingList.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-4 text-xs">
          <span>
            <strong>{comparingList.length}</strong> college options selected for comparison
          </span>
          <button
            onClick={handleGoToCompare}
            className="px-4 py-1.5 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold rounded-lg transition-colors flex items-center gap-1.5"
          >
            <Scale className="w-3.5 h-3.5" />
            <span>Open Side-by-Side Comparison</span>
          </button>
        </div>
      )}
    </div>
  );
};
