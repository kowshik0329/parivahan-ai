import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../store/useAuthStore';
import {
  Sun,
  Moon,
  Eye,
  User,
  LogOut,
  Globe,
  Type,
  Menu,
  X,
  Compass,
  FileSearch,
  ShieldCheck,
  HelpCircle,
  AlertCircle,
  Home as HomeIcon,
  LayoutDashboard
} from 'lucide-react';

const Navbar: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, theme, toggleTheme, highContrast, toggleHighContrast, fontSize, setFontSize } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLanguageToggle = () => {
    const nextLang = i18n.language === 'en' ? 'hi' : 'en';
    i18n.changeLanguage(nextLang);
  };

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  const adjustFontSize = (direction: 'up' | 'down' | 'reset') => {
    if (direction === 'up' && fontSize < 130) setFontSize(fontSize + 10);
    if (direction === 'down' && fontSize > 90) setFontSize(fontSize - 10);
    if (direction === 'reset') setFontSize(100);
  };

  const navLinks = [
    { to: '/', label: t('nav.home') || 'Home', icon: HomeIcon },
    { to: '/rto-locator', label: t('nav.rtoLocator') || 'RTO Locator', icon: Compass },
    { to: '/track-status', label: t('nav.trackApp') || 'Track Status', icon: FileSearch },
    { to: '/verify-license', label: t('nav.verifyLicense') || 'Verify License', icon: ShieldCheck },
    { to: '/faq', label: t('nav.faq') || 'FAQ', icon: HelpCircle },
    { to: '/grievances', label: t('nav.grievances') || 'Grievances', icon: AlertCircle },
  ];

  const isActiveRoute = (path: string) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  const getDashboardPath = () => {
    if (!user) return '/dashboard';
    if (user.role === 'superadmin') return '/superadmin';
    if (user.role === 'officer') return '/officer';
    return '/dashboard';
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors duration-300 shadow-[0_2px_8px_-3px_rgba(0,0,0,0.06)]">
      {/* Subtle National Tricolor Accent Bar */}
      <div className="w-full h-1 bg-gradient-to-r from-saffron-500 via-white to-tricolor-green dark:via-slate-800 opacity-90" />

      <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <Link
          to="/"
          className="flex items-center gap-2.5 group focus:outline-none focus:ring-2 focus:ring-saffron-500 rounded-lg p-1"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-saffron-500 via-white to-tricolor-green p-[2px] shadow-sm transition-transform group-hover:scale-105">
            <div className="w-full h-full rounded-[10px] bg-ashoka-900 flex items-center justify-center font-bold text-white text-base tracking-wider">
              eSP
            </div>
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-base sm:text-lg leading-tight text-ashoka-900 dark:text-white tracking-tight">
              e-Seva <span className="text-saffron-500">Parivahan</span>
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold tracking-wide uppercase">
              Govt. Digital Transport Services
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1 xl:gap-2 text-sm font-semibold">
          {navLinks.map((link) => {
            const active = isActiveRoute(link.to);
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`px-3 py-1.5 rounded-lg transition-all text-xs xl:text-sm font-medium ${
                  active
                    ? 'text-ashoka-900 dark:text-saffron-500 bg-slate-100/90 dark:bg-slate-800 font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800/60'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Action & Accessibility Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Accessibility Settings Group */}
          <div
            className="flex items-center bg-slate-100 dark:bg-slate-800/90 rounded-lg p-1 border border-slate-200/70 dark:border-slate-700/60"
            role="toolbar"
            aria-label="Accessibility settings"
          >
            {/* Font Adjuster */}
            <button
              onClick={() => adjustFontSize('up')}
              className="p-1 hover:bg-white dark:hover:bg-slate-700 rounded text-slate-600 dark:text-slate-300 transition-colors"
              title="Increase text size"
              aria-label="Increase text size"
            >
              <Type size={15} className="stroke-[2.5]" />
            </button>
            <button
              onClick={() => adjustFontSize('reset')}
              className="px-1.5 text-[10px] hover:bg-white dark:hover:bg-slate-700 rounded font-bold text-slate-600 dark:text-slate-300 transition-colors"
              title="Reset text size"
              aria-label="Reset text size"
            >
              A
            </button>
            {/* High Contrast */}
            <button
              onClick={toggleHighContrast}
              className={`p-1 rounded transition-colors ${
                highContrast
                  ? 'bg-yellow-400 text-black font-bold'
                  : 'hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300'
              }`}
              title="Toggle High Contrast Mode (WCAG)"
              aria-label="Toggle High Contrast Mode"
            >
              <Eye size={15} />
            </button>
            {/* Dark Mode */}
            <button
              onClick={toggleTheme}
              className="p-1 hover:bg-white dark:hover:bg-slate-700 rounded text-slate-600 dark:text-slate-300 transition-colors"
              title="Toggle Theme"
              aria-label="Toggle Dark Mode"
            >
              {theme === 'light' ? <Moon size={15} /> : <Sun size={15} className="text-yellow-400" />}
            </button>
          </div>

          {/* Language Toggle */}
          <button
            onClick={handleLanguageToggle}
            className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700/80 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors"
            title="Switch Language"
          >
            <Globe size={13} />
            <span>{i18n.language === 'en' ? 'हिन्दी' : 'English'}</span>
          </button>

          {/* User Auth Section */}
          {user ? (
            <div className="flex items-center gap-2">
              <Link
                to={getDashboardPath()}
                className="flex items-center gap-1.5 text-xs font-bold px-3 py-2 bg-ashoka-900 text-white rounded-lg hover:bg-ashoka-950 transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-saffron-500"
              >
                <LayoutDashboard size={14} />
                <span className="hidden md:inline">{user.name.split(' ')[0]}</span>
                <span className="md:hidden">Portal</span>
              </Link>
              <button
                onClick={handleLogout}
                className="p-2 text-slate-500 hover:text-red-500 dark:text-slate-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                title={t('nav.logout') || 'Sign Out'}
                aria-label="Sign out"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                to="/login"
                className="text-xs font-bold px-3 py-1.5 text-slate-700 dark:text-slate-300 hover:text-ashoka-900 dark:hover:text-white rounded-lg transition-colors"
              >
                {t('nav.login') || 'Sign In'}
              </Link>
              <Link
                to="/register"
                className="text-xs font-bold px-3.5 py-1.5 bg-saffron-500 hover:bg-saffron-600 text-white rounded-lg transition-all shadow-sm shadow-saffron-500/20"
              >
                {t('nav.register') || 'Register'}
              </Link>
            </div>
          )}

          {/* Mobile Hamburger Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden transition-colors"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-4 space-y-3 shadow-xl animate-in slide-in-from-top-2 duration-200">
          <nav className="flex flex-col space-y-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isActiveRoute(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-saffron-500/10 text-saffron-600 dark:text-saffron-400 font-bold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon size={18} className="text-slate-400 dark:text-slate-500" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Language & Extra Mobile Actions */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <button
              onClick={handleLanguageToggle}
              className="flex items-center gap-2 text-xs font-bold px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
            >
              <Globe size={14} />
              <span>Language: {i18n.language === 'en' ? 'हिन्दी' : 'English'}</span>
            </button>

            {!user && (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-xs font-bold px-3 py-2 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                >
                  {t('nav.login') || 'Sign In'}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-xs font-bold px-3.5 py-2 bg-saffron-500 text-white rounded-lg"
                >
                  {t('nav.register') || 'Register'}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
