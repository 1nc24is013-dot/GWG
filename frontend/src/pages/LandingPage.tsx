import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Compass,
  GraduationCap,
  ChevronRight,
  Check,
  Cpu,
  Zap,
} from 'lucide-react';
import { useTranslation } from '../i18n/useTranslation';
import heroImg from '../assets/hero.png';

export const LandingPage: React.FC = () => {
  const { t, translateDistrict } = useTranslation();
  const navigate = useNavigate();

  // Instant Interactive Simulator State
  const [simRank, setSimRank] = useState<number>(14500);
  const [simCategory, setSimCategory] = useState<string>('GM');
  const [simBudget, setSimBudget] = useState<number>(150000);

  const getSimEstimate = () => {
    const categoryRelaxation: Record<string, number> = {
      GM: 1.0,
      '2A': 1.35,
      '3A': 1.2,
      '3B': 1.2,
      SC: 2.2,
      ST: 2.0,
    };
    const effectiveRank = Math.round(simRank / (categoryRelaxation[simCategory] || 1.0));
    let eligibleCount = 0;
    let sampleColleges: string[] = [];
    let meritTier = '';

    if (effectiveRank <= 3000) {
      eligibleCount = 238;
      sampleColleges = ['UVCE (E001) - CSE', 'BMSCE (E003) - ISE', 'RVCE (E005) - ECE', 'MSRIT (E006) - AIML'];
      meritTier = t.landing.simTier1;
    } else if (effectiveRank <= 15000) {
      eligibleCount = 185;
      sampleColleges = ['BNMIT (E107) - CSE', 'NIE Mysore (E022) - ISE', 'Dayananda Sagar (E085) - ECE', 'RNSIT (E089) - AI/DS'];
      meritTier = t.landing.simTier2;
    } else if (effectiveRank <= 45000) {
      eligibleCount = 142;
      sampleColleges = ['JSSATE (E058) - CSE', 'Cambridge Institute (E129) - ISE', 'Oxford College (E056) - ECE', 'Global Academy (E078) - AI'];
      meritTier = t.landing.simTier3;
    } else {
      eligibleCount = 98;
      sampleColleges = ['Govt Engg Chamarajanagar (E183) - CSE', 'East West (E038) - ME', 'Don Bosco (E088) - EEE', 'Siddaganga (E016) - Civil'];
      meritTier = t.landing.simTier4;
    }

    const estimatedTuition = effectiveRank <= 5000 ? 56500 : 96574;
    const isBudgetSafe = simBudget >= estimatedTuition;

    return { eligibleCount, sampleColleges, meritTier, estimatedTuition, isBudgetSafe };
  };

  const simData = getSimEstimate();

  const handleLaunchWithSim = () => {
    navigate('/predict');
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#080d1a] text-slate-100 overflow-hidden relative">
      {/* Ambient glowing background orbs */}
      <div className="glow-orb-blue top-0 left-10 opacity-70"></div>
      <div className="glow-orb-teal top-40 right-10 opacity-60"></div>
      <div className="glow-orb-purple bottom-96 left-1/3 opacity-40"></div>

      {/* Hero Section */}
      <section className="relative pt-12 pb-16 lg:pt-20 lg:pb-28 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Heading, Value Prop, Quick Actions */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-tight">
                {t.landing.heroLine1}{' '}
                <span className="gradient-text block mt-1">
                  {t.landing.heroLine2}
                </span>
              </h1>

              <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed mx-auto lg:mx-0">
                {t.landing.heroDesc}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <Link
                  to="/predict"
                  className="w-full sm:w-auto px-8 py-4 gradient-btn text-white font-extrabold rounded-2xl shadow-xl hover:shadow-cyan-500/25 flex items-center justify-center gap-2.5 text-sm group transition-transform hover:scale-105"
                >
                  <Sparkles className="w-4 h-4 text-amber-300 animate-pulse shrink-0" />
                  <span>{t.landing.findCollegesNow}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform shrink-0" />
                </Link>

                <Link
                  to="/colleges"
                  className="w-full sm:w-auto px-6 py-4 bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 text-slate-200 font-bold rounded-2xl transition-all flex items-center justify-center gap-2 text-sm shadow-sm"
                >
                  <Compass className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>{t.landing.exploreColleges}</span>
                </Link>
              </div>

              {/* Guarantees row */}
              <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-slate-400">
                <span className="flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> {t.landing.guarantee1}
                </span>
                <span className="flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> {t.landing.guarantee2}
                </span>
                <span className="flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> {t.landing.guarantee3}
                </span>
              </div>
            </div>

            {/* Right Column: 3D Hero Graphic with Glass Highlight Overlay */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-3xl overflow-hidden border border-slate-700/80 shadow-2xl shadow-blue-950/60 group">
                <img
                  src={heroImg}
                  alt={t.landing.heroAlt}
                  className="w-full h-auto object-cover transform group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-60"></div>

                {/* Floating pill badge on graphic */}
                <div className="absolute bottom-4 left-4 right-4 glass-panel p-3.5 rounded-2xl flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-amber-300 tracking-wider block">
                      {t.landing.heroBadgeTop}
                    </span>
                    <span className="text-xs font-bold text-white">
                      {t.landing.heroBadgeBottom}
                    </span>
                  </div>
                  <div className="w-8 h-8 rounded-xl bg-teal-500/20 text-teal-300 flex items-center justify-center shrink-0">
                    <Cpu className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Real-Time Live Ticker Bar */}
          <div className="mt-14 glass-card rounded-3xl p-6 border border-slate-800 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="space-y-1">
              <div className="text-3xl lg:text-4xl font-black text-white font-mono">242</div>
              <div className="text-xs text-slate-400 font-medium">{t.landing.stat1Label}</div>
              <div className="text-[10px] text-teal-400">{t.landing.stat1Sub}</div>
            </div>
            <div className="space-y-1 border-l border-slate-800/80">
              <div className="text-3xl lg:text-4xl font-black text-cyan-400 font-mono">20,664</div>
              <div className="text-xs text-slate-400 font-medium">{t.landing.stat2Label}</div>
              <div className="text-[10px] text-cyan-300">{t.landing.stat2Sub}</div>
            </div>
            <div className="space-y-1 border-l border-slate-800/80">
              <div className="text-3xl lg:text-4xl font-black text-amber-400 font-mono">37</div>
              <div className="text-xs text-slate-400 font-medium">{t.landing.stat3Label}</div>
              <div className="text-[10px] text-amber-300">{t.landing.stat3Sub}</div>
            </div>
            <div className="space-y-1 border-l border-slate-800/80">
              <div className="text-3xl lg:text-4xl font-black text-emerald-400 font-mono">₹0</div>
              <div className="text-xs text-slate-400 font-medium">{t.landing.stat4Label}</div>
              <div className="text-[10px] text-emerald-300">{t.landing.stat4Sub}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Instant KCET Rank Simulator Section */}
      <section className="py-12 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="glass-card rounded-3xl bg-slate-900/90 border border-slate-800 p-6 sm:p-10 shadow-2xl relative overflow-hidden">
            <div className="glow-orb-blue -top-20 -right-20 opacity-40"></div>

            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 mb-8 border-b border-slate-800 pb-6">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-bold mb-2">
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  <span>{t.landing.simBadge}</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-white">
                  {t.landing.simTitle}
                </h2>
                <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-xl">
                  {t.landing.simDesc}
                </p>
              </div>

              <div className="px-4 py-2 rounded-2xl bg-slate-950 border border-slate-800 text-xs font-mono text-cyan-300">
                {t.landing.simLiveEngine}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Interactive Controls (7 cols) */}
              <div className="lg:col-span-7 space-y-6 text-xs">
                {/* KCET Rank Slider */}
                <div>
                  <div className="flex items-center justify-between mb-2 gap-2 flex-wrap">
                    <label className="font-bold text-slate-300 uppercase tracking-wider text-[11px]">
                      {t.landing.simRankLabel} <span className="text-white font-mono text-base font-extrabold">{simRank.toLocaleString('en-IN')}</span>
                    </label>
                    <span className="text-[11px] text-cyan-400 font-semibold">{simData.meritTier}</span>
                  </div>
                  <input
                    type="range"
                    min="500"
                    max="100000"
                    step="500"
                    value={simRank}
                    onChange={(e) => setSimRank(parseInt(e.target.value, 10))}
                    className="w-full accent-cyan-400 h-2 bg-slate-800 rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
                    <span>{t.landing.simTick1}</span>
                    <span>{t.landing.simTick2}</span>
                    <span>{t.landing.simTick3}</span>
                  </div>
                </div>

                {/* Category & Budget row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-bold text-slate-300 block mb-1.5 uppercase tracking-wider text-[11px]">
                      {t.landing.simCategoryQuota}
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {['GM', '2A', '3A', '3B', 'SC', 'ST'].map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setSimCategory(cat)}
                          className={`px-3 py-1.5 rounded-xl font-bold transition-all text-xs ${
                            simCategory === cat
                              ? 'bg-cyan-500 text-slate-950 font-black shadow-md shadow-cyan-500/30'
                              : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="font-bold text-slate-300 uppercase tracking-wider text-[11px]">
                        {t.landing.simBudgetLabel}
                      </label>
                      <span className="text-emerald-400 font-mono font-bold">
                        ₹{simBudget.toLocaleString('en-IN')}{t.common.yearSuffix}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="40000"
                      max="300000"
                      step="10000"
                      value={simBudget}
                      onChange={(e) => setSimBudget(parseInt(e.target.value, 10))}
                      className="w-full accent-emerald-400 h-2 bg-slate-800 rounded-lg cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
                      <span>{t.landing.simBudgetTick1}</span>
                      <span>{t.landing.simBudgetTick2}</span>
                      <span>{t.landing.simBudgetTick3}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Instant Output Card (5 cols) */}
              <div className="lg:col-span-5 bg-slate-950/80 border border-slate-800 rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    {t.landing.simPreviewTitle}
                  </span>
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                    ~{simData.eligibleCount} {t.landing.simCollegesQualified}
                  </span>
                </div>

                <div className="space-y-2">
                  <span className="text-[11px] text-slate-400 block font-medium">{t.landing.simSamplePrograms}</span>
                  <div className="space-y-1.5">
                    {simData.sampleColleges.map((col, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs text-slate-200 bg-slate-900/80 px-3 py-1.5 rounded-xl border border-slate-800">
                        <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                        <span className="truncate">{col}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block">{t.landing.simFeeBaseline}</span>
                    <span className="font-mono font-bold text-white">₹{simData.estimatedTuition.toLocaleString('en-IN')}{t.common.yearSuffix}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block">{t.landing.simBudgetCheck}</span>
                    <span className={`font-bold ${simData.isBudgetSafe ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {simData.isBudgetSafe ? t.landing.simWithinLimit : t.landing.simNearLimit}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleLaunchWithSim}
                  className="w-full py-3 gradient-btn text-white font-extrabold rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20 hover:scale-[1.02] transition-transform"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span>{t.landing.simCtaButton}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Step Visual Process Section */}
      <section className="py-20 bg-slate-900/60 border-y border-slate-800/80 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold text-cyan-400 tracking-wider uppercase bg-cyan-950/60 border border-cyan-800/60 px-3 py-1 rounded-full">
              {t.landing.stepsBadge}
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white mt-3">
              {t.landing.stepsTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-2">
              {t.landing.stepsDesc}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="glass-card p-6 rounded-3xl relative flex flex-col justify-between group hover:border-cyan-500/40 transition-all">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-black flex items-center justify-center text-lg mb-5 shadow-lg shadow-blue-500/20">
                  01
                </div>
                <h3 className="text-lg font-bold text-white mb-2 group-hover:text-cyan-300 transition-colors">
                  {t.landing.step1Title}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {t.landing.step1Desc}
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-800/80 text-[11px] text-slate-500 flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-teal-400 shrink-0" /> {t.landing.step1Footer}
              </div>
            </div>

            <div className="glass-card p-6 rounded-3xl relative flex flex-col justify-between group hover:border-teal-500/40 transition-all">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-600 text-white font-black flex items-center justify-center text-lg mb-5 shadow-lg shadow-teal-500/20">
                  02
                </div>
                <h3 className="text-lg font-bold text-white mb-2 group-hover:text-teal-300 transition-colors">
                  {t.landing.step2Title}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {t.landing.step2Desc}
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-800/80 text-[11px] text-slate-500 flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-teal-400 shrink-0" /> {t.landing.step2Footer}
              </div>
            </div>

            <div className="glass-card p-6 rounded-3xl relative flex flex-col justify-between group hover:border-amber-500/40 transition-all">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-600 text-white font-black flex items-center justify-center text-lg mb-5 shadow-lg shadow-amber-500/20">
                  03
                </div>
                <h3 className="text-lg font-bold text-white mb-2 group-hover:text-amber-300 transition-colors">
                  {t.landing.step3Title}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {t.landing.step3Desc}
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-800/80 text-[11px] text-slate-500 flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-teal-400 shrink-0" /> {t.landing.step3Footer}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Comparison: Traditional Agents vs Grow With Gyan */}
      <section className="py-20 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold text-emerald-400 tracking-wider uppercase bg-emerald-950/60 border border-emerald-800/60 px-3 py-1 rounded-full">
              {t.landing.gapBadge}
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white mt-3">
              {t.landing.gapTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-2">
              {t.landing.gapDesc}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="bg-red-950/20 border border-red-900/40 p-6 sm:p-8 rounded-3xl space-y-4">
              <div className="flex items-center gap-2.5 text-red-400 font-bold text-base">
                <XCircle className="w-5 h-5 shrink-0" />
                <span>{t.landing.oldWayTitle}</span>
              </div>
              <ul className="space-y-3 text-xs text-slate-300">
                <li className="flex items-start gap-2">
                  <span className="text-red-400 font-bold">✕</span>
                  <span>{t.landing.oldWay1}</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-400 font-bold">✕</span>
                  <span>{t.landing.oldWay2}</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-400 font-bold">✕</span>
                  <span>{t.landing.oldWay3}</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-400 font-bold">✕</span>
                  <span>{t.landing.oldWay4}</span>
                </li>
              </ul>
            </div>

            <div className="bg-emerald-950/20 border border-emerald-700/50 p-6 sm:p-8 rounded-3xl space-y-4">
              <div className="flex items-center gap-2.5 text-emerald-400 font-bold text-base">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>{t.landing.newWayTitle}</span>
              </div>
              <ul className="space-y-3 text-xs text-slate-200">
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span>{t.landing.newWay1}</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span>{t.landing.newWay2}</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span>{t.landing.newWay3}</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span>{t.landing.newWay4}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Premier Colleges Across Karnataka */}
      <section className="py-16 bg-slate-900/40 border-t border-slate-800/80 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between mb-8 gap-4">
            <div>
              <h3 className="text-xl font-bold text-white">
                {t.landing.featuredTitle}
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                {t.landing.featuredDesc}
              </p>
            </div>
            <Link
              to="/colleges"
              className="text-xs font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 group shrink-0"
            >
              <span>{t.landing.viewAll242}</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { code: 'E001', name: 'UVCE Bangalore', city: 'Bengaluru Urban', typeKey: 'stateAutonomous' as const },
              { code: 'E003', name: 'BMSCE Basavanagudi', city: 'Bengaluru Urban', typeKey: 'autonomous' as const },
              { code: 'E005', name: 'RV College of Engg', city: 'Bengaluru Urban', typeKey: 'autonomous' as const },
              { code: 'E006', name: 'MSRIT Bangalore', city: 'Bengaluru Urban', typeKey: 'autonomous' as const },
              { code: 'E016', name: 'SIT Tumkur', city: 'Tumakuru', typeKey: 'autonomous' as const },
              { code: 'E021', name: 'SJCE / JSS STU', city: 'Mysuru', typeKey: 'university' as const },
              { code: 'E022', name: 'NIE Mysore', city: 'Mysuru', typeKey: 'autonomous' as const },
              { code: 'E031', name: 'BEC Bagalkot', city: 'Bagalkote', typeKey: 'autonomous' as const },
              { code: 'E034', name: 'SDM Dharwad', city: 'Dharwad', typeKey: 'autonomous' as const },
              { code: 'E037', name: 'KLS GIT Belgaum', city: 'Belagavi', typeKey: 'autonomous' as const },
              { code: 'E041', name: 'PDA Gulbarga', city: 'Kalaburagi', typeKey: 'autonomous' as const },
              { code: 'E075', name: 'BITM Bellary', city: 'Ballari', typeKey: 'autonomous' as const },
            ].map((col) => (
              <div
                key={col.code}
                className="glass-card p-3.5 rounded-2xl border border-slate-800 text-xs flex flex-col justify-between hover:border-cyan-500/40 transition-colors"
              >
                <div>
                  <span className="text-[10px] font-mono font-bold text-cyan-400 block">{col.code}</span>
                  <span className="font-bold text-white text-xs mt-0.5 block leading-tight">{col.name}</span>
                </div>
                <div className="mt-2 text-[10px] text-slate-400">
                  {translateDistrict(col.city)} • {t.landing[col.typeKey]}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom Final Call to Action */}
      <section className="py-20 relative z-10 text-center bg-gradient-to-b from-slate-900 to-slate-950 border-t border-slate-800">
        <div className="max-w-4xl mx-auto px-4">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-teal-400 text-white flex items-center justify-center mx-auto mb-6 shadow-xl shadow-blue-500/30">
            <GraduationCap className="w-9 h-9" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-white">
            {t.landing.ctaTitle}
          </h2>
          <p className="text-slate-300 text-xs sm:text-sm mt-3 max-w-xl mx-auto leading-relaxed">
            {t.landing.ctaDesc}
          </p>
          <div className="mt-8 flex justify-center">
            <Link
              to="/predict"
              className="px-8 py-4 gradient-btn text-white font-extrabold rounded-2xl shadow-xl hover:shadow-cyan-500/30 text-sm flex items-center gap-2 transition-transform hover:scale-105"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>{t.landing.ctaButton}</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
