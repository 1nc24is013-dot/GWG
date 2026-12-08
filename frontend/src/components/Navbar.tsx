import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../i18n/useTranslation';
import {
  GraduationCap,
  Menu,
  X,
  LogOut,
  Sparkles,
  Compass,
  BarChart3,
  ShieldCheck,
} from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { t, language, setLanguage } = useTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/80 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex justify-between h-16 items-center gap-3">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 2xl:gap-5 shrink-0">
            <Link to="/" className="flex items-center gap-2.5 group shrink-0">
              <div className="relative">
                <div className="w-9 h-9 xl:w-10 xl:h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-teal-400 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 group-hover:shadow-blue-500/40 transition-all duration-300">
                  <GraduationCap className="w-5 h-5 xl:w-6 xl:h-6" />
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 border-2 border-slate-950 rounded-full"></div>
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="text-base xl:text-lg font-black tracking-tight text-white group-hover:text-cyan-300 transition-colors whitespace-nowrap">
                    {t.common.appName}
                  </span>
                  <span className="hidden 2xl:inline-block text-[9px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded-sm bg-gradient-to-r from-amber-500/20 to-red-500/20 text-amber-300 border border-amber-500/30">
                    {t.common.karnataka}
                  </span>
                </div>
                <span className="hidden 2xl:block text-[10px] font-medium text-slate-400 tracking-wider">
                  {t.nav.subtitle}
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden lg:flex items-center gap-1 flex-nowrap">
              <Link
                to="/"
                className={`px-2 xl:px-2.5 py-1.5 rounded-lg text-[11px] xl:text-xs font-semibold tracking-wide transition-all whitespace-nowrap ${
                  isActive('/')
                    ? 'text-cyan-400 bg-cyan-950/40 border border-cyan-800/60 shadow-xs'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900/60'
                }`}
              >
                {t.nav.home}
              </Link>
              <Link
                to="/predict"
                className={`px-2 xl:px-2.5 py-1.5 rounded-lg text-[11px] xl:text-xs font-semibold tracking-wide transition-all flex items-center gap-1 whitespace-nowrap ${
                  isActive('/predict')
                    ? 'text-amber-400 bg-amber-950/40 border border-amber-800/60 shadow-xs'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900/60'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse shrink-0" />
                <span>{t.nav.predictColleges}</span>
              </Link>
              <Link
                to="/colleges"
                className={`px-2 xl:px-2.5 py-1.5 rounded-lg text-[11px] xl:text-xs font-semibold tracking-wide transition-all flex items-center gap-1 whitespace-nowrap ${
                  isActive('/colleges')
                    ? 'text-cyan-400 bg-cyan-950/40 border border-cyan-800/60 shadow-xs'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900/60'
                }`}
              >
                <Compass className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                <span>{t.nav.collegeExplorer}</span>
              </Link>
              <Link
                to="/compare"
                className={`px-2 xl:px-2.5 py-1.5 rounded-lg text-[11px] xl:text-xs font-semibold tracking-wide transition-all flex items-center gap-1 whitespace-nowrap ${
                  isActive('/compare')
                    ? 'text-indigo-400 bg-indigo-950/40 border border-indigo-800/60 shadow-xs'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900/60'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span>{t.nav.compare}</span>
              </Link>
              <Link
                to="/dashboard"
                className={`px-2 xl:px-2.5 py-1.5 rounded-lg text-[11px] xl:text-xs font-semibold tracking-wide transition-all whitespace-nowrap ${
                  isActive('/dashboard')
                    ? 'text-blue-400 bg-blue-950/40 border border-blue-800/60 shadow-xs'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900/60'
                }`}
              >
                {t.nav.dashboard}
              </Link>
              {user?.role === 'admin' && (
                <Link
                  to="/admin/import"
                  className={`px-2 xl:px-2.5 py-1.5 rounded-lg text-[11px] xl:text-xs font-semibold tracking-wide transition-all flex items-center gap-1 whitespace-nowrap ${
                    isActive('/admin/import')
                      ? 'text-purple-400 bg-purple-950/40 border border-purple-800/60'
                      : 'text-purple-300 hover:text-white hover:bg-purple-950/30'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                  <span>{t.nav.adminHub}</span>
                </Link>
              )}
            </div>
          </div>

          {/* Right Controls */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <ThemeToggle />

            {/* Bilingual Switcher */}
            <div className="flex items-center bg-slate-900/90 border border-slate-800 p-0.5 rounded-xl shadow-inner">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all ${
                  language === 'en'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {t.common.english}
              </button>
              <button
                type="button"
                onClick={() => setLanguage('kn')}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all ${
                  language === 'kn'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {t.common.kannada}
              </button>
            </div>

            {user ? (
              <div className="flex items-center space-x-2">
                <Link
                  to="/profile"
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-semibold text-slate-200 transition-colors"
                >
                  <div className="w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-[10px]">
                    {user.full_name.charAt(0).toUpperCase()}
                  </div>
                  <span className="max-w-[110px] truncate">{user.full_name}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-950/20 border border-transparent hover:border-rose-900/40 transition-colors"
                  title={t.nav.logout}
                  aria-label={t.nav.logout}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2.5">
                <Link
                  to="/login"
                  className="px-3.5 py-1.5 text-xs font-semibold text-slate-300 hover:text-white transition-colors whitespace-nowrap"
                >
                  {t.nav.logIn}
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-1.5 text-xs font-bold text-white gradient-btn rounded-xl shadow-md whitespace-nowrap"
                >
                  {t.nav.getStarted}
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu hamburger */}
          <div className="flex items-center lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-400 hover:text-white bg-slate-900 border border-slate-800"
              aria-label="Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-slate-800 bg-slate-950 px-4 pt-3 pb-6 space-y-2">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-xl text-sm font-medium text-slate-200 hover:bg-slate-900"
          >
            {t.nav.home}
          </Link>
          <Link
            to="/predict"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-xl text-sm font-bold text-amber-400 bg-amber-950/20 border border-amber-800/40"
          >
            {t.nav.predictColleges}
          </Link>
          <Link
            to="/colleges"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-xl text-sm font-medium text-slate-200 hover:bg-slate-900"
          >
            {t.nav.collegeExplorer}
          </Link>
          <Link
            to="/compare"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-xl text-sm font-medium text-slate-200 hover:bg-slate-900"
          >
            {t.nav.compareColleges}
          </Link>
          <Link
            to="/dashboard"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-xl text-sm font-medium text-slate-200 hover:bg-slate-900"
          >
            {t.nav.dashboard}
          </Link>
          {user && (
            <Link
              to="/profile"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-sm font-medium text-slate-200 hover:bg-slate-900"
            >
              {t.nav.profile}
            </Link>
          )}
          {user?.role === 'admin' && (
            <Link
              to="/admin/import"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-sm font-medium text-purple-300 hover:bg-slate-900"
            >
              {t.nav.adminHub}
            </Link>
          )}

          <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`px-2.5 py-1 text-xs font-bold rounded-lg ${
                    language === 'en' ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-400'
                  }`}
                >
                  {t.common.enShort}
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('kn')}
                  className={`px-2.5 py-1 text-xs font-bold rounded-lg ${
                    language === 'kn' ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-400'
                  }`}
                >
                  {t.common.knShort}
                </button>
              </div>
            </div>

            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="text-xs font-bold text-rose-400 hover:text-rose-300 flex items-center gap-1"
              >
                <LogOut className="w-4 h-4" />
                <span>{t.nav.logout}</span>
              </button>
            ) : (
              <div className="flex gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-xs font-medium px-3 py-1.5 border border-slate-700 text-slate-200 rounded-lg"
                >
                  {t.nav.logIn}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-xs font-bold px-3 py-1.5 gradient-btn text-white rounded-lg"
                >
                  {t.nav.signUp}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};
