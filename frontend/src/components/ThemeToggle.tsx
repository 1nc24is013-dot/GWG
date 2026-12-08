import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useTranslation } from '../i18n/useTranslation';

export const ThemeToggle: React.FC<{ className?: string; showLabel?: boolean }> = ({
  className = '',
  showLabel = false
}) => {
  const { theme, toggleTheme } = useTheme();
  const { t } = useTranslation();
  const isDark = theme === 'dark';

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {showLabel && (
        <span className="text-xs font-semibold text-slate-400 dark:text-slate-400">
          {isDark ? t.common.darkMode : t.common.lightMode}
        </span>
      )}
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={isDark ? t.common.switchToLight : t.common.switchToDark}
        title={isDark ? t.common.switchToLight : t.common.switchToDark}
        className="relative w-16 h-8 rounded-full p-1 transition-colors duration-300 focus:outline-hidden focus:ring-2 focus:ring-cyan-400/50 shadow-inner select-none cursor-pointer border"
        style={{
          backgroundColor: isDark ? '#0f172a' : '#e2e8f0',
          borderColor: isDark ? 'rgba(56, 189, 248, 0.3)' : 'rgba(203, 213, 225, 0.8)'
        }}
      >
        {/* Background Icons */}
        <div className="absolute inset-0 flex items-center justify-between px-2 pointer-events-none">
          <Sun
            className={`w-3.5 h-3.5 transition-opacity duration-300 ${
              isDark ? 'text-slate-500 opacity-60' : 'text-amber-500 opacity-100'
            }`}
          />
          <Moon
            className={`w-3.5 h-3.5 transition-opacity duration-300 ${
              isDark ? 'text-cyan-400 opacity-100' : 'text-slate-400 opacity-50'
            }`}
          />
        </div>

        {/* Sliding Thumb Knob */}
        <div
          className="w-6 h-6 rounded-full shadow-md flex items-center justify-center transition-transform duration-300 ease-out"
          style={{
            transform: isDark ? 'translateX(32px)' : 'translateX(0px)',
            background: isDark
              ? 'linear-gradient(135deg, #0284c7 0%, #38bdf8 100%)'
              : 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
            boxShadow: isDark
              ? '0 0 12px rgba(56, 189, 248, 0.6)'
              : '0 0 12px rgba(245, 158, 11, 0.4)'
          }}
        >
          {isDark ? (
            <Moon className="w-3.5 h-3.5 text-slate-950 fill-slate-950" />
          ) : (
            <Sun className="w-3.5 h-3.5 text-white" />
          )}
        </div>
      </button>
    </div>
  );
};
