import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, AlertCircle, ArrowRight } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../i18n/useTranslation';

export const RegisterPage: React.FC = () => {
  const { login, language } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [prefLang, setPrefLang] = useState<'en' | 'kn'>(language || 'en');
  const [acceptTerms, setAcceptTerms] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorKey, setErrorKey] = useState<'mismatch' | 'terms' | 'failed' | null>(null);
  const [customError, setCustomError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorKey(null);
    setCustomError(null);

    if (password !== confirmPassword) {
      setErrorKey('mismatch');
      return;
    }
    if (!acceptTerms) {
      setErrorKey('terms');
      return;
    }

    setLoading(true);
    try {
      const res = await api.register({
        full_name: fullName,
        email,
        phone,
        password,
        preferred_language: prefLang,
        accept_terms: acceptTerms
      });

      login(res.access_token, {
        id: res.user_id,
        full_name: res.full_name,
        email: res.email,
        role: res.role,
        preferred_language: res.preferred_language
      });

      navigate('/dashboard');
    } catch (err: any) {
      if (err.message) setCustomError(err.message);
      else setErrorKey('failed');
    } finally {
      setLoading(false);
    }
  };

  const activeError =
    errorKey === 'mismatch'
      ? t.auth.regErrMismatch
      : errorKey === 'terms'
      ? t.auth.regErrTerms
      : errorKey === 'failed'
      ? t.auth.regErrFailed
      : customError;

  return (
    <div className="min-h-screen bg-[#080d1a] text-slate-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="glow-orb-blue top-1/4 left-1/4 opacity-50"></div>
      <div className="glow-orb-teal bottom-1/4 right-1/4 opacity-40"></div>

      <div className="max-w-md w-full glass-card rounded-3xl bg-slate-900/85 border border-slate-800 p-8 shadow-2xl relative z-10">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-cyan-500/20">
            <GraduationCap className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-black text-white mt-4">
            {t.auth.regTitle}
          </h2>
          <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
            {t.auth.regSubtitle}
          </p>
        </div>

        {activeError && (
          <div className="mb-4 p-3 bg-red-950/50 border border-red-500/40 text-red-300 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
            <span>{activeError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-bold text-slate-300 mb-1">{t.auth.fullNameReq}</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={t.auth.fullNamePlaceholder}
              className="glass-input w-full px-4 py-2.5 rounded-xl text-white text-sm"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-300 mb-1">{t.auth.emailReq}</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.auth.emailPlaceholder}
              className="glass-input w-full px-4 py-2.5 rounded-xl text-white text-sm"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-300 mb-1">{t.auth.phoneOpt}</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={t.auth.phonePlaceholder}
              className="glass-input w-full px-4 py-2.5 rounded-xl text-white text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-300 mb-1">{t.auth.passwordReq}</label>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="glass-input w-full px-3.5 py-2.5 rounded-xl text-white text-sm"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1">{t.auth.confirmPasswordReq}</label>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="glass-input w-full px-3.5 py-2.5 rounded-xl text-white text-sm"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-[11px] text-cyan-400 hover:text-cyan-300"
            >
              {showPassword ? t.auth.hidePasswords : t.auth.showPasswords}
            </button>

            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-400">{t.auth.languageLabel}</span>
              <button
                type="button"
                onClick={() => setPrefLang(prefLang === 'en' ? 'kn' : 'en')}
                className="text-[11px] font-bold text-amber-300 hover:underline"
              >
                {prefLang === 'kn' ? 'ಕನ್ನಡ (KN)' : 'English (EN)'}
              </button>
            </div>
          </div>

          <div className="pt-2">
            <label className="flex items-start gap-2.5 cursor-pointer text-[11px] text-slate-300 leading-snug">
              <input
                type="checkbox"
                required
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                className="w-4 h-4 text-cyan-500 rounded bg-slate-900 border-slate-700 focus:ring-cyan-500 mt-0.5"
              />
              <span>{t.auth.termsAgree}</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 gradient-btn text-white font-extrabold rounded-xl shadow-xl hover:shadow-cyan-500/25 flex items-center justify-center gap-2 text-sm mt-3 disabled:opacity-50"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <>
                <span>{t.auth.completeRegButton}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-800 text-center text-xs text-slate-400">
          {t.auth.alreadyRegistered}{' '}
          <Link to="/login" className="text-cyan-400 font-bold hover:underline">
            {t.auth.signInHere}
          </Link>
        </div>
      </div>
    </div>
  );
};
