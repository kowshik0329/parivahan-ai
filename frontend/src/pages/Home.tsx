import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { useAuthStore } from '../store/useAuthStore';
import {
  FileText,
  MapPin,
  Search,
  ShieldCheck,
  Award,
  Calendar,
  Sparkles,
  ArrowRight,
  Bot,
  Zap,
  CheckCircle2,
  FileSearch,
  HelpCircle,
  Clock,
  Car
} from 'lucide-react';

const Home: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuthStore();

  const handleOpenChatbot = () => {
    window.dispatchEvent(new CustomEvent('open-chatbot'));
  };

  const coreServices = [
    {
      id: 'll-apply',
      title: "Learner's License (LL)",
      badge: '100% Contactless',
      badgeColor: 'bg-saffron-500/10 text-saffron-700 dark:text-saffron-400 border-saffron-300 dark:border-saffron-800',
      description: 'Submit age and address documents online, scan via AI OCR, and take the timed MCQ knowledge exam from home.',
      icon: FileText,
      iconBg: 'bg-saffron-500/10 text-saffron-600 dark:text-saffron-400',
      to: user ? '/ll-apply' : '/register',
      ctaText: 'Apply for LL'
    },
    {
      id: 'dl-apply',
      title: 'Permanent Driving License (DL)',
      badge: 'After 30 Days of LL',
      badgeColor: 'bg-ashoka-900/10 text-ashoka-900 dark:text-blue-400 border-blue-200 dark:border-blue-900',
      description: 'Convert your active Learner License to a permanent smart card. Select vehicle category and reserve your practical driving slot.',
      icon: Award,
      iconBg: 'bg-ashoka-900/10 text-ashoka-900 dark:text-blue-400',
      to: user ? '/dl-apply' : '/login',
      ctaText: 'Apply for DL'
    },
    {
      id: 'track-status',
      title: 'Track Application Status',
      badge: 'Real-Time Stage',
      badgeColor: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-300 dark:border-emerald-800',
      description: 'Live progress tracking across submission, automated document scrutiny, RTO processing, and digital issuance.',
      icon: FileSearch,
      iconBg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
      to: '/track-status',
      ctaText: 'Track Status'
    },
    {
      id: 'book-slot',
      title: 'Book Test & RTO Slot',
      badge: 'Instant Scheduling',
      badgeColor: 'bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-300 dark:border-purple-800',
      description: 'Select your preferred date and time at your designated Kendra for physical driving track evaluation or mock test.',
      icon: Calendar,
      iconBg: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
      to: user ? '/dashboard' : '/login',
      ctaText: 'Book Kendra Slot'
    },
    {
      id: 'verify-license',
      title: 'Verify License Authenticity',
      badge: 'Blockchain Secured',
      badgeColor: 'bg-teal-500/10 text-teal-700 dark:text-teal-400 border-teal-300 dark:border-teal-800',
      description: 'Public cryptographic validation for law enforcement and employers to check tamper-proof ledger records and QR seals.',
      icon: ShieldCheck,
      iconBg: 'bg-teal-500/10 text-teal-600 dark:text-teal-400',
      to: '/verify-license',
      ctaText: 'Verify QR / Token'
    },
    {
      id: 'rto-locator',
      title: 'RTO Office Locator',
      badge: 'Interactive Map',
      badgeColor: 'bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-300 dark:border-slate-700',
      description: 'Locate certified transport offices, GPS coordinates, operating hours, nodal officer contacts, and daily quota capacity.',
      icon: MapPin,
      iconBg: 'bg-slate-500/10 text-slate-700 dark:text-slate-300',
      to: '/rto-locator',
      ctaText: 'Find Nearest RTO'
    }
  ];

  return (
    <div className="w-full flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative w-full py-16 md:py-24 bg-gradient-to-b from-slate-50 via-white to-slate-50 dark:from-[#0b0f19] dark:via-slate-900/50 dark:to-[#0b0f19] border-b border-slate-200/80 dark:border-slate-800">
        <div className="container mx-auto px-4 max-w-5xl text-center space-y-6">
          {/* Trust Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm text-xs font-semibold text-slate-700 dark:text-slate-300">
            <span className="w-2 h-2 rounded-full bg-tricolor-green animate-pulse" />
            <span>Digital India Initiative • National Transport Services</span>
          </div>

          {/* Main Title */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white max-w-3xl mx-auto leading-tight font-sans">
            Streamlined, Modernized Driving & Vehicle Services
          </h1>

          {/* Subtitle */}
          <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            Apply for your Learner’s License, book practical driving slots, verify credentials on the cryptographic ledger, and track progress — entirely online.
          </p>

          {/* Action Button Row */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {user ? (
              <Link
                to={user.role === 'citizen' ? '/dashboard' : user.role === 'officer' ? '/officer' : '/superadmin'}
                className="px-6 py-3 bg-ashoka-900 hover:bg-ashoka-950 text-white rounded-xl text-sm font-bold shadow-md transition-all flex items-center gap-2"
              >
                <span>Go to Your Portal</span>
                <ArrowRight size={16} />
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="px-6 py-3 bg-saffron-500 hover:bg-saffron-600 text-white rounded-xl text-sm font-bold shadow-md shadow-saffron-500/20 transition-all flex items-center gap-2"
                >
                  <span>Apply for License</span>
                  <ArrowRight size={16} />
                </Link>
                <Link
                  to="/login"
                  className="px-6 py-3 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold shadow-sm transition-all"
                >
                  {t('nav.login') || 'Citizen Sign In'}
                </Link>
              </>
            )}

            <Link
              to="/track-status"
              className="px-6 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-sm font-bold transition-all flex items-center gap-2"
            >
              <FileSearch size={16} />
              <span>Track Application</span>
            </Link>
          </div>

          {/* Quick SLA / Trust Guarantee Strip */}
          <div className="pt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl mx-auto text-left">
            <div className="p-3 rounded-xl bg-white dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 text-xs">
              <span className="text-slate-400 font-medium">Processing Time</span>
              <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">Instant LL Issuance</p>
            </div>
            <div className="p-3 rounded-xl bg-white dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 text-xs">
              <span className="text-slate-400 font-medium">Verification</span>
              <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">AI OCR & Officer</p>
            </div>
            <div className="p-3 rounded-xl bg-white dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 text-xs">
              <span className="text-slate-400 font-medium">Security</span>
              <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">Cryptographic Chain</p>
            </div>
            <div className="p-3 rounded-xl bg-white dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 text-xs">
              <span className="text-slate-400 font-medium">Availability</span>
              <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">24/7 Digital Seva</p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Vehicle Services Section */}
      <section className="container mx-auto px-4 py-16 max-w-6xl">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-saffron-500/10 text-saffron-600 dark:text-saffron-400 text-xs font-bold">
            <Car size={14} />
            <span>Digital Citizen Services</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Core Driver & Vehicle Services
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Select an online service below to initiate applications, check records, or reserve slots.
          </p>
        </div>

        {/* 6-Grid Core Services Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {coreServices.map((service) => {
            const IconComponent = service.icon;
            return (
              <div
                key={service.id}
                className="civic-card p-6 flex flex-col justify-between group hover:border-saffron-400 dark:hover:border-saffron-500 transition-all"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${service.iconBg}`}>
                      <IconComponent size={22} />
                    </div>
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${service.badgeColor}`}>
                      {service.badge}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-ashoka-900 dark:group-hover:text-saffron-400 transition-colors">
                      {service.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {service.description}
                    </p>
                  </div>
                </div>

                <div className="pt-5 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <Link
                    to={service.to}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-ashoka-900 dark:text-saffron-500 hover:gap-2 transition-all"
                  >
                    <span>{service.ctaText}</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* AI Parivahan Assistance Entry Point Banner */}
      <section className="container mx-auto px-4 pb-16 max-w-6xl">
        <div className="rounded-3xl bg-gradient-to-r from-ashoka-900 via-ashoka-950 to-slate-900 text-white p-6 sm:p-10 relative overflow-hidden shadow-lg border border-slate-800">
          {/* Subtle decorative background ring */}
          <div className="absolute right-0 top-0 w-96 h-96 rounded-full bg-saffron-500/10 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-3 max-w-xl text-center md:text-left">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-saffron-400 text-xs font-bold">
                <Bot size={14} />
                <span>e-Seva Virtual AI Assistant</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Need Help Navigating Vehicle Services?
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Have questions about application steps, mock tests, fee exemptions, or RTO procedures? Our multilingual AI assistant provides real-time guidance 24/7.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
              <button
                onClick={handleOpenChatbot}
                className="px-6 py-3 bg-saffron-500 hover:bg-saffron-600 text-white rounded-xl text-sm font-bold shadow-md shadow-saffron-500/25 transition-all flex items-center gap-2"
              >
                <Sparkles size={16} />
                <span>Chat with Parivahan AI</span>
              </button>
              <Link
                to="/faq"
                className="px-5 py-3 bg-white/10 hover:bg-white/15 text-white rounded-xl text-sm font-bold border border-white/20 transition-all flex items-center gap-1.5"
              >
                <HelpCircle size={16} />
                <span>Browse FAQ</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Trust & Modern Architecture Pillars */}
      <section className="w-full bg-slate-100/70 dark:bg-slate-900/40 py-14 border-t border-slate-200 dark:border-slate-800">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="civic-card p-5 space-y-2">
              <Zap size={22} className="text-saffron-500" />
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">AI OCR Auto-Extraction</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Parses proof documents in seconds to cross-verify names and DOB against stated credentials.
              </p>
            </div>

            <div className="civic-card p-5 space-y-2">
              <ShieldCheck size={22} className="text-ashoka-900 dark:text-blue-400" />
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">Cryptographic Blockchain</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Issued driving licenses are sealed with block hashes, preventing unauthorized tamper.
              </p>
            </div>

            <div className="civic-card p-5 space-y-2">
              <Clock size={22} className="text-emerald-600 dark:text-emerald-400" />
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">Real-Time Stage Tracker</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Live status timeline keeps citizens informed at every phase without in-person inquiries.
              </p>
            </div>

            <div className="civic-card p-5 space-y-2">
              <CheckCircle2 size={22} className="text-teal-600 dark:text-teal-400" />
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">WCAG Accessibility</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                High contrast yellow-on-black mode, variable typography sizing, and speech screen readers.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
