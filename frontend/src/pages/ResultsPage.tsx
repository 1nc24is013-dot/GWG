import React, { useState } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  ArrowLeft,
  Scale,
  ShieldCheck,
  AlertTriangle,
  Info,
  FileText,
  Compass
} from 'lucide-react';
import { PredictResponse, RecommendationItem } from '../types';
import { CollegeCard } from '../components/CollegeCard';
import { useTranslation } from '../i18n/useTranslation';

export const ResultsPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t, translateBranch, translateDataSource, formatExplanationSummary } = useTranslation();

  const results = location.state?.results as PredictResponse | undefined;

  const [comparingList, setComparingList] = useState<RecommendationItem[]>([]);
  const [filterConfidence] = useState<string>('all');

  if (!results) {
    return (
      <div className="min-h-screen bg-[#080d1a] text-slate-100 flex items-center justify-center px-4">
        <div className="glass-card max-w-md w-full p-8 rounded-3xl text-center space-y-4 border border-slate-800">
          <div className="w-12 h-12 rounded-2xl bg-blue-600/20 text-cyan-400 flex items-center justify-center mx-auto">
            <Info className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-white">{t.results.noSessionTitle}</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            {t.results.noSessionDesc}
          </p>
          <Link
            to="/predict"
            className="inline-flex items-center gap-2 px-6 py-3 gradient-btn text-white font-bold rounded-xl text-xs shadow-lg shadow-cyan-500/20"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>{t.results.launchPredictionForm}</span>
          </Link>
        </div>
      </div>
    );
  }

  const { inputs, recommendations, total_eligible_found, algorithm_info } = results;

  const handleCompareToggle = (item: RecommendationItem) => {
    const exists = comparingList.some(
      c => c.college_id === item.college_id && c.branch_id === item.branch_id
    );
    if (exists) {
      setComparingList(prev => prev.filter(c => !(c.college_id === item.college_id && c.branch_id === item.branch_id)));
    } else {
      if (comparingList.length >= 5) {
        alert(t.results.maxCompareAlert);
        return;
      }
      setComparingList(prev => [...prev, item]);
    }
  };

  const handleGoToCompare = () => {
    navigate('/compare', { state: { preselected: comparingList } });
  };

  const formatCurrency = (val: number) => '₹' + Math.round(val).toLocaleString('en-IN');

  const filteredRecommendations = recommendations.filter(item => {
    if (filterConfidence === 'all') return true;
    if (filterConfidence === 'safe') return item.confidence_label.toLowerCase().includes('historically');
    if (filterConfidence === 'competitive') return item.confidence_label.toLowerCase().includes('competitive');
    return true;
  });

  const marginPctDisplay = algorithm_info.margin_pct <= 1
    ? Math.round(algorithm_info.margin_pct * 100)
    : algorithm_info.margin_pct;

  const headerTitle =
    recommendations.length === 0
      ? t.results.noMatchingHeader
      : recommendations.length === 1
      ? t.results.topRecommendedSingle
      : `${t.results.topRecommendedPrefix} ${recommendations.length} ${t.results.topRecommendedSuffix}`;

  return (
    <div className="min-h-screen bg-[#080d1a] text-slate-100 py-10 pb-28 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="glow-orb-blue top-0 left-10 opacity-50"></div>
      <div className="glow-orb-teal top-1/2 right-10 opacity-40"></div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Navigation & Header */}
        <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <Link
              to="/predict"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-300 mb-2 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.results.modifyParameters}</span>
            </Link>

            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight">
                {headerTitle}
              </h1>
              <span className={`text-xs font-bold px-3 py-1 rounded-full shadow-xs border ${
                recommendations.length === 0
                  ? 'text-amber-300 bg-amber-950/60 border-amber-500/40'
                  : 'text-cyan-300 bg-cyan-950/60 border-cyan-500/40'
              }`}>
                {recommendations.length} {t.results.primaryMatches}
              </span>
              <span className="text-xs font-bold text-emerald-300 bg-emerald-950/60 border border-emerald-500/40 px-3 py-1 rounded-full">
                {total_eligible_found} {t.results.totalEligiblePrograms}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-200 transition-colors flex items-center gap-1.5"
            >
              <FileText className="w-4 h-4 text-cyan-400" />
              <span className="hidden sm:inline">{t.results.printSaveSheet}</span>
            </button>
          </div>
        </div>

        {/* Inputs Recap Pill-Bar */}
        <div className="glass-card rounded-2xl bg-slate-900/90 border border-slate-800 p-4 sm:p-5 mb-8 text-xs shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-bold text-slate-400 uppercase tracking-wider text-[11px]">
                {t.results.activeParameters}
              </span>
              <span className="bg-blue-950/70 border border-blue-500/40 text-blue-200 px-3 py-1 rounded-lg">
                {t.results.kcetRank} <strong className="text-white font-mono">{inputs.kcet_rank.toLocaleString('en-IN')}</strong>
              </span>
              <span className="bg-amber-950/70 border border-amber-500/40 text-amber-200 px-3 py-1 rounded-lg">
                {t.results.category} <strong className="text-white">{inputs.category}</strong>
              </span>
              <span className="bg-teal-950/70 border border-teal-500/40 text-teal-200 px-3 py-1 rounded-lg">
                {t.results.budget} <strong className="text-white font-mono">{formatCurrency(inputs.annual_budget)}</strong>{' '}
                <span className="text-slate-400 text-[10px]">
                  ({inputs.budget_scope === 'total_annual' ? t.results.scopeTotal : t.results.scopeTuition})
                </span>
              </span>
              <span className="bg-slate-800/80 border border-slate-700 px-3 py-1 rounded-lg text-slate-300">
                {t.results.examYear} <strong className="text-white">{inputs.exam_year}</strong>
              </span>
            </div>

            <div className="text-slate-400 text-[11px] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{t.results.datasetLabel} {translateDataSource(algorithm_info.data_source)}</span>
            </div>
          </div>

          {inputs.preferred_branches && inputs.preferred_branches.length > 0 && (
            <div className="mt-3 pt-3 border-t border-slate-800/80 flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="text-slate-400">{t.results.branchesFiltered}</span>
              {inputs.preferred_branches.map((b, i) => (
                <span key={i} className="bg-slate-800 text-slate-300 border border-slate-700/60 px-2 py-0.5 rounded-md">
                  {translateBranch(b)}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Explainability Banner */}
        <div className="glass-card rounded-2xl bg-blue-950/30 border border-blue-800/50 p-4 sm:p-5 mb-8 text-xs text-blue-200 flex items-start gap-3.5 shadow-lg">
          <div className="w-8 h-8 rounded-xl bg-blue-600/30 border border-blue-500/40 text-blue-300 flex items-center justify-center shrink-0 mt-0.5">
            <Info className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-white text-sm block mb-1">
              {t.results.methodologyTitle}
            </span>
            <p className="leading-relaxed text-slate-300">
              {formatExplanationSummary(results)}
            </p>
            <div className="mt-2 text-[11px] text-cyan-300 font-mono">
              {t.results.marginTolerancePrefix} {marginPctDisplay}% {t.results.marginToleranceSuffix}
            </div>
          </div>
        </div>

        {/* Recommendations Cards Grid or No Matches State */}
        {filteredRecommendations.length === 0 ? (
          <div className="glass-card rounded-3xl bg-slate-900/80 border border-amber-500/40 p-8 sm:p-12 text-center space-y-4 shadow-xl">
            <div className="w-14 h-14 rounded-2xl bg-amber-950/70 border border-amber-500/40 text-amber-400 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              {t.results.noMatchesCardTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
              {t.results.noMatchesCardPrefix} (
              <strong className="text-white font-mono">{inputs.kcet_rank.toLocaleString('en-IN')}</strong>),{' '}
              {t.results.noMatchesCardCategory} (<strong className="text-white">{inputs.category}</strong>){' '}
              {t.results.noMatchesCardAndBudget} (
              <strong className="text-white font-mono">{formatCurrency(inputs.annual_budget)}</strong>).{' '}
              {t.results.noMatchesCardHint}
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/predict"
                className="inline-flex items-center gap-2 px-6 py-3 gradient-btn text-white font-bold rounded-xl text-xs shadow-lg shadow-cyan-500/20"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t.results.tryDifferentRankBudget}</span>
              </Link>
              <Link
                to="/colleges"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
              >
                <Compass className="w-4 h-4 text-cyan-400" />
                <span>{t.results.browseAllColleges}</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredRecommendations.map((item, idx) => (
              <CollegeCard
                key={`${item.college_id}-${item.branch_id}`}
                item={item}
                rankIndex={idx + 1}
                annualBudget={inputs.annual_budget}
                isComparing={comparingList.some(
                  c => c.college_id === item.college_id && c.branch_id === item.branch_id
                )}
                onCompareToggle={handleCompareToggle}
              />
            ))}
          </div>
        )}

        {/* Statutory KEA Disclaimer Notice */}
        <div className="mt-12 glass-card rounded-2xl bg-slate-900/50 border border-slate-800/80 p-5 text-xs text-slate-400 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-bold text-slate-300">{t.results.statutoryTitle}</span>
            <p className="leading-relaxed">
              {t.results.statutoryBody}
            </p>
          </div>
        </div>
      </div>

      {/* Floating Bottom Comparison Dock */}
      {comparingList.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-2xl px-4 animate-in slide-in-from-bottom duration-300">
          <div className="glass-card rounded-2xl bg-slate-950/95 backdrop-blur-2xl border border-cyan-500/40 p-3 sm:p-4 shadow-2xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto py-1">
              <span className="text-xs font-bold text-white shrink-0 mr-1">
                {t.results.comparingLabel} ({comparingList.length}/5):
              </span>
              {comparingList.map((c) => (
                <span
                  key={`${c.college_id}-${c.branch_id}`}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 text-cyan-300 border border-slate-700 text-xs font-mono shrink-0"
                >
                  {c.college_code} - {c.normalized_branch_name.slice(0, 12)}...
                </span>
              ))}
            </div>

            <button
              type="button"
              onClick={handleGoToCompare}
              className="px-5 py-2.5 gradient-btn text-white font-extrabold rounded-xl text-xs shadow-lg shrink-0 flex items-center gap-2"
            >
              <Scale className="w-4 h-4" />
              <span>{t.results.launchCompareMatrix}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
