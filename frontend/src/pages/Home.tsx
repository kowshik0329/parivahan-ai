import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { useAuthStore } from '../store/useAuthStore';
import { FileText, MapPin, Search, ShieldAlert, Award, Layers, Users, Zap } from 'lucide-react';

const Home: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuthStore();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <div className="w-full flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative w-full py-20 md:py-28 bg-gradient-to-tr from-saffron-50 via-white to-emerald-50/50 dark:from-slate-950 dark:via-[#0c1220] dark:to-slate-950 overflow-hidden border-b border-slate-100 dark:border-slate-800">
        {/* Animated background highlights */}
        <div className="absolute top-1/4 left-10 w-72 h-72 rounded-full bg-saffron-500/10 dark:bg-saffron-500/5 blur-3xl" />
        <div className="absolute bottom-1/4 right-10 w-96 h-96 rounded-full bg-emerald-500/10 dark:bg-emerald-500/5 blur-3xl" />

        <div className="container mx-auto px-4 relative flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-saffron-500/10 text-saffron-600 dark:text-saffron-400 text-xs font-bold mb-6"
          >
            <ShieldAlert size={14} />
            <span>Hackathon 2026 Educational Demonstration</span>
          </motion.div>

          <motion.h1
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            data-speak="e Seva Parivahan, Hassle Free Driver Licensing Services"
            className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white max-w-4xl leading-tight font-sans"
          >
            {t('home.heroTitle')}
          </motion.h1>

          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.25 }}
            className="text-slate-600 dark:text-slate-300 text-base md:text-lg max-w-2xl mt-6 leading-relaxed"
          >
            {t('home.heroSub')}
          </motion.p>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="flex flex-wrap items-center justify-center gap-4 mt-8"
          >
            {user ? (
              <Link
                to="/dashboard"
                className="px-6 py-3.5 bg-ashoka-900 hover:bg-ashoka-950 text-white rounded-xl text-sm font-bold shadow-lg hover:shadow-ashoka-900/25 transition-all"
              >
                {t('home.viewDashboard')}
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="px-6 py-3.5 bg-saffron-500 hover:bg-saffron-600 text-white rounded-xl text-sm font-bold shadow-lg hover:shadow-saffron-500/25 transition-all"
                >
                  Apply Online (Citizen)
                </Link>
                <Link
                  to="/login"
                  className="px-6 py-3.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-xl text-sm font-bold transition-all"
                >
                  {t('nav.login')}
                </Link>
              </>
            )}
            <Link
              to="/verify-license"
              className="px-6 py-3.5 bg-white dark:bg-slate-900 text-ashoka-900 dark:text-saffron-500 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-sm font-bold transition-all"
            >
              Verify License Authenticity
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Metrics Banner */}
      <section className="w-full py-8 bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800">
        <div className="container mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="flex flex-col">
            <span className="text-3xl font-extrabold text-ashoka-900 dark:text-saffron-500">20+</span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase mt-1">Seeded RTO Centers</span>
          </div>
          <div className="flex flex-col">
            <span className="text-3xl font-extrabold text-ashoka-900 dark:text-saffron-500">99.8%</span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase mt-1">Uptime SLA</span>
          </div>
          <div className="flex flex-col">
            <span className="text-3xl font-extrabold text-ashoka-900 dark:text-saffron-500">Instant</span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase mt-1">OCR Scanning</span>
          </div>
          <div className="flex flex-col">
            <span className="text-3xl font-extrabold text-ashoka-900 dark:text-saffron-500">Secure</span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase mt-1">Blockchain Hash Checks</span>
          </div>
        </div>
      </section>

      {/* Quick Services Grid */}
      <section className="container mx-auto px-4 py-16 flex-1">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white font-sans">{t('home.exploreServices')}</h2>
          <p className="text-sm text-slate-500 mt-2">Access core digital transport modules modernized with AI chatbot and blockchain technologies.</p>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8"
        >
          {/* Card 1: Learner License */}
          <motion.div
            variants={itemVariants}
            className="group relative rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm hover:shadow-xl hover:border-saffron-500/50 dark:hover:border-saffron-500/30 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-saffron-500/10 text-saffron-600 dark:text-saffron-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <FileText size={20} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Learner's License (LL)</h3>
              <p className="text-sm text-slate-500 leading-relaxed mb-4">
                Submit age and address documents, scan via AI OCR, pay fees, and take your MCQ mock test online to issue your LL instantly.
              </p>
            </div>
            <Link
              to="/dashboard"
              className="inline-flex items-center text-xs font-bold text-ashoka-900 dark:text-saffron-500 group-hover:underline"
            >
              Get Started &rarr;
            </Link>
          </motion.div>

          {/* Card 2: Driving License */}
          <motion.div
            variants={itemVariants}
            className="group relative rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm hover:shadow-xl hover:border-ashoka-900/50 dark:hover:border-saffron-500/30 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-ashoka-900/10 text-ashoka-900 dark:text-blue-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Award size={20} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Driving License (DL)</h3>
              <p className="text-sm text-slate-500 leading-relaxed mb-4">
                Eligible after holding a valid LL. Apply, book a driving test slot at your local RTO center, clear practical grading, and issue DL.
              </p>
            </div>
            <Link
              to="/dashboard"
              className="inline-flex items-center text-xs font-bold text-ashoka-900 dark:text-saffron-500 group-hover:underline"
            >
              Apply Now &rarr;
            </Link>
          </motion.div>

          {/* Card 3: RTO Locator */}
          <motion.div
            variants={itemVariants}
            className="group relative rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm hover:shadow-xl hover:border-emerald-500/50 dark:hover:border-saffron-500/30 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <MapPin size={20} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">RTO Center Locator</h3>
              <p className="text-sm text-slate-500 leading-relaxed mb-4">
                Explore our directory maps to find offices, coordinate locations, contact numbers, and check real-time capacity slot reservations.
              </p>
            </div>
            <Link
              to="/rto-locator"
              className="inline-flex items-center text-xs font-bold text-ashoka-900 dark:text-saffron-500 group-hover:underline"
            >
              Explore Map &rarr;
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* Feature differentiators Showcase */}
      <section className="w-full bg-slate-50 dark:bg-slate-900/50 py-16 border-t border-slate-100 dark:border-slate-800">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white font-sans">Hackathon Differentiators</h2>
            <p className="text-sm text-slate-500 mt-2">What sets this rebuilt system apart from traditional government interfaces.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="flex flex-col gap-2 p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
              <Zap size={24} className="text-saffron-500 mb-2" />
              <h4 className="font-bold text-slate-900 dark:text-white text-base">AI OCR Document Extraction</h4>
              <p className="text-xs text-slate-500 leading-relaxed">Instantly parses Name & DOB from uploads to cross-verify client profiles and highlight mismatch alerts.</p>
            </div>
            <div className="flex flex-col gap-2 p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
              <Layers size={24} className="text-ashoka-900 dark:text-blue-400 mb-2" />
              <h4 className="font-bold text-slate-900 dark:text-white text-base">Tamper-Proof Blockchain</h4>
              <p className="text-xs text-slate-500 leading-relaxed">Driving licenses are sealed onto a cryptographic local blockchain, guaranteeing records are unaltered.</p>
            </div>
            <div className="flex flex-col gap-2 p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
              <Users size={24} className="text-emerald-500 mb-2" />
              <h4 className="font-bold text-slate-900 dark:text-white text-base">Voice guided accessibility</h4>
              <p className="text-xs text-slate-500 leading-relaxed">Built-in TTS (Text to Speech) screen-reader aids visually impaired citizens in form filing.</p>
            </div>
            <div className="flex flex-col gap-2 p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
              <Search size={24} className="text-tricolor-navy mb-2" />
              <h4 className="font-bold text-slate-900 dark:text-white text-base">Public QR Verify Portal</h4>
              <p className="text-xs text-slate-500 leading-relaxed">Allows traffic officers or employers to scan the license QR code and check masked authenticity records.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
