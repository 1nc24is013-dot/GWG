import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, ShieldAlert, Award, Heart } from 'lucide-react';
import { useTranslation } from '../i18n/useTranslation';

export const Footer: React.FC = () => {
  const { t } = useTranslation();

  return (
    <footer className="bg-slate-900 text-slate-300 pt-12 pb-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Brand & Mission */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                <GraduationCap className="w-5 h-5" />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">
                {t.common.appName}
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {t.footer.mission}
            </p>
            <div className="flex items-center gap-1.5 text-xs text-amber-400 font-medium pt-1">
              <Award className="w-4 h-4 shrink-0" />
              <span>{t.footer.zeroAiBadge}</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              {t.footer.quickNav}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  {t.footer.home}
                </Link>
              </li>
              <li>
                <Link to="/predict" className="hover:text-white transition-colors">
                  {t.footer.predictMyColleges}
                </Link>
              </li>
              <li>
                <Link to="/colleges" className="hover:text-white transition-colors">
                  {t.footer.collegeExplorer}
                </Link>
              </li>
              <li>
                <Link to="/compare" className="hover:text-white transition-colors">
                  {t.footer.compareColleges}
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-white transition-colors">
                  {t.footer.studentDashboard}
                </Link>
              </li>
            </ul>
          </div>

          {/* Data Sources */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              {t.footer.verifiedSources}
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              {t.footer.sourcesList.map((src, i) => (
                <li key={i} className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400 shrink-0"></span>
                  <span>{src}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Official Transparency Disclaimer */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3 flex items-center gap-1.5 text-amber-400">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{t.footer.statutoryNotice}</span>
            </h4>
            <p className="text-[11px] text-slate-400 leading-relaxed bg-slate-800/60 p-3 rounded-lg border border-slate-700/60">
              {t.footer.disclaimer}
            </p>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-3">
          <p>{t.footer.copyright}</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-slate-400">
              {t.footer.madeWith} <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 inline" /> {t.footer.forRuralKarnataka}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
