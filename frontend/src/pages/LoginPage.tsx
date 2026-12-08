import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, Eye, EyeOff, AlertCircle, ArrowRight } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../i18n/useTranslation';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForgotNotice, setShowForgotNotice] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await api.login({ email, password });
      login(res.access_token, {
        id: res.user_id,
        full_name: res.full_name,
        email: res.email,
        role: res.role,
        preferred_language: res.preferred_language
      });
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || t.auth.loginErrorFallback);
    } finally {
      setLoading(false);
    }
  };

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
            {t.auth.welcomeBack}
          </h2>
          <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
            {t.auth.loginSubtitle}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-950/50 border border-red-500/40 text-red-300 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        {showForgotNotice && (
          <div className="mb-4 p-3.5 bg-blue-950/60 border border-blue-500/40 text-blue-200 rounded-xl text-xs leading-relaxed">
            {t.auth.forgotNotice}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-300 mb-1.5">{t.auth.emailLabel}</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.auth.emailPlaceholder}
              className="glass-input w-full px-4 py-3 rounded-xl text-white text-sm"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="font-bold text-slate-300">{t.auth.passwordLabel}</label>
              <button
                type="button"
                onClick={() => setShowForgotNotice(true)}
                className="text-cyan-400 hover:text-cyan-300 text-[11px] underline"
              >
                {t.auth.forgotPassword}
              </button>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="glass-input w-full px-4 py-3 rounded-xl text-white text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3.5 text-slate-400 hover:text-white"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 gradient-btn text-white font-extrabold rounded-xl shadow-xl hover:shadow-cyan-500/25 flex items-center justify-center gap-2 text-sm mt-4 disabled:opacity-50"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <>
                <span>{t.auth.signInButton}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-slate-800 text-center text-xs text-slate-400">
          {t.auth.newUserPrompt}{' '}
          <Link to="/register" className="text-cyan-400 font-bold hover:underline">
            {t.auth.createFreeAccount}
          </Link>
        </div>
      </div>
    </div>
  );
};
