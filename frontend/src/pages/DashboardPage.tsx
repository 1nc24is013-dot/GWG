import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Sparkles,
  Bookmark,
  History,
  Trash2,
  Scale,
  Calendar,
  SlidersHorizontal,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  AlertCircle,
  Minus,
  Plus,
  Cpu,
  Compass,
  Check,
  LogIn,
  Globe,
  ExternalLink
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../i18n/useTranslation';
import { getSafeWebsiteUrl } from '../utils/url';
import {
  StudentProfile,
  SavedCollegeItem,
  AIRecommendResponse,
  AIRecommendationCard
} from '../types';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { t, language, translateBranch, translateDistrict, translateCategoryName } = useTranslation();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'studio' | 'portfolio'>('studio');

  // Interactive AI Recommender Studio Constraints (left rail)
  const [district, setDistrict] = useState<string>('All');
  const [quotaType, setQuotaType] = useState<string>('Any');
  const [category, setCategory] = useState<string>('Not Specified');
  const [kcetRank, setKcetRank] = useState<number>(38000);
  const [comedkRank, setComedkRank] = useState<number>(0);
  const [jeeRank, setJeeRank] = useState<number>(0);
  const [useMaxFee, setUseMaxFee] = useState<boolean>(true);
  const [maxFee, setMaxFee] = useState<number>(100000);
  const [topN, setTopN] = useState<number>(5);
  const [prompt, setPrompt] = useState<string>('');

  // Metadata lists
  const [districtsList, setDistrictsList] = useState<string[]>([]);
  const [categoriesList, setCategoriesList] = useState<any[]>([]);

  // AI Recommendation Output State
  const [aiResults, setAiResults] = useState<AIRecommendResponse | null>(null);
  const [searching, setSearching] = useState<boolean>(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});
  const [comparingList, setComparingList] = useState<AIRecommendationCard[]>([]);
  const [savingCardKey, setSavingCardKey] = useState<string | null>(null);

  // Saved Portfolio & History State
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [savedColleges, setSavedColleges] = useState<SavedCollegeItem[]>([]);
  const [portfolioLoading, setPortfolioLoading] = useState<boolean>(false);

  const runRecommendations = useCallback(
    async (customPrompt?: string) => {
      const effectivePrompt = customPrompt !== undefined ? customPrompt : prompt;
      setSearching(true);
      setSearchError(null);
      try {
        const res: AIRecommendResponse = await api.aiRecommend({
          prompt: effectivePrompt,
          district,
          quota_type: quotaType,
          category,
          kcet_rank: kcetRank > 0 ? kcetRank : null,
          comedk_rank: comedkRank > 0 ? comedkRank : null,
          jee_rank: jeeRank > 0 ? jeeRank : null,
          use_max_fee: useMaxFee,
          max_fee: maxFee || 0,
          top_n: topN,
          language
        });
        setAiResults(res);
        // Default expand all returned cards for immediate Detailed Breakdown readability
        const expanded: Record<string, boolean> = {};
        res.recommendations.forEach((item) => {
          expanded[`${item.college_id}-${item.branch_id}`] = true;
        });
        setExpandedCards(expanded);
      } catch (err: any) {
        setSearchError(err?.message || t.predict.errFailed);
      } finally {
        setSearching(false);
      }
    },
    [prompt, district, quotaType, category, kcetRank, comedkRank, jeeRank, useMaxFee, maxFee, topN, language, t.predict.errFailed]
  );

  // Load metadata (districts & categories) + user profile/saved/history if signed in
  useEffect(() => {
    const loadInit = async () => {
      try {
        const [dists, cats] = await Promise.all([
          api.getDistricts().catch(() => []),
          api.getCategories().catch(() => [])
        ]);
        const rawDists: string[] = Array.isArray(dists) ? dists : [];
        const aliasMap: Record<string, string> = {
          bangalore: 'Bengaluru Urban',
          'bangalore urban': 'Bengaluru Urban',
          bengaluru: 'Bengaluru Urban',
          'bengaluru urban': 'Bengaluru Urban',
          belgaum: 'Belagavi',
          belagavi: 'Belagavi',
          mysore: 'Mysuru',
          mysuru: 'Mysuru',
          tumkur: 'Tumakuru',
          tumakuru: 'Tumakuru',
          bijapur: 'Vijayapura',
          vijayapura: 'Vijayapura',
          'kalaburagi (gulbarga)': 'Kalaburagi',
          kalaburagi: 'Kalaburagi',
          gulbarga: 'Kalaburagi',
          'mangalore (bantwal)': 'Dakshina Kannada',
          mangalore: 'Dakshina Kannada',
          'dakshina kannada': 'Dakshina Kannada',
          bhatkal: 'Uttara Kannada',
          'uttara kannada': 'Uttara Kannada',
          chickballapur: 'Chikkaballapura',
          chikkaballapur: 'Chikkaballapura',
          chikkaballapura: 'Chikkaballapura',
        };
        const uniqueDists = Array.from(
          new Set(
            rawDists.map((d) => aliasMap[d.trim().toLowerCase()] || d.trim())
          )
        ).sort((a, b) => a.localeCompare(b));
        setDistrictsList(uniqueDists);
        setCategoriesList(Array.isArray(cats) ? cats : []);
      } catch (e) {
        console.error(e);
      }
    };
    loadInit();
  }, []);

  useEffect(() => {
    if (!user) {
      setProfile(null);
      setHistory([]);
      setSavedColleges([]);
      return;
    }
    const loadUserPortfolio = async () => {
      setPortfolioLoading(true);
      try {
        const [profData, histData, savedData] = await Promise.all([
          api.getProfile().catch(() => null),
          api.getPredictionHistory().catch(() => []),
          api.getSavedColleges().catch(() => [])
        ]);
        setProfile(profData);
        setHistory(histData || []);
        setSavedColleges(savedData || []);

        if (profData) {
          if (profData.kcet_rank) setKcetRank(profData.kcet_rank);
          if (profData.category_code) setCategory(profData.category_code);
          if (profData.annual_budget) setMaxFee(Math.round(profData.annual_budget));
        }
      } catch (e) {
        console.error(e);
      } finally {
        setPortfolioLoading(false);
      }
    };
    loadUserPortfolio();
  }, [user]);

  // Keep existing recommendations synchronized cleanly when user toggles English / Kannada
  useEffect(() => {
    if (aiResults) {
      runRecommendations();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  const handleResetFilters = () => {
    setDistrict('All');
    setQuotaType('Any');
    setCategory('Not Specified');
    setKcetRank(38000);
    setComedkRank(0);
    setJeeRank(0);
    setUseMaxFee(true);
    setMaxFee(100000);
    setTopN(5);
    setPrompt('');
    setSearchError(null);
  };

  const handleQuickPrompt = (q: string) => {
    setPrompt(q);
    runRecommendations(q);
  };

  const toggleExpandCard = (key: string) => {
    setExpandedCards((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const isCardSaved = (collegeId: number, branchId: number) =>
    savedColleges.some((sc) => sc.college_id === collegeId && sc.branch_id === branchId);

  const handleSaveCard = async (rec: AIRecommendationCard) => {
    if (!user) {
      navigate('/login');
      return;
    }
    const key = `${rec.college_id}-${rec.branch_id}`;
    const existing = savedColleges.find(
      (sc) => sc.college_id === rec.college_id && sc.branch_id === rec.branch_id
    );
    setSavingCardKey(key);
    try {
      if (existing) {
        await api.deleteSavedCollege(existing.id);
        setSavedColleges((prev) => prev.filter((c) => c.id !== existing.id));
      } else {
        await api.saveCollege(rec.college_id, rec.branch_id, rec.confidence_label);
        const refreshed = await api.getSavedColleges().catch(() => []);
        setSavedColleges(refreshed);
      }
    } catch {
      alert(t.dashboard.failedRemoveSaved);
    } finally {
      setSavingCardKey(null);
    }
  };

  const handleDeleteSaved = async (id: number) => {
    try {
      await api.deleteSavedCollege(id);
      setSavedColleges((prev) => prev.filter((c) => c.id !== id));
    } catch {
      alert(t.dashboard.failedRemoveSaved);
    }
  };

  const handleCompareToggle = (rec: AIRecommendationCard) => {
    const exists = comparingList.some(
      (c) => c.college_id === rec.college_id && c.branch_id === rec.branch_id
    );
    if (exists) {
      setComparingList((prev) =>
        prev.filter((c) => !(c.college_id === rec.college_id && c.branch_id === rec.branch_id))
      );
    } else {
      if (comparingList.length >= 5) {
        alert(t.results.maxCompareAlert);
        return;
      }
      setComparingList((prev) => [...prev, rec]);
    }
  };

  const handleGoToCompare = () => {
    const preselected = comparingList.map((rec) => ({
      college_id: rec.college_id,
      college_code: rec.college_code,
      college_name: rec.college_name,
      district: rec.district,
      branch_id: rec.branch_id,
      branch_code: rec.branch_code,
      branch_name: rec.branch_name,
      normalized_branch_name: rec.normalized_branch_name,
      student_rank: kcetRank || 0,
      historical_cutoff_rank: rec.closing_rank || 0,
      category: rec.category_used,
      examination_year: 2026,
      counselling_round: 'Round 1',
      estimated_tuition_fee: rec.tuition_fee,
      estimated_mandatory_fees: 20000,
      estimated_hostel_fee: 45000,
      estimated_mess_fee: 35000,
      estimated_annual_cost: rec.total_annual_fee,
      budget_status: 'Within Max Fee',
      confidence_label: rec.confidence_label,
      ranking_score: rec.fit_score,
      explanation: rec.explanation,
      data_source: rec.data_source,
      missing_data_warnings: []
    }));
    navigate('/compare', { state: { preselected } });
  };

  const formatCurrency = (val: number) => '₹' + Math.round(val).toLocaleString('en-IN');

  return (
    <div className="min-h-screen bg-[#080d1a] text-slate-100 py-8 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="glow-orb-blue top-10 left-10 opacity-45"></div>
      <div className="glow-orb-teal top-1/2 right-10 opacity-35"></div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Top Unified Workspace Header & View Tabs */}
        <div className="glass-card rounded-3xl bg-slate-900/85 border border-slate-800 p-5 sm:p-6 shadow-2xl mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 text-[11px] uppercase font-bold tracking-wider text-cyan-300 bg-cyan-950/70 border border-cyan-500/40 px-3 py-1 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                {t.dashboard.portalBadge}
              </span>
              {user && (
                <span className="text-xs font-semibold text-slate-300">
                  {t.dashboard.welcomeBack}{' '}
                  <span className="text-white font-bold">{user.full_name}</span>
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white mt-2 tracking-tight">
              <span className="gradient-text">{t.dashboard.studioTitle}</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
              {t.dashboard.studioSub}
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Switch between AI Recommender Studio and Saved Portfolio */}
            <div className="inline-flex items-center bg-slate-950/80 border border-slate-800 p-1 rounded-2xl shadow-inner">
              <button
                type="button"
                onClick={() => setActiveTab('studio')}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${activeTab === 'studio'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                  }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>{t.dashboard.tabStudio}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('portfolio')}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${activeTab === 'portfolio'
                    ? 'bg-gradient-to-r from-teal-600 to-cyan-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                  }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>
                  {t.dashboard.tabPortfolio}
                  {user ? ` (${savedColleges.length})` : ''}
                </span>
              </button>
            </div>

            {user && (
              <Link
                to="/profile"
                className="px-3.5 py-2.5 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-white font-semibold rounded-xl text-xs transition-colors"
              >
                {t.dashboard.editProfile}
              </Link>
            )}
          </div>
        </div>

        {/* ==================== TAB 1: AI RECOMMENDER STUDIO ==================== */}
        {activeTab === 'studio' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT SIDEBAR: FILTER CONSTRAINTS */}
            <aside className="lg:col-span-4 xl:col-span-3 glass-panel rounded-3xl p-5 sm:p-6 shadow-xl lg:sticky lg:top-20 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-cyan-400" />
                  <span>{t.dashboard.filterConstraints}</span>
                </h2>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400 hover:text-cyan-300 transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{t.dashboard.resetFilters}</span>
                </button>
              </div>

              {/* District */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                  {t.dashboard.districtLabel}
                </label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 text-xs font-medium"
                >
                  <option value="All" className="bg-slate-900">
                    {t.dashboard.allDistricts}
                  </option>
                  {districtsList.map((d) => (
                    <option key={d} value={d} className="bg-slate-900">
                      {translateDistrict(d)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Quota Type */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                  {t.dashboard.quotaTypeLabel}
                </label>
                <select
                  value={quotaType}
                  onChange={(e) => setQuotaType(e.target.value)}
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 text-xs font-medium"
                >
                  <option value="Any" className="bg-slate-900">
                    {t.dashboard.quotaAny}
                  </option>
                  <option value="Government" className="bg-slate-900">
                    {t.dashboard.quotaGovt}
                  </option>
                  <option value="COMEDK" className="bg-slate-900">
                    {t.dashboard.quotaComedk}
                  </option>
                  <option value="SNQ" className="bg-slate-900">
                    {t.dashboard.quotaSnq}
                  </option>
                  <option value="Management" className="bg-slate-900">
                    {t.dashboard.quotaMgmt}
                  </option>
                </select>
              </div>

              {/* Reservation Category */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                  {t.dashboard.categoryOptional}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 text-xs font-medium"
                >
                  <option value="Not Specified" className="bg-slate-900 text-white">
                    {t.dashboard.notSpecified}
                  </option>
                  {categoriesList.length > 0 ? (
                    categoriesList.map((c: any) => (
                      <option
                        key={c.id || c.category_code}
                        value={c.category_code}
                        className="bg-slate-900 text-white"
                      >
                        {c.category_code} — {translateCategoryName(c.category_code, c.category_name)}
                      </option>
                    ))
                  ) : (
                    <>
                      <option value="GM" className="bg-slate-900 text-white">GM — {translateCategoryName('GM', 'General Merit')}</option>
                      <option value="2AG" className="bg-slate-900 text-white">2AG — {translateCategoryName('2AG', 'Category 2A General')}</option>
                      <option value="3AG" className="bg-slate-900 text-white">3AG — {translateCategoryName('3AG', 'Category 3A General')}</option>
                      <option value="SCG" className="bg-slate-900 text-white">SCG — {translateCategoryName('SCG', 'Scheduled Caste General')}</option>
                      <option value="STG" className="bg-slate-900 text-white">STG — {translateCategoryName('STG', 'Scheduled Tribe General')}</option>
                    </>
                  )}
                </select>
                <span className="text-[10px] text-slate-400 mt-1 block leading-snug">
                  {t.predict.categoryHint}
                </span>
              </div>

              <div className="border-t border-slate-800 pt-4 space-y-3">
                <div>
                  <h3 className="text-xs font-bold text-white">{t.dashboard.examRankSection}</h3>
                  <p className="text-[11px] text-slate-400 leading-relaxed mt-0.5">
                    {t.dashboard.examRankHint}
                  </p>
                </div>

                {/* KCET Rank Stepper */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    {t.dashboard.kcetRankInput}
                  </label>
                  <div className="flex items-center glass-input rounded-xl overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setKcetRank((r) => Math.max(0, r - 1000))}
                      className="px-3 py-2 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                      aria-label="Decrease KCET rank"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <input
                      type="number"
                      min={0}
                      max={500000}
                      value={kcetRank}
                      onChange={(e) => setKcetRank(Math.max(0, parseInt(e.target.value || '0', 10)))}
                      className="w-full bg-transparent text-center font-mono text-xs font-bold text-white focus:outline-none py-1.5"
                    />
                    <button
                      type="button"
                      onClick={() => setKcetRank((r) => Math.min(500000, r + 1000))}
                      className="px-3 py-2 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                      aria-label="Increase KCET rank"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* COMEDK Rank Stepper */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    {t.dashboard.comedkRankInput}
                  </label>
                  <div className="flex items-center glass-input rounded-xl overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setComedkRank((r) => Math.max(0, r - 1000))}
                      className="px-3 py-2 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                      aria-label="Decrease COMEDK rank"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <input
                      type="number"
                      min={0}
                      max={500000}
                      value={comedkRank}
                      onChange={(e) => setComedkRank(Math.max(0, parseInt(e.target.value || '0', 10)))}
                      className="w-full bg-transparent text-center font-mono text-xs font-bold text-white focus:outline-none py-1.5"
                    />
                    <button
                      type="button"
                      onClick={() => setComedkRank((r) => Math.min(500000, r + 1000))}
                      className="px-3 py-2 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                      aria-label="Increase COMEDK rank"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* JEE Main Rank Stepper */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    {t.dashboard.jeeRankInput}
                  </label>
                  <div className="flex items-center glass-input rounded-xl overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setJeeRank((r) => Math.max(0, r - 1000))}
                      className="px-3 py-2 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                      aria-label="Decrease JEE rank"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <input
                      type="number"
                      min={0}
                      max={2000000}
                      value={jeeRank}
                      onChange={(e) => setJeeRank(Math.max(0, parseInt(e.target.value || '0', 10)))}
                      className="w-full bg-transparent text-center font-mono text-xs font-bold text-white focus:outline-none py-1.5"
                    />
                    <button
                      type="button"
                      onClick={() => setJeeRank((r) => Math.min(2000000, r + 1000))}
                      className="px-3 py-2 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                      aria-label="Increase JEE rank"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-800 pt-4 space-y-3">
                {/* Set Max Fee Cap Checkbox */}
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={useMaxFee}
                    onChange={(e) => setUseMaxFee(e.target.checked)}
                    className="w-4 h-4 rounded accent-cyan-500"
                  />
                  <span className="text-xs font-semibold text-slate-200">
                    {t.dashboard.setMaxFeeCap}
                  </span>
                </label>

                {useMaxFee && (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">
                      {t.dashboard.maxFeeLabel}
                    </label>
                    <div className="flex items-center glass-input rounded-xl overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setMaxFee((f) => Math.max(10000, f - 5000))}
                        className="px-3 py-2.5 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                        aria-label="Decrease max fee"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <input
                        type="number"
                        min={10000}
                        step={5000}
                        value={maxFee}
                        onChange={(e) => setMaxFee(Math.max(0, parseInt(e.target.value || '0', 10)))}
                        className="w-full bg-transparent text-center font-mono text-xs font-bold text-white focus:outline-none py-2"
                      />
                      <button
                        type="button"
                        onClick={() => setMaxFee((f) => f + 5000)}
                        className="px-3 py-2.5 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                        aria-label="Increase max fee"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Number of Recommendations Slider */}
                <div className="pt-1">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-bold text-slate-200">{t.dashboard.numRecommendations}</span>
                    <span className="font-mono font-black text-cyan-300 bg-cyan-950/70 border border-cyan-500/40 px-2 py-0.5 rounded-md">
                      {topN}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={15}
                    value={topN}
                    onChange={(e) => setTopN(parseInt(e.target.value, 10))}
                    className="w-full accent-cyan-400 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                    <span>1</span>
                    <span>8</span>
                    <span>15</span>
                  </div>
                </div>
              </div>
            </aside>

            {/* RIGHT MAIN PANEL: PREFERENCE PROMPT + DETAILED BREAKDOWN */}
            <div className="lg:col-span-8 xl:col-span-9 space-y-6">
              {/* Preference Prompt Box */}
              <div className="glass-card rounded-3xl bg-slate-900/85 border border-slate-800 p-6 sm:p-7 shadow-2xl space-y-4">
                <div>
                  <label className="block text-sm font-bold text-white mb-2">
                    {t.dashboard.promptLabel}
                  </label>
                  <textarea
                    rows={3}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder={t.dashboard.promptPlaceholder}
                    className="w-full glass-input rounded-2xl p-4 text-sm text-white placeholder-slate-400 resize-none"
                  />
                </div>

                {/* Quick Example Prompt Chips */}
                <div className="flex flex-wrap gap-2">
                  {[t.dashboard.quickPrompt1, t.dashboard.quickPrompt2, t.dashboard.quickPrompt3].map(
                    (sample, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleQuickPrompt(sample)}
                        className="text-[11px] font-semibold px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-cyan-950/70 border border-slate-700 hover:border-cyan-500/50 text-slate-300 hover:text-cyan-200 transition-all text-left"
                      >
                        + {sample}
                      </button>
                    )
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    disabled={searching}
                    onClick={() => runRecommendations()}
                    className="px-6 py-3 gradient-btn text-white font-extrabold rounded-2xl shadow-xl hover:shadow-cyan-500/30 flex items-center gap-2 text-xs sm:text-sm disabled:opacity-60 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>
                      {searching ? t.dashboard.generatingRecommendations : t.dashboard.getRecommendations}
                    </span>
                  </button>

                  {!user && (
                    <div className="flex items-center gap-2 text-[11px] text-slate-400">
                      <span>{t.dashboard.signInToSync}</span>
                      <Link
                        to="/login"
                        className="inline-flex items-center gap-1 text-cyan-400 hover:text-cyan-300 font-bold"
                      >
                        <LogIn className="w-3.5 h-3.5" />
                        <span>{t.dashboard.signInBtn}</span>
                      </Link>
                    </div>
                  )}
                </div>
              </div>

              {searchError && (
                <div className="p-4 bg-red-950/40 border border-red-500/40 text-red-200 rounded-2xl text-xs flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
                  <span>{searchError}</span>
                </div>
              )}

              {/* Results Header & Detailed Breakdown Cards */}
              {aiResults ? (
                <div className="space-y-4">
                  {/* Match Overview Strip */}
                  <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h2 className="text-xl font-black text-white">
                          {t.dashboard.detailedBreakdown}
                        </h2>
                        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300">
                          {t.dashboard.showingTop} {aiResults.returned_count}
                        </span>
                        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-300">
                          {aiResults.total_matched} {t.dashboard.matchedPrograms}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full bg-indigo-950/70 border border-indigo-500/40 text-indigo-200">
                          <Cpu className="w-3.5 h-3.5 text-indigo-300" />
                          <span>{aiResults.model_used}</span>
                        </span>
                        {comparingList.length > 0 && (
                          <button
                            type="button"
                            onClick={handleGoToCompare}
                            className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 transition-colors"
                          >
                            <Scale className="w-3.5 h-3.5" />
                            <span>
                              {t.dashboard.addCompare} ({comparingList.length})
                            </span>
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {aiResults.summary}
                    </p>

                    {aiResults.applied_filters && (
                      <div className="flex items-center gap-2 flex-wrap pt-1 text-[11px]">
                        <span className="font-bold text-slate-400">{t.dashboard.appliedFiltersTitle}</span>
                        {aiResults.applied_filters.district && (
                          <span className="px-2.5 py-0.5 rounded-full bg-slate-800/80 border border-slate-700 text-slate-200 font-medium">
                            {t.dashboard.districtLabel}: {aiResults.applied_filters.district === 'All' ? t.dashboard.allDistricts : translateDistrict(aiResults.applied_filters.district)}
                          </span>
                        )}
                        {aiResults.applied_filters.quota_type && (
                          <span className="px-2.5 py-0.5 rounded-full bg-slate-800/80 border border-slate-700 text-slate-200 font-medium">
                            {t.dashboard.quotaTypeLabel}: {aiResults.applied_filters.quota_type}
                          </span>
                        )}
                        {aiResults.applied_filters.max_fee_inr && (
                          <span className="px-2.5 py-0.5 rounded-full bg-slate-800/80 border border-slate-700 text-emerald-300 font-mono font-medium">
                            &le; {formatCurrency(aiResults.applied_filters.max_fee_inr)}
                          </span>
                        )}
                        {aiResults.applied_filters.ranks &&
                          Object.entries(aiResults.applied_filters.ranks).map(([exam, rankVal]) => (
                            <span
                              key={exam}
                              className="px-2.5 py-0.5 rounded-full bg-cyan-950/70 border border-cyan-500/40 text-cyan-200 font-mono font-semibold"
                            >
                              {exam}: {Number(rankVal).toLocaleString('en-IN')}
                            </span>
                          ))}
                      </div>
                    )}

                    {(aiResults.detected_branches.length > 0 ||
                      aiResults.prefer_low_fee ||
                      aiResults.prefer_snq) && (
                        <div className="flex items-center gap-2 flex-wrap pt-1 text-[11px]">
                          <span className="font-bold text-slate-400">{t.dashboard.detectedFocus}</span>
                          {aiResults.detected_branches.map((b) => (
                            <span
                              key={b}
                              className="px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-cyan-300 font-semibold"
                            >
                              {translateBranch(b)}
                            </span>
                          ))}
                          {aiResults.prefer_low_fee && (
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 font-semibold">
                              {t.dashboard.lowFeeTag}
                            </span>
                          )}
                          {aiResults.prefer_snq && (
                            <span className="px-2.5 py-0.5 rounded-full bg-amber-950/70 border border-amber-500/40 text-amber-300 font-semibold">
                              {t.dashboard.snqTag}
                            </span>
                          )}
                        </div>
                      )}
                  </div>

                  {/* Accordion Cards */}
                  <div className="space-y-4">
                    {aiResults.recommendations.map((rec) => {
                      const cardKey = `${rec.college_id}-${rec.branch_id}`;
                      const isExpanded = expandedCards[cardKey] !== false;
                      const saved = isCardSaved(rec.college_id, rec.branch_id);
                      const isComparing = comparingList.some(
                        (c) => c.college_id === rec.college_id && c.branch_id === rec.branch_id
                      );

                      return (
                        <div
                          key={cardKey}
                          className="glass-card rounded-2xl bg-slate-900/90 border border-slate-800 overflow-hidden shadow-xl"
                        >
                          {/* Card Header (Accordion Toggle) */}
                          <button
                            type="button"
                            onClick={() => toggleExpandCard(cardKey)}
                            className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-800/40 transition-colors"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              {isExpanded ? (
                                <ChevronUp className="w-4 h-4 text-cyan-400 shrink-0" />
                              ) : (
                                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                              )}
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-mono text-xs font-black text-cyan-300 bg-cyan-950/80 border border-cyan-500/40 px-2 py-0.5 rounded-md">
                                    #{rec.rank_order} · {rec.program_id || `${rec.college_code}_${rec.branch_code}`}
                                  </span>
                                  <h3 className="text-sm sm:text-base font-extrabold text-white truncate">
                                    {rec.college_name} — {translateBranch(rec.normalized_branch_name)} ({rec.branch_code})
                                  </h3>
                                </div>
                                <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-2 flex-wrap">
                                  <span>{translateDistrict(rec.district)}</span>
                                  <span>•</span>
                                  <span className="text-slate-300 font-medium">{rec.college_type}</span>
                                  <span>•</span>
                                  <span className="text-emerald-300 font-mono font-bold">
                                    {t.dashboard.quotaFee}: {formatCurrency(rec.tuition_fee)}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <span
                                className={`font-mono text-xs font-black px-2.5 py-1 rounded-xl border ${rec.fit_score >= 85
                                    ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-300'
                                    : rec.fit_score >= 70
                                      ? 'bg-cyan-950/70 border-cyan-500/40 text-cyan-300'
                                      : 'bg-amber-950/70 border-amber-500/40 text-amber-300'
                                  }`}
                              >
                                {rec.fit_score}%
                              </span>
                            </div>
                          </button>

                          {/* Card Body: 4 Big KPI Metrics + Explanation + Actions */}
                          {isExpanded && (
                            <div className="px-5 pb-5 pt-2 border-t border-slate-800/80 space-y-4">
                              {/* 4-Column Metric Grid */}
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 bg-slate-950/50 border border-slate-800/70 rounded-2xl p-4">
                                <div>
                                  <div className="text-[11px] font-semibold text-slate-400">
                                    {t.dashboard.quotaFee}
                                  </div>
                                  <div className="text-xl sm:text-2xl font-black font-mono text-white mt-0.5">
                                    {formatCurrency(rec.tuition_fee)}
                                  </div>
                                </div>

                                <div>
                                  <div className="text-[11px] font-semibold text-slate-400">
                                    {t.dashboard.snqFee}
                                  </div>
                                  <div className="text-xl sm:text-2xl font-black font-mono text-emerald-300 mt-0.5">
                                    {rec.snq_fee ? formatCurrency(rec.snq_fee) : t.dashboard.naText}
                                  </div>
                                </div>

                                <div>
                                  <div className="text-[11px] font-semibold text-slate-400">
                                    {t.dashboard.quotaSeats}
                                  </div>
                                  <div className="text-xl sm:text-2xl font-black font-mono text-cyan-300 mt-0.5">
                                    {rec.quota_seats}
                                  </div>
                                  <div className="text-[10px] text-slate-400 font-medium mt-0.5">
                                    {t.dashboard.snqSeatsBadge}: {rec.snq_seats}
                                    {rec.closing_rank
                                      ? ` · ${t.dashboard.cutoffBadge}: ${Math.round(rec.closing_rank).toLocaleString('en-IN')}`
                                      : ''}
                                  </div>
                                </div>

                                <div>
                                  <div className="text-[11px] font-semibold text-slate-400">
                                    {t.dashboard.fitScore}
                                  </div>
                                  <div className="text-xl sm:text-2xl font-black font-mono text-amber-300 mt-0.5">
                                    {rec.fit_score}%
                                  </div>
                                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mt-1.5">
                                    <div
                                      className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full transition-all"
                                      style={{ width: `${rec.fit_score}%` }}
                                    ></div>
                                  </div>
                                </div>
                              </div>

                              {/* Verified Explanation */}
                              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed bg-slate-950/40 border-l-4 border-cyan-400 rounded-r-xl px-4 py-3">
                                {rec.explanation}
                              </p>

                              {/* Action Strip */}
                              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                                <span className="text-[11px] text-slate-400 font-medium">
                                  {rec.category_used} · {rec.confidence_label}
                                </span>

                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    disabled={savingCardKey === cardKey}
                                    onClick={() => handleSaveCard(rec)}
                                    className={`px-3 py-1.5 rounded-xl font-bold inline-flex items-center gap-1.5 border transition-colors ${saved
                                        ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300'
                                        : 'bg-slate-800/80 hover:bg-slate-700 border-slate-700 text-slate-200'
                                      }`}
                                  >
                                    {saved ? (
                                      <Check className="w-3.5 h-3.5" />
                                    ) : (
                                      <Bookmark className="w-3.5 h-3.5" />
                                    )}
                                    <span>
                                      {saved ? t.dashboard.savedCollege : t.dashboard.saveCollege}
                                    </span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleCompareToggle(rec)}
                                    className={`px-3 py-1.5 rounded-xl font-bold inline-flex items-center gap-1.5 border transition-colors ${isComparing
                                        ? 'bg-amber-950/70 border-amber-500/50 text-amber-200'
                                        : 'bg-slate-800/80 hover:bg-slate-700 border-slate-700 text-slate-200'
                                      }`}
                                  >
                                    <Scale className="w-3.5 h-3.5" />
                                    <span>{t.dashboard.addCompare}</span>
                                  </button>

                                  <Link
                                    to={`/colleges?search=${encodeURIComponent(rec.college_code)}`}
                                    className="px-3 py-1.5 rounded-xl font-bold inline-flex items-center gap-1.5 bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-cyan-300 transition-colors"
                                  >
                                    <Compass className="w-3.5 h-3.5" />
                                    <span>{t.nav.collegeExplorer}</span>
                                  </Link>

                                  {getSafeWebsiteUrl(rec.official_website) && (
                                    <a
                                      href={getSafeWebsiteUrl(rec.official_website) || '#'}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      title={`${t.explorer.visitWebsite}: ${getSafeWebsiteUrl(rec.official_website)}`}
                                      className="px-3 py-1.5 rounded-xl font-bold inline-flex items-center gap-1.5 text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/35 hover:border-emerald-400 transition-colors"
                                    >
                                      <Globe className="w-3.5 h-3.5 shrink-0" />
                                      <span>{t.explorer.officialWebsite}</span>
                                      <ExternalLink className="w-3 h-3 shrink-0 opacity-80" />
                                    </a>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="glass-panel rounded-3xl p-10 text-center border border-dashed border-slate-700 space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 flex items-center justify-center mx-auto">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
                    {t.dashboard.emptyPromptHint}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== TAB 2: SAVED & HISTORY PORTFOLIO ==================== */}
        {activeTab === 'portfolio' && (
          <div>
            {!user ? (
              <div className="glass-card rounded-3xl p-10 text-center space-y-4 max-w-lg mx-auto">
                <User className="w-10 h-10 text-cyan-400 mx-auto" />
                <p className="text-sm text-slate-300">{t.dashboard.signInToSync}</p>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-6 py-3 gradient-btn text-white font-bold rounded-2xl text-xs shadow-lg"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{t.dashboard.signInBtn}</span>
                </Link>
              </div>
            ) : portfolioLoading ? (
              <div className="py-16 text-center text-slate-400 text-xs">{t.dashboard.loadingText}</div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Profile Card */}
                <div className="glass-card rounded-2xl bg-slate-900/80 border border-slate-800 p-6 shadow-xl h-fit">
                  <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
                    <h2 className="text-base font-bold text-white flex items-center gap-2">
                      <User className="w-4 h-4 text-cyan-400" />
                      <span>{t.dashboard.admissionProfile}</span>
                    </h2>
                    <Link to="/profile" className="text-xs font-semibold text-cyan-400 hover:text-cyan-300">
                      {t.dashboard.update}
                    </Link>
                  </div>

                  <div className="space-y-3.5 text-xs">
                    <div className="flex justify-between py-2 border-b border-slate-800/60">
                      <span className="text-slate-400">{t.dashboard.savedRank}</span>
                      <span className="font-mono font-bold text-white">
                        {profile?.kcet_rank ? profile.kcet_rank.toLocaleString('en-IN') : t.dashboard.notSet}
                      </span>
                    </div>

                    <div className="flex justify-between py-2 border-b border-slate-800/60">
                      <span className="text-slate-400">{t.dashboard.reservationCategory}</span>
                      <span className="font-bold text-amber-300 bg-amber-950/60 border border-amber-500/30 px-2 py-0.5 rounded-md">
                        {profile?.category_code || 'GM'}
                      </span>
                    </div>

                    <div className="flex justify-between py-2 border-b border-slate-800/60">
                      <span className="text-slate-400">{t.dashboard.annualBudget}</span>
                      <span className="font-mono font-bold text-emerald-400">
                        {profile?.annual_budget ? formatCurrency(profile.annual_budget) : '₹1,50,000'}
                        <span className="text-[10px] text-slate-400 font-sans block text-right">
                          ({profile?.budget_scope === 'total_annual' ? t.dashboard.totalWithHostel : t.dashboard.tuitionAndFees})
                        </span>
                      </span>
                    </div>

                    <div className="flex justify-between py-2 border-b border-slate-800/60">
                      <span className="text-slate-400">{t.dashboard.willingToRelocate}</span>
                      <span className="font-medium text-slate-200">
                        {profile?.willing_to_relocate ? t.dashboard.anywhereKarnataka : t.dashboard.preferredDistrictsOnly}
                      </span>
                    </div>

                    <div className="pt-2">
                      <span className="text-slate-400 block mb-1.5 font-medium">{t.dashboard.preferredBranches}</span>
                      <div className="flex flex-wrap gap-1.5">
                        {profile?.preferred_branches && profile.preferred_branches.length > 0 ? (
                          profile.preferred_branches.map((b, i) => (
                            <span key={i} className="text-[10px] bg-slate-800 text-slate-300 border border-slate-700 px-2 py-0.5 rounded-md font-medium">
                              {translateBranch(b)}
                            </span>
                          ))
                        ) : (
                          <span className="text-slate-500 italic">{t.dashboard.allBranchesConsidered}</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Saved Colleges + Previous Runs */}
                <div className="lg:col-span-2 space-y-8">
                  <div className="glass-card rounded-2xl bg-slate-900/80 border border-slate-800 p-6 shadow-xl">
                    <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
                      <div className="flex items-center gap-2">
                        <Bookmark className="w-5 h-5 text-teal-400" />
                        <h2 className="text-base font-bold text-white">
                          {t.dashboard.savedCollegesTitle} ({savedColleges.length})
                        </h2>
                      </div>
                      {savedColleges.length > 1 && (
                        <Link
                          to="/compare"
                          className="text-xs font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                        >
                          <Scale className="w-3.5 h-3.5" />
                          {t.dashboard.compareAll}
                        </Link>
                      )}
                    </div>

                    {savedColleges.length === 0 ? (
                      <div className="p-8 text-center border border-dashed border-slate-800 rounded-2xl bg-slate-950/40 text-xs text-slate-400">
                        {t.dashboard.noSavedColleges}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {savedColleges.map((sc) => (
                          <div
                            key={sc.id}
                            className="p-4 bg-slate-950/60 border border-slate-800/80 rounded-xl flex items-center justify-between gap-4 text-xs hover:border-slate-700 transition-colors"
                          >
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-mono font-bold text-cyan-300 bg-cyan-950 px-2 py-0.5 rounded-md text-[11px] border border-cyan-500/30">
                                  {sc.college_code}
                                </span>
                                <h4 className="font-bold text-white text-sm">{sc.college_name}</h4>
                              </div>
                              <div className="text-slate-400 mt-1">
                                {translateBranch(sc.branch_name)} •{' '}
                                <span className="text-emerald-400 font-mono font-medium">
                                  {formatCurrency(sc.govt_fee || 96574)}{t.common.yearSuffix}
                                </span>{' '}
                                • {translateDistrict(sc.district)}
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleDeleteSaved(sc.id)}
                              className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-colors"
                              title={t.common.remove}
                              aria-label={t.common.remove}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Previous Runs */}
                  <div className="glass-card rounded-2xl bg-slate-900/80 border border-slate-800 p-6 shadow-xl">
                    <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
                      <History className="w-5 h-5 text-cyan-400" />
                      <h2 className="text-base font-bold text-white">
                        {t.dashboard.previousRunsTitle}
                      </h2>
                    </div>

                    {history.length === 0 ? (
                      <div className="p-8 text-center border border-dashed border-slate-800 rounded-2xl bg-slate-950/40 text-xs text-slate-400">
                        {t.dashboard.noRunsPrefix}{' '}
                        <button
                          type="button"
                          onClick={() => setActiveTab('studio')}
                          className="text-cyan-400 font-bold underline"
                        >
                          {t.dashboard.runFirstPrediction}
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {history.map((run) => (
                          <div
                            key={run.id}
                            className="p-4 border border-slate-800/80 rounded-xl bg-slate-950/60 text-xs"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2 mb-3">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-bold text-white">
                                  {t.dashboard.rankPrefix} {run.kcet_rank?.toLocaleString('en-IN')}
                                </span>
                                <span className="text-amber-300 font-mono">
                                  {t.dashboard.categoryPrefix} {run.category_code}
                                </span>
                                <span className="text-emerald-400 font-mono">
                                  {formatCurrency(run.annual_budget || 0)}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                                <Calendar className="w-3.5 h-3.5" />
                                <span>{new Date(run.created_at).toLocaleDateString()}</span>
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              {run.recommendations?.map((item: any, i: number) => (
                                <div key={i} className="flex items-center justify-between text-slate-300 py-1 gap-2">
                                  <span className="truncate max-w-[70%]">
                                    #{i + 1} {item.college_name} ({translateBranch(item.branch_name || item.normalized_branch_name)})
                                  </span>
                                  <span className="text-cyan-300 font-mono font-medium shrink-0">
                                    {t.dashboard.closingPrefix} {Math.round(item.historical_cutoff_rank).toLocaleString('en-IN')}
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
            )}
          </div>
        )}
      </div>
    </div>
  );
};
