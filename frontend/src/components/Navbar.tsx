import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../store/useAuthStore';
import { Sun, Moon, Eye, User, LogOut, Globe, Type } from 'lucide-react';

const Navbar: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { user, logout, theme, toggleTheme, highContrast, toggleHighContrast, fontSize, setFontSize } = useAuthStore();

  const handleLanguageToggle = () => {
    const nextLang = i18n.language === 'en' ? 'hi' : 'en';
    i18n.changeLanguage(nextLang);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const adjustFontSize = (direction: 'up' | 'down' | 'reset') => {
    if (direction === 'up' && fontSize < 130) setFontSize(fontSize + 10);
    if (direction === 'down' && fontSize > 90) setFontSize(fontSize - 10);
    if (direction === 'reset') setFontSize(100);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md transition-colors duration-300">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-saffron-500 via-white to-tricolor-green p-[2px] shadow-sm">
            <div className="w-full h-full rounded-md bg-ashoka-900 flex items-center justify-center font-bold text-white text-base">
              eSP
            </div>
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-lg leading-tight bg-gradient-to-r from-saffron-600 via-ashoka-900 to-tricolor-green bg-clip-text text-transparent dark:from-saffron-500 dark:via-blue-400 dark:to-emerald-400">
              e-Seva Parivahan
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
              {t('tagline')}
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-600 dark:text-slate-300">
          <Link to="/" className="hover:text-saffron-500 transition-colors">{t('nav.home')}</Link>
          <Link to="/rto-locator" className="hover:text-saffron-500 transition-colors">{t('nav.rtoLocator')}</Link>
          <Link to="/track-status" className="hover:text-saffron-500 transition-colors">{t('nav.trackApp')}</Link>
          <Link to="/verify-license" className="hover:text-saffron-500 transition-colors">{t('nav.verifyLicense')}</Link>
          <Link to="/faq" className="hover:text-saffron-500 transition-colors">{t('nav.faq')}</Link>
          <Link to="/grievances" className="hover:text-saffron-500 transition-colors">{t('nav.grievances')}</Link>
        </nav>

        {/* Control Center */}
        <div className="flex items-center gap-3">
          {/* Accessibility Settings Dropdown/Group */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
            {/* Font Adjuster */}
            <button
              onClick={() => adjustFontSize('up')}
              className="p-1 hover:bg-white dark:hover:bg-slate-700 rounded text-slate-600 dark:text-slate-300"
              title="Increase text size"
            >
              <Type size={16} className="stroke-[2.5]" />
            </button>
            <button
              onClick={() => adjustFontSize('reset')}
              className="px-1 text-[10px] hover:bg-white dark:hover:bg-slate-700 rounded font-bold text-slate-600 dark:text-slate-300"
              title="Reset text size"
            >
              A
            </button>
            {/* High Contrast */}
            <button
              onClick={toggleHighContrast}
              className={`p-1 rounded ${highContrast ? 'bg-yellow-400 text-black' : 'hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300'}`}
              title="Toggle High Contrast Mode"
            >
              <Eye size={16} />
            </button>
            {/* Dark Mode */}
            <button
              onClick={toggleTheme}
              className="p-1 hover:bg-white dark:hover:bg-slate-700 rounded text-slate-600 dark:text-slate-300"
              title="Toggle Color Theme"
            >
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>
          </div>

          {/* Lang Toggle */}
          <button
            onClick={handleLanguageToggle}
            className="flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
          >
            <Globe size={14} />
            {i18n.language === 'en' ? 'हिन्दी' : 'English'}
          </button>

          {/* Auth Button */}
          {user ? (
            <div className="flex items-center gap-3">
              <Link
                to={
                  user.role === 'superadmin'
                    ? '/superadmin'
                    : user.role === 'officer'
                    ? '/officer'
                    : '/dashboard'
                }
                className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 bg-ashoka-900 text-white rounded-lg hover:bg-ashoka-950 transition-colors shadow-sm"
              >
                <User size={14} />
                <span className="hidden sm:inline">{user.name.split(' ')[0]}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="p-2 text-slate-500 hover:text-red-500 dark:text-slate-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                title={t('nav.logout')}
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="text-xs font-bold px-3.5 py-2 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
              >
                {t('nav.login')}
              </Link>
              <Link
                to="/register"
                className="text-xs font-bold px-3.5 py-2 bg-saffron-500 text-white rounded-lg hover:bg-saffron-600 transition-colors shadow-md shadow-saffron-500/10"
              >
                {t('nav.register')}
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
