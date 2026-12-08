import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  language: 'en' | 'kn';
  setLanguage: (lang: 'en' | 'kn') => void;
  login: (token: string, userData: any) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const getInitialLanguage = (): 'en' | 'kn' => {
  const stored = localStorage.getItem('pref_lang');
  return stored === 'kn' ? 'kn' : 'en';
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [loading, setLoading] = useState<boolean>(true);
  const [language, setLanguageState] = useState<'en' | 'kn'>(getInitialLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = (lang: 'en' | 'kn') => {
    setLanguageState(lang);
    localStorage.setItem('pref_lang', lang);
  };

  const login = (newToken: string, userData: any) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(userData);
    if (!localStorage.getItem('pref_lang') && (userData?.preferred_language === 'en' || userData?.preferred_language === 'kn')) {
      setLanguage(userData.preferred_language);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  useEffect(() => {
    const checkAuth = async () => {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        try {
          const userData = await api.getMe();
          setUser(userData);
          if (!localStorage.getItem('pref_lang') && (userData.preferred_language === 'en' || userData.preferred_language === 'kn')) {
            setLanguageState(userData.preferred_language);
          }
        } catch {
          logout();
        }
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        language,
        setLanguage,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
