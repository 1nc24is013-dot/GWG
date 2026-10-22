import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, ShieldAlert, Award, FileText, Heart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Footer: React.FC = () => {
  const { language } = useAuth();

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
                Grow With Gyan
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {language === 'kn'
                ? 'ಕರ್ನಾಟಕದ ಗ್ರಾಮೀಣ ಪಿಯುಸಿ ವಿಜ್ಞಾನ ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಪಾರದರ್ಶಕ ಕೆಸಿಇಟಿ ಎಂಜಿನಿಯರಿಂಗ್ ಪ್ರವೇಶ ಮಾರ್ಗದರ್ಶನ ವೇದಿಕೆ.'
                : 'A transparent, data-driven engineering admission guidance platform empowering rural Karnataka PUC Science students with verified KCET cutoffs, branch options, and fee clarity.'}
            </p>
            <div className="flex items-center gap-1.5 text-xs text-amber-400 font-medium pt-1">
              <Award className="w-4 h-4" />
              <span>Zero AI Predictions • 100% Deterministic</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              {language === 'kn' ? 'ತ್ವರಿತ ಲಿಂಕ್‌ಗಳು' : 'Quick Navigation'}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  {language === 'kn' ? 'ಮುಖಪುಟ' : 'Home'}
                </Link>
              </li>
              <li>
                <Link to="/predict" className="hover:text-white transition-colors">
                  {language === 'kn' ? 'ಕಾಲೇಜು ಭವಿಷ್ಯ' : 'Predict My Colleges'}
                </Link>
              </li>
              <li>
                <Link to="/colleges" className="hover:text-white transition-colors">
                  {language === 'kn' ? 'ಕಾಲೇಜು ಅನ್ವೇಷಕ' : 'College Explorer'}
                </Link>
              </li>
              <li>
                <Link to="/compare" className="hover:text-white transition-colors">
                  {language === 'kn' ? 'ಕಾಲೇಜುಗಳ ಹೋಲಿಕೆ' : 'Compare Colleges'}
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-white transition-colors">
                  {language === 'kn' ? 'ವಿದ್ಯಾರ್ಥಿ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್' : 'Student Dashboard'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Data Sources */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              {language === 'kn' ? 'ದೃಢೀಕೃತ ಮೂಲಗಳು' : 'Verified Data Sources'}
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
                <span>Karnataka Examinations Authority (KEA)</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
                <span>Visvesvaraya Tech University (VTU)</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
                <span>AICTE Approved Seat Intake</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
                <span>NIRF Engineering Rankings</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
                <span>Karnataka Higher Education Fee Orders</span>
              </li>
            </ul>
          </div>

          {/* Official Transparency Disclaimer */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3 flex items-center gap-1.5 text-amber-400">
              <ShieldAlert className="w-4 h-4" />
              <span>Statutory Notice</span>
            </h4>
            <p className="text-[11px] text-slate-400 leading-relaxed bg-slate-800/60 p-3 rounded-lg border border-slate-700/60">
              {language === 'kn'
                ? 'ಸೂಚನೆ: ಬೆಳೆ ಗ್ಯಾನ್ (Grow With Gyan) ಅಧಿಕೃತ ಕೆಇಎ ಪ್ರಾಧಿಕಾರವಲ್ಲ. ಕಾಲೇಜು ಶಿಫಾರಸುಗಳು ಹಿಂದಿನ ವರ್ಷಗಳ ಕಟ್-ಆಫ್ ಶ್ರೇಣಿಗಳು ಮತ್ತು ಸರ್ಕಾರಿ ಶುಲ್ಕ ಮಾದರಿಯ ಮೇಲೆ ಆಧಾರಿತವಾದ ಮಾರ್ಗದರ್ಶಿ ಸೂಚನೆಗಳಾಗಿವೆ. ಯಾವುದೇ ಪ್ರವೇಶ ಖಚಿತತೆ ಇರುವುದಿಲ್ಲ.'
                : 'Recommendations are computed using historical KCET closing ranks and published fee matrices. They are indicative guidance tools and do not guarantee future admission. Actual cutoffs change across counselling rounds.'}
            </p>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-3">
          <p>© 2026 Grow With Gyan. Built for Karnataka PUC Science & Engineering Aspirants.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-slate-400">
              Made with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 inline" /> for Rural Karnataka
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
