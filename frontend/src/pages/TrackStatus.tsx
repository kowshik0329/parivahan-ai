import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { useAuthStore } from '../store/useAuthStore';
import {
  Search,
  CheckCircle2,
  CreditCard,
  Calendar,
  Award,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Info
} from 'lucide-react';

interface IApplication {
  _id: string;
  applicationNumber: string;
  type: 'LL' | 'DL';
  status: 'submitted' | 'doc_verification' | 'test_scheduled' | 'test_completed' | 'approved' | 'license_issued';
  applicantDetails?: {
    name?: string;
    phone?: string;
    email?: string;
  };
  createdAt: string;
  updatedAt: string;
  documents?: Array<{ type: string; verified: boolean }>;
  rtoOfficeId?: {
    name?: string;
    district?: string;
    state?: string;
  };
  appointmentDate?: string;
}

const TIMELINE_STAGES = [
  {
    key: 'submitted',
    title: 'Application Submitted',
    desc: 'Citizen form registered in Parivahan portal.'
  },
  {
    key: 'doc_verification',
    title: 'Documents Verified',
    desc: 'Automated AI OCR & RTO officer scrutiny.'
  },
  {
    key: 'test_scheduled',
    title: 'RTO Processing',
    desc: 'Appointment slot confirmed at local Kendra.'
  },
  {
    key: 'approved',
    title: 'Approved',
    desc: 'Competency tests cleared and sanctioned.'
  },
  {
    key: 'license_issued',
    title: 'Completed & Issued',
    desc: 'Cryptographic digital license generated.'
  }
];

const TrackStatus: React.FC = () => {
  const { user } = useAuthStore();
  const [searchParams] = useSearchParams();
  const initialAppNo = searchParams.get('appNo') || '';

  const [query, setQuery] = useState(initialAppNo);
  const [userApplications, setUserApplications] = useState<IApplication[]>([]);
  const [selectedApp, setSelectedApp] = useState<IApplication | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [searched, setSearched] = useState(false);

  // Fetch logged in user's applications
  useEffect(() => {
    if (user) {
      const loadUserApps = async () => {
        try {
          const res = await api.get('/applications');
          setUserApplications(res.data);
          if (res.data.length > 0) {
            // If query param matches an app, select it, else pick the first
            if (initialAppNo) {
              const matched = res.data.find(
                (a: IApplication) =>
                  a.applicationNumber.toLowerCase() === initialAppNo.toLowerCase() ||
                  a._id === initialAppNo
              );
              setSelectedApp(matched || res.data[0]);
            } else {
              setSelectedApp(res.data[0]);
            }
          }
        } catch (err) {
          console.error('Failed to load user applications', err);
        }
      };
      loadUserApps();
    }
  }, [user, initialAppNo]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setErrorMsg('');
    setSearched(true);

    if (user) {
      // Find in user's applications
      const found = userApplications.find(
        (a) =>
          a.applicationNumber.toLowerCase() === query.trim().toLowerCase() ||
          a._id.toLowerCase() === query.trim().toLowerCase()
      );
      if (found) {
        setSelectedApp(found);
      } else {
        // Try direct fetch by ID if query looks like a Mongo ID
        try {
          const res = await api.get(`/applications/${query.trim()}`);
          setSelectedApp(res.data);
        } catch {
          setSelectedApp(null);
          setErrorMsg('No application found matching this Application Number in your account.');
        }
      }
    } else {
      // User is not logged in: parivahan application endpoint requires authentication
      setSelectedApp(null);
      setErrorMsg(
        'For data privacy and security, application dossiers are protected. Please sign in to view your real-time status.'
      );
    }
    setLoading(false);
  };

  const getStageIndex = (status: string) => {
    switch (status) {
      case 'submitted':
        return 0;
      case 'doc_verification':
        return 1;
      case 'test_scheduled':
        return 2;
      case 'test_completed':
        return 2;
      case 'approved':
        return 3;
      case 'license_issued':
        return 4;
      default:
        return 0;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'submitted':
        return <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800">Submitted</span>;
      case 'doc_verification':
        return <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-blue-100 dark:bg-blue-950/50 text-blue-800 dark:text-blue-300 border border-blue-300 dark:border-blue-800">Document Verification</span>;
      case 'test_scheduled':
        return <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-purple-100 dark:bg-purple-950/50 text-purple-800 dark:text-purple-300 border border-purple-300 dark:border-purple-800">Slot Scheduled</span>;
      case 'test_completed':
        return <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-indigo-100 dark:bg-indigo-950/50 text-indigo-800 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-800">Test Evaluated</span>;
      case 'approved':
        return <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-teal-100 dark:bg-teal-950/50 text-teal-800 dark:text-teal-300 border border-teal-300 dark:border-teal-800">Sanction Approved</span>;
      case 'license_issued':
        return <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">License Issued</span>;
      default:
        return <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-slate-100 text-slate-800 capitalize">{status.replace('_', ' ')}</span>;
    }
  };

  const currentStageIdx = selectedApp ? getStageIndex(selectedApp.status) : -1;

  return (
    <div className="container mx-auto px-4 py-10 max-w-4xl min-h-[calc(100vh-140px)] space-y-8">
      {/* Page Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-ashoka-900/10 dark:bg-blue-400/10 text-ashoka-900 dark:text-blue-400 text-xs font-bold mb-1">
          <ShieldCheck size={14} />
          <span>Official Public Status Tracker</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Track Your Application Progress
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
          Monitor your Learner's License (LL) or Permanent Driving License (DL) real-time stage, officer scrutiny, and appointment details.
        </p>
      </div>

      {/* Search Bar Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-sm">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3.5 top-3.5 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter Application Number (e.g. LL-2026-8294 or DL-2026-1049)"
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-saffron-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 bg-ashoka-900 hover:bg-ashoka-950 text-white rounded-xl text-sm font-bold shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <Search size={16} />
                <span>Track Status</span>
              </>
            )}
          </button>
        </form>

        {/* Quick Selection for Authenticated Citizens */}
        {user && userApplications.length > 0 && (
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Your active applications:
            </span>
            {userApplications.map((app) => (
              <button
                key={app._id}
                type="button"
                onClick={() => {
                  setSelectedApp(app);
                  setQuery(app.applicationNumber);
                  setErrorMsg('');
                }}
                className={`text-xs px-3 py-1 rounded-lg border font-mono transition-colors ${
                  selectedApp?._id === app._id
                    ? 'border-saffron-500 bg-saffron-50 dark:bg-saffron-950/40 text-saffron-700 dark:text-saffron-400 font-bold'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {app.type} • {app.applicationNumber}
              </button>
            ))}
          </div>
        )}

        {/* Informative error or unauthenticated prompt */}
        {errorMsg && (
          <div className="mt-4 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 flex items-start gap-3">
            <AlertTriangle className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" size={18} />
            <div className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
              <p>{errorMsg}</p>
              {!user && (
                <div className="mt-2">
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-1 font-bold text-ashoka-900 dark:text-blue-400 underline hover:opacity-80"
                  >
                    Sign in to your Citizen Account <ArrowRight size={14} />
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Status Details Card */}
      {selectedApp ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-6">
          {/* Header Info */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {selectedApp.type === 'LL' ? "Learner's License Application" : "Driving License (Permanent) Application"}
                </h2>
                {getStatusBadge(selectedApp.status)}
              </div>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-1">
                Application Number: <span className="font-bold text-slate-700 dark:text-slate-300">{selectedApp.applicationNumber}</span>
              </p>
            </div>

            {/* Quick Context Action */}
            <div className="flex items-center gap-2">
              {selectedApp.status === 'submitted' && (
                <Link
                  to={`/upload-docs/${selectedApp._id}`}
                  className="px-4 py-2 bg-saffron-500 hover:bg-saffron-600 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
                >
                  Upload Documents
                </Link>
              )}
              {selectedApp.status === 'doc_verification' && (
                <Link
                  to={`/pay-fee/${selectedApp._id}`}
                  className="px-4 py-2 bg-ashoka-900 hover:bg-ashoka-950 text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
                >
                  <CreditCard size={14} />
                  <span>Pay Application Fee</span>
                </Link>
              )}
              {selectedApp.status === 'approved' && selectedApp.type === 'LL' && (
                <Link
                  to={`/book-slot/${selectedApp._id}/LL_test`}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
                >
                  <Calendar size={14} />
                  <span>Book Mock Test Slot</span>
                </Link>
              )}
              {selectedApp.status === 'approved' && selectedApp.type === 'DL' && (
                <Link
                  to={`/book-slot/${selectedApp._id}/DL_test`}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
                >
                  <Calendar size={14} />
                  <span>Book Driving Test Slot</span>
                </Link>
              )}
              {selectedApp.status === 'test_scheduled' && selectedApp.type === 'LL' && (
                <Link
                  to={`/mock-test/${selectedApp._id}`}
                  className="px-4 py-2 bg-saffron-500 hover:bg-saffron-600 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
                >
                  Take Online Mock Test
                </Link>
              )}
              {selectedApp.status === 'license_issued' && (
                <Link
                  to="/dashboard"
                  className="px-4 py-2 bg-tricolor-green hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
                >
                  <Award size={14} />
                  <span>View in DigiLocker</span>
                </Link>
              )}
            </div>
          </div>

          {/* Visual Timeline Section */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Application Progress Timeline
            </h3>

            {/* Desktop / Tablet Timeline View */}
            <div className="hidden md:block py-4">
              <div className="relative flex items-start justify-between">
                {/* Connecting background rail */}
                <div className="absolute top-4 left-6 right-6 h-1 bg-slate-200 dark:bg-slate-800 -translate-y-1/2 z-0" />
                {/* Active progress rail */}
                <div
                  className="absolute top-4 left-6 h-1 bg-tricolor-green -translate-y-1/2 z-0 transition-all duration-500"
                  style={{
                    width: `${Math.max(0, (currentStageIdx / (TIMELINE_STAGES.length - 1)) * 100)}%`
                  }}
                />

                {TIMELINE_STAGES.map((stage, idx) => {
                  const isDone = idx <= currentStageIdx;
                  const isCurrent = idx === currentStageIdx;

                  return (
                    <div key={stage.key} className="flex flex-col items-center text-center max-w-[140px] z-10">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all shadow-sm ${
                          isDone
                            ? 'bg-tricolor-green text-white ring-4 ring-emerald-50 dark:ring-emerald-950/50'
                            : 'bg-white dark:bg-slate-800 text-slate-400 border-2 border-slate-200 dark:border-slate-700'
                        } ${isCurrent ? 'active-step-ring border-saffron-500 ring-4 ring-saffron-100 dark:ring-saffron-950' : ''}`}
                      >
                        {isDone ? <CheckCircle2 size={16} /> : idx + 1}
                      </div>
                      <span className={`text-xs font-bold mt-2.5 ${isCurrent ? 'text-saffron-600 dark:text-saffron-400' : isDone ? 'text-slate-800 dark:text-slate-200' : 'text-slate-400 dark:text-slate-600'}`}>
                        {stage.title}
                      </span>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 leading-snug">
                        {stage.desc}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Mobile Vertical Timeline View */}
            <div className="md:hidden space-y-4 pt-2">
              {TIMELINE_STAGES.map((stage, idx) => {
                const isDone = idx <= currentStageIdx;
                const isCurrent = idx === currentStageIdx;

                return (
                  <div key={stage.key} className="flex items-start gap-3 relative">
                    {idx < TIMELINE_STAGES.length - 1 && (
                      <div
                        className={`absolute left-3.5 top-7 bottom-0 w-0.5 ${
                          idx < currentStageIdx ? 'bg-tricolor-green' : 'bg-slate-200 dark:bg-slate-800'
                        }`}
                      />
                    )}
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 z-10 ${
                        isDone
                          ? 'bg-tricolor-green text-white'
                          : 'bg-white dark:bg-slate-800 text-slate-400 border-2 border-slate-200 dark:border-slate-700'
                      } ${isCurrent ? 'active-step-ring' : ''}`}
                    >
                      {isDone ? <CheckCircle2 size={14} /> : idx + 1}
                    </div>
                    <div>
                      <p className={`text-xs font-bold ${isCurrent ? 'text-saffron-600 dark:text-saffron-400' : isDone ? 'text-slate-800 dark:text-slate-200' : 'text-slate-400'}`}>
                        {stage.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">{stage.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Application Metadata Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 space-y-1">
              <span className="text-slate-400 font-semibold uppercase text-[10px]">Submission Date</span>
              <p className="font-bold text-slate-700 dark:text-slate-200">
                {new Date(selectedApp.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric'
                })}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 space-y-1">
              <span className="text-slate-400 font-semibold uppercase text-[10px]">Assigned RTO</span>
              <p className="font-bold text-slate-700 dark:text-slate-200">
                {selectedApp.rtoOfficeId?.name || 'Regional Transport Office'}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 space-y-1">
              <span className="text-slate-400 font-semibold uppercase text-[10px]">Last Status Update</span>
              <p className="font-bold text-slate-700 dark:text-slate-200">
                {new Date(selectedApp.updatedAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
            </div>
          </div>
        </div>
      ) : !searched && !user ? (
        /* Empty Guidance Card */
        <div className="civic-card p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-ashoka-900/10 text-ashoka-900 dark:text-blue-400 flex items-center justify-center mx-auto">
            <Info size={24} />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
              Need to check your license status?
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Log in to your citizen portal to inspect your applications, verify uploaded documents, schedule test slots, or download approved credentials.
            </p>
          </div>
          <div className="pt-2 flex justify-center gap-3">
            <Link
              to="/login"
              className="px-5 py-2.5 bg-ashoka-900 hover:bg-ashoka-950 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
            >
              Sign In to Citizen Portal
            </Link>
            <Link
              to="/verify-license"
              className="px-5 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition-all hover:bg-slate-50"
            >
              Verify Issued License
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default TrackStatus;
