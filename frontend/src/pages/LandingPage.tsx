import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Compass,
  Coins,
  Target,
  BarChart3,
  GraduationCap,
  Scale,
  Users,
  Award
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const LandingPage: React.FC = () => {
  const { user, language } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-slate-900 to-blue-950 text-white py-20 lg:py-28">
        {/* Subtle decorative circles */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full overflow-hidden pointer-events-none opacity-20">
          <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-blue-500 blur-3xl"></div>
          <div className="absolute top-60 -left-40 w-96 h-96 rounded-full bg-teal-500 blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          {/* Trust Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-400/20 text-blue-300 text-xs font-semibold mb-6">
            <ShieldCheck className="w-4 h-4 text-teal-400" />
            <span>Karnataka Engineering Admissions 2026 • Grounded in Official KEA Data</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-tight">
            Your KCET Rank. Your Budget.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 via-blue-200 to-amber-300">
              Your Best College Options.
            </span>
          </h1>

          <p className="mt-6 text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
            {language === 'kn'
              ? 'ಕರ್ನಾಟಕದ ಪಿಯುಸಿ ವಿಜ್ಞಾನ ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಕಟ್-ಆಫ್ ಶ್ರೇಣಿಗಳು ಮತ್ತು ಶುಲ್ಕಗಳ ಆಧಾರದ ಮೇಲೆ ಪಾರದರ್ಶಕ ಕಾಲೇಜು ಮುನ್ನೋಟ ವೇದಿಕೆ.'
              : 'Empowering Karnataka engineering aspirants with transparent, data-driven admissions matching. Filter by your reservation category, rank, and budget to find top verified colleges.'}
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/predict"
              className="w-full sm:w-auto px-7 py-3.5 bg-gradient-to-r from-blue-600 to-teal-500 hover:from-blue-500 hover:to-teal-400 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 text-base group"
            >
              <span>{language === 'kn' ? 'ನನ್ನ ಕಾಲೇಜುಗಳನ್ನು ಹುಡುಕಿ' : 'Find My Colleges'}</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>

            <Link
              to="/colleges"
              className="w-full sm:w-auto px-6 py-3.5 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-200 font-semibold rounded-xl transition-all flex items-center justify-center gap-2 text-base"
            >
              <Compass className="w-5 h-5 text-teal-400" />
              <span>Explore All Colleges</span>
            </Link>
          </div>

          {/* Quick Metrics Bar */}
          <div className="mt-14 pt-10 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-4xl mx-auto text-center">
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white">242+</div>
              <div className="text-xs text-slate-400 mt-1">Colleges Across Karnataka</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-teal-300">20,600+</div>
              <div className="text-xs text-slate-400 mt-1">Verified KCET Cutoffs</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-amber-300">37</div>
              <div className="text-xs text-slate-400 mt-1">Reservation Categories</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400">100%</div>
              <div className="text-xs text-slate-400 mt-1">Deterministic Rule-Based</div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Step "How It Works" Section */}
      <section className="py-16 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold text-blue-700 tracking-wider uppercase bg-blue-50 px-3 py-1 rounded-full">
              Simple 3-Step Guidance
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-3">
              How Grow With Gyan Works
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              No guessing, no biased marketing. We compute your recommendations using exact database thresholds.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200/80 relative">
              <div className="w-10 h-10 rounded-xl bg-blue-700 text-white font-black flex items-center justify-center text-lg mb-4 shadow-md">
                1
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">
                Enter Your KCET Details
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Provide your KCET rank, reservation category (GM, 2A, 2B, 3A, 3B, SC sub-categories, ST), and preferred engineering branches.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200/80 relative">
              <div className="w-10 h-10 rounded-xl bg-teal-600 text-white font-black flex items-center justify-center text-lg mb-4 shadow-md">
                2
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">
                Set Your Financial Budget
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Specify your annual budget in Indian rupees (₹) and choose whether it covers tuition only or total living and hostel costs.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200/80 relative">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-white font-black flex items-center justify-center text-lg mb-4 shadow-md">
                3
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">
                Explore Top 5 Matches
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Review verified college options with historical closing cutoffs, government fees, academic indicators, and exact selection rationales.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Principles & Features Section */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold text-teal-700 tracking-wider uppercase bg-teal-50 px-3 py-1 rounded-full">
              Trust & Transparency
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-3">
              Built for Students, Not for Advertisers
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Rural Karnataka students deserve real admission data so they never overpay for lower-ranked institutions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
                <Target className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-slate-900 mb-1">
                Zero AI Predictions
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Admission chances cannot be invented by an LLM. Our engine uses deterministic database filtering and sorting only.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                <Coins className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-slate-900 mb-1">
                Strict Budget Safeguards
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Never get pushed toward expensive private quotas. If a college exceeds your budget, it is strictly excluded.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-4">
                <Scale className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-slate-900 mb-1">
                Category Integrity
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                We never substitute General Merit cutoffs for reserved categories. Sub-categories S1 to S4, rural and Kannada quotas are honored.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
                <Award className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-slate-900 mb-1">
                Transparent Provenance
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Every cutoff rank links directly to official KEA UGCET allotment archives and verified Karnataka fee orders.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Box */}
      <section className="py-14 bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Ready to find your best Karnataka engineering options?
          </h2>
          <p className="text-slate-300 text-sm mt-3 max-w-xl mx-auto">
            Take control of your engineering admissions with verified KCET cutoff ranks and government-approved fee benchmarks.
          </p>
          <div className="mt-6 flex justify-center">
            <Link
              to="/predict"
              className="px-8 py-3.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl shadow-lg transition-transform hover:scale-105"
            >
              Start College Prediction
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
