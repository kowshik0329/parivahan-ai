import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuthStore } from '../store/useAuthStore';
import {
  FileText,
  Wallet,
  Calendar,
  ShieldCheck,
  Download,
  CreditCard,
  Award,
  ArrowRight,
  UserCheck,
  Clock,
  Compass,
  AlertCircle,
  FileCheck,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import socketIOClient from 'socket.io-client';

const statusSteps = [
  { key: 'submitted', label: 'Submitted' },
  { key: 'doc_verification', label: 'Doc Verified' },
  { key: 'test_scheduled', label: 'Slot Booked' },
  { key: 'test_completed', label: 'Test Done' },
  { key: 'approved', label: 'Approved' },
  { key: 'license_issued', label: 'License Issued' }
];

const CitizenDashboard: React.FC = () => {
  const { user } = useAuthStore();
  const [applications, setApplications] = useState<any[]>([]);
  const [licenses, setLicenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [liveNotification, setLiveNotification] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      const [appRes, licRes] = await Promise.all([
        api.get('/applications'),
        api.get('/licenses/my')
      ]);
      setApplications(appRes.data);
      setLicenses(licRes.data);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    // Socket.IO real-time updates setup
    if (user) {
      const socket = socketIOClient('http://localhost:5000');
      socket.emit('register_user', user.id);

      socket.on('notification', (data: any) => {
        console.log('[SOCKET UPDATE]:', data);
        setLiveNotification(data.message);
        fetchDashboardData();
        setTimeout(() => setLiveNotification(null), 8000);
      });

      return () => {
        socket.disconnect();
      };
    }
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-3 bg-slate-50 dark:bg-[#0b0f19]">
        <div className="w-10 h-10 border-4 border-saffron-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Loading Citizen Dashboard...</span>
      </div>
    );
  }

  // Filter verified documents for DigiLocker wallet
  const walletDocs: any[] = [];
  applications.forEach((app) => {
    if (app.documents && Array.isArray(app.documents)) {
      app.documents.forEach((doc: any) => {
        if (doc.verified) {
          walletDocs.push({
            type: doc.type,
            url: doc.url,
            appType: app.type,
            verifiedAt: app.updatedAt
          });
        }
      });
    }
  });

  const getStatusIndex = (status: string) => {
    return statusSteps.findIndex((step) => step.key === status);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'submitted':
        return <span className="px-2.5 py-0.5 text-[11px] font-bold rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800">Submitted</span>;
      case 'doc_verification':
        return <span className="px-2.5 py-0.5 text-[11px] font-bold rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-300 dark:border-blue-800">Document Verification</span>;
      case 'test_scheduled':
        return <span className="px-2.5 py-0.5 text-[11px] font-bold rounded-full bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 border border-purple-300 dark:border-purple-800">Slot Scheduled</span>;
      case 'test_completed':
        return <span className="px-2.5 py-0.5 text-[11px] font-bold rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-800">Test Evaluated</span>;
      case 'approved':
        return <span className="px-2.5 py-0.5 text-[11px] font-bold rounded-full bg-teal-100 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border border-teal-300 dark:border-teal-800">Sanction Approved</span>;
      case 'license_issued':
        return <span className="px-2.5 py-0.5 text-[11px] font-bold rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">License Issued</span>;
      default:
        return <span className="px-2.5 py-0.5 text-[11px] font-bold rounded-full bg-slate-100 text-slate-800 capitalize">{status.replace('_', ' ')}</span>;
    }
  };

  const pendingActionsCount = applications.filter((a) =>
    ['submitted', 'doc_verification', 'test_scheduled', 'approved'].includes(a.status)
  ).length;

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl min-h-screen space-y-8 animate-in fade-in duration-300">
      {/* Real-time Socket alert banner */}
      {liveNotification && (
        <div className="bg-emerald-600 text-white font-semibold text-xs py-3 px-4 rounded-xl flex items-center gap-2.5 shadow-md animate-in slide-in-from-top-2">
          <UserCheck size={18} className="shrink-0" />
          <span>[REAL-TIME UPDATE]: {liveNotification}</span>
        </div>
      )}

      {/* Citizen Welcome Card */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-ashoka-900 via-ashoka-950 to-slate-900 p-6 sm:p-8 text-white shadow-lg border border-slate-800">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-saffron-400 text-xs font-bold">
              <span>Citizen Service Portal</span>
              <span>•</span>
              <span className="font-mono text-white/90">Aadhaar: {user?.aadhaarMock || 'Verified'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-sans">
              Namaste, {user?.name}!
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
              Track active applications, manage your DigiLocker driving documents, book slots at your nearest RTO Kendra, or launch a new license request.
            </p>
          </div>

          {/* Quick Primary Actions */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/ll-apply"
              className="px-5 py-2.5 bg-saffron-500 hover:bg-saffron-600 text-white rounded-xl text-xs font-bold shadow-md shadow-saffron-500/20 transition-all flex items-center gap-1.5"
            >
              <FileText size={15} />
              <span>Apply for LL</span>
            </Link>
            <Link
              to="/dl-apply"
              className="px-5 py-2.5 bg-white hover:bg-slate-100 text-ashoka-900 rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-1.5"
            >
              <Award size={15} />
              <span>Apply for DL</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Metrics Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="civic-card p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-ashoka-900/10 text-ashoka-900 dark:text-blue-400 flex items-center justify-center shrink-0">
            <FileText size={20} />
          </div>
          <div>
            <span className="text-slate-400 text-[11px] font-semibold uppercase">Applications</span>
            <p className="text-lg font-extrabold text-slate-900 dark:text-white">{applications.length}</p>
          </div>
        </div>

        <div className="civic-card p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-saffron-500/10 text-saffron-600 dark:text-saffron-400 flex items-center justify-center shrink-0">
            <Award size={20} />
          </div>
          <div>
            <span className="text-slate-400 text-[11px] font-semibold uppercase">Issued Licenses</span>
            <p className="text-lg font-extrabold text-slate-900 dark:text-white">{licenses.length}</p>
          </div>
        </div>

        <div className="civic-card p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <ShieldCheck size={20} />
          </div>
          <div>
            <span className="text-slate-400 text-[11px] font-semibold uppercase">Verified Docs</span>
            <p className="text-lg font-extrabold text-slate-900 dark:text-white">{walletDocs.length}</p>
          </div>
        </div>

        <div className="civic-card p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Clock size={20} />
          </div>
          <div>
            <span className="text-slate-400 text-[11px] font-semibold uppercase">Pending Actions</span>
            <p className="text-lg font-extrabold text-slate-900 dark:text-white">{pendingActionsCount}</p>
          </div>
        </div>
      </div>

      {/* Quick Services Navigation Launcher */}
      <div className="civic-card p-5">
        <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3.5">
          Frequently Used Services
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          <Link
            to="/ll-apply"
            className="p-3 rounded-xl border border-slate-200/70 dark:border-slate-800 hover:border-saffron-500/50 dark:hover:border-saffron-500/50 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-all text-center space-y-2 group"
          >
            <div className="w-8 h-8 rounded-lg bg-saffron-500/10 text-saffron-600 dark:text-saffron-400 flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
              <FileText size={16} />
            </div>
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200 block leading-tight">
              Apply LL
            </span>
          </Link>

          <Link
            to="/dl-apply"
            className="p-3 rounded-xl border border-slate-200/70 dark:border-slate-800 hover:border-ashoka-900/50 dark:hover:border-blue-400/50 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-all text-center space-y-2 group"
          >
            <div className="w-8 h-8 rounded-lg bg-ashoka-900/10 text-ashoka-900 dark:text-blue-400 flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
              <Award size={16} />
            </div>
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200 block leading-tight">
              Apply DL
            </span>
          </Link>

          <Link
            to="/track-status"
            className="p-3 rounded-xl border border-slate-200/70 dark:border-slate-800 hover:border-emerald-500/50 dark:hover:border-emerald-500/50 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-all text-center space-y-2 group"
          >
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
              <Clock size={16} />
            </div>
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200 block leading-tight">
              Track Status
            </span>
          </Link>

          <Link
            to="/verify-license"
            className="p-3 rounded-xl border border-slate-200/70 dark:border-slate-800 hover:border-teal-500/50 dark:hover:border-teal-500/50 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-all text-center space-y-2 group"
          >
            <div className="w-8 h-8 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
              <ShieldCheck size={16} />
            </div>
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200 block leading-tight">
              Verify License
            </span>
          </Link>

          <Link
            to="/rto-locator"
            className="p-3 rounded-xl border border-slate-200/70 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-all text-center space-y-2 group"
          >
            <div className="w-8 h-8 rounded-lg bg-slate-500/10 text-slate-600 dark:text-slate-400 flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
              <Compass size={16} />
            </div>
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200 block leading-tight">
              RTO Kendra
            </span>
          </Link>

          <Link
            to="/grievances"
            className="p-3 rounded-xl border border-slate-200/70 dark:border-slate-800 hover:border-red-500/50 dark:hover:border-red-500/50 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-all text-center space-y-2 group"
          >
            <div className="w-8 h-8 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
              <AlertCircle size={16} />
            </div>
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200 block leading-tight">
              Grievances
            </span>
          </Link>
        </div>
      </div>

      {/* Main Content Layout: Active Applications & DigiLocker Wallet */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Active Licenses & DigiLocker Document Wallet */}
        <div className="space-y-6 lg:col-span-1">
          {/* Active Licenses Card */}
          <div className="civic-card p-5 space-y-4">
            <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
              <Award className="text-saffron-500" size={16} />
              <span>Active Driving Credentials</span>
            </h3>

            {licenses.length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 text-center space-y-2">
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  No issued licenses yet. Clear your online LL knowledge test or practical DL exam to generate credentials.
                </p>
                <Link
                  to="/ll-apply"
                  className="inline-flex items-center gap-1 text-xs font-bold text-saffron-600 dark:text-saffron-400 hover:underline"
                >
                  Start LL Application <ArrowRight size={13} />
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {licenses.map((lic) => (
                  <div
                    key={lic._id}
                    className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 relative overflow-hidden space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {lic.type === 'LL' ? "Learner's License" : 'Permanent Driving License'}
                      </span>
                      <span className="px-2 py-0.5 text-[9px] font-bold text-white bg-tricolor-green rounded uppercase">
                        {lic.status}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-slate-600 dark:text-slate-300 font-bold select-all">
                      {lic.licenseNumber}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Valid till: {new Date(lic.expiryDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </div>
                    {lic.pdfUrl && (
                      <a
                        href={lic.pdfUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-ashoka-900 dark:text-saffron-400 hover:underline pt-1"
                      >
                        <Download size={13} />
                        <span>Download PDF Certificate</span>
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* DigiLocker Wallet */}
          <div className="civic-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                <Wallet className="text-emerald-500" size={16} />
                <span>DigiLocker Document Vault</span>
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
                {walletDocs.length} Verified
              </span>
            </div>

            {walletDocs.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                No verified documents stored yet. As your age, address, and photo proofs get verified by RTO officers, they will be archived here for instant one-click reuse.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                {walletDocs.map((doc, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-center flex flex-col justify-between"
                  >
                    <div>
                      <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 capitalize block truncate">
                        {doc.type.replace('_', ' ')}
                      </span>
                      <span className="text-[9px] text-emerald-600 dark:text-emerald-400 font-bold mt-0.5 block">
                        ✓ RTO Verified
                      </span>
                    </div>
                    <a
                      href={doc.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 text-[10px] font-bold text-ashoka-900 dark:text-saffron-400 hover:underline inline-flex items-center justify-center gap-1"
                    >
                      <span>View Proof</span>
                      <ExternalLink size={10} />
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Detailed Application Status & Actions */}
        <div className="lg:col-span-2 space-y-6">
          <div className="civic-card p-6 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="text-ashoka-900 dark:text-blue-400" size={18} />
                <span>My License Applications</span>
              </h3>
              <Link
                to="/track-status"
                className="text-xs font-bold text-ashoka-900 dark:text-saffron-400 hover:underline flex items-center gap-1"
              >
                <span>Track By App Number</span>
                <ChevronRight size={14} />
              </Link>
            </div>

            {applications.length === 0 ? (
              <div className="text-center py-10 space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-saffron-500/10 text-saffron-600 dark:text-saffron-400 flex items-center justify-center mx-auto">
                  <FileText size={22} />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">No active applications found</h4>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    You haven't submitted any licensing requests yet. You can apply for a Learner’s License in under 10 minutes.
                  </p>
                </div>
                <Link
                  to="/ll-apply"
                  className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 bg-saffron-500 hover:bg-saffron-600 text-white rounded-xl text-xs font-bold shadow-sm"
                >
                  <span>Apply for Learner License</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            ) : (
              <div className="space-y-6">
                {applications.map((app) => {
                  const statusIdx = getStatusIndex(app.status);

                  return (
                    <div
                      key={app._id}
                      className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 space-y-5"
                    >
                      {/* Application Info Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/60 dark:border-slate-800/80 pb-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-slate-900 dark:text-white">
                              {app.type === 'LL' ? "Learner's License (LL)" : 'Permanent Driving License (DL)'}
                            </span>
                            {getStatusBadge(app.status)}
                          </div>
                          <div className="text-xs font-mono text-slate-500 dark:text-slate-400 select-all mt-1">
                            App No: <span className="font-bold text-slate-700 dark:text-slate-300">{app.applicationNumber}</span>
                          </div>
                        </div>

                        {/* Context Action Buttons */}
                        <div className="flex flex-wrap items-center gap-2">
                          {app.status === 'submitted' && (
                            <Link
                              to={`/upload-docs/${app._id}`}
                              className="px-3.5 py-1.5 bg-saffron-500 hover:bg-saffron-600 text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-1"
                            >
                              <FileCheck size={14} />
                              <span>Upload Documents</span>
                            </Link>
                          )}

                          {app.status === 'doc_verification' && (
                            <Link
                              to={`/pay-fee/${app._id}`}
                              className="px-3.5 py-1.5 bg-ashoka-900 hover:bg-ashoka-950 text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-1"
                            >
                              <CreditCard size={14} />
                              <span>Pay Fee</span>
                            </Link>
                          )}

                          {app.status === 'approved' && app.type === 'LL' && (
                            <Link
                              to={`/book-slot/${app._id}/LL_test`}
                              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-1"
                            >
                              <Calendar size={14} />
                              <span>Book Mock Slot</span>
                            </Link>
                          )}

                          {app.status === 'approved' && app.type === 'DL' && (
                            <Link
                              to={`/book-slot/${app._id}/DL_test`}
                              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-1"
                            >
                              <Calendar size={14} />
                              <span>Book Driving Slot</span>
                            </Link>
                          )}

                          {app.status === 'test_scheduled' && app.type === 'LL' && (
                            <Link
                              to={`/mock-test/${app._id}`}
                              className="px-3.5 py-1.5 bg-saffron-500 hover:bg-saffron-600 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
                            >
                              Take Online Test
                            </Link>
                          )}

                          <Link
                            to={`/track-status?appNo=${app.applicationNumber}`}
                            className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 rounded-xl text-xs font-bold transition-colors"
                          >
                            Details
                          </Link>
                        </div>
                      </div>

                      {/* Visual Timeline Tracker */}
                      <div className="space-y-3">
                        <div className="flex justify-between items-center text-xs font-bold text-slate-400 dark:text-slate-500">
                          <span>Application Timeline</span>
                          <span className="text-ashoka-900 dark:text-saffron-400 capitalize">
                            Phase: {app.status.replace('_', ' ')}
                          </span>
                        </div>

                        {/* Progress Bar with Steps */}
                        <div className="relative flex items-center justify-between w-full pt-1 pb-2">
                          <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-200 dark:bg-slate-800 -translate-y-1/2 z-0" />
                          <div
                            className="absolute top-1/2 left-0 h-1 bg-tricolor-green -translate-y-1/2 z-0 transition-all duration-500"
                            style={{
                              width: `${
                                statusIdx >= 0 ? (statusIdx / (statusSteps.length - 1)) * 100 : 0
                              }%`
                            }}
                          />
                          {statusSteps.map((step, idx) => {
                            const isDone = idx <= statusIdx;
                            const isActive = idx === statusIdx;
                            return (
                              <div key={step.key} className="flex flex-col items-center z-10 relative">
                                <div
                                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-all shadow-sm ${
                                    isDone
                                      ? 'bg-tricolor-green text-white'
                                      : 'bg-white dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-700 text-slate-400'
                                  } ${isActive ? 'active-step-ring border-saffron-500' : ''}`}
                                >
                                  {isDone ? '✓' : idx + 1}
                                </div>
                                <span
                                  className={`text-[9px] mt-1 font-semibold text-center w-14 hidden sm:block truncate ${
                                    isActive
                                      ? 'text-saffron-600 dark:text-saffron-400 font-bold'
                                      : isDone
                                      ? 'text-slate-700 dark:text-slate-300'
                                      : 'text-slate-400 dark:text-slate-600'
                                  }`}
                                >
                                  {step.label}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Status History / Remarks */}
                      {app.statusHistory && app.statusHistory.length > 0 && (
                        <div className="text-xs text-slate-600 dark:text-slate-300 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-1">
                          <div className="flex items-center justify-between text-[10px] text-slate-400">
                            <span className="font-semibold uppercase">Latest Officer / System Remark</span>
                            <span>{new Date(app.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                          <p className="font-medium text-xs">
                            {app.statusHistory[app.statusHistory.length - 1].remarks}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CitizenDashboard;
