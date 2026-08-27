import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuthStore } from '../store/useAuthStore';
import { motion } from 'framer-motion';
import { FileText, Wallet, Calendar, ShieldCheck, Download, CreditCard, Award, ArrowRight, UserCheck } from 'lucide-react';
import socketIOClient from 'socket.io-client';

const statusSteps = [
  { key: 'submitted', label: 'Submitted' },
  { key: 'doc_verification', label: 'Doc Verification' },
  { key: 'test_scheduled', label: 'Test Scheduled' },
  { key: 'test_completed', label: 'Test Completed' },
  { key: 'approved', label: 'Approved' },
  { key: 'license_issued', label: 'License Issued' }
];

const CitizenDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, theme } = useAuthStore();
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
        // Refresh dashboard data immediately on live status push
        fetchDashboardData();
        
        // Clear message banner after 8s
        setTimeout(() => setLiveNotification(null), 8000);
      });

      return () => {
        socket.disconnect();
      };
    }
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0b0f19]">
        <div className="w-8 h-8 border-4 border-saffron-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // Filter verified documents for DigiLocker wallet
  const walletDocs: any[] = [];
  applications.forEach(app => {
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
  });

  const getStatusIndex = (status: string) => {
    return statusSteps.findIndex(step => step.key === status);
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl min-h-screen space-y-8 animate-in fade-in duration-300">
      {/* Real-time alert bar */}
      {liveNotification && (
        <div className="bg-emerald-500 text-white font-semibold text-xs py-3 px-4 rounded-xl flex items-center gap-2 shadow-lg animate-bounce">
          <UserCheck size={18} />
          <span>[LIVE STATUS UPDATE]: {liveNotification}</span>
        </div>
      )}

      {/* Welcome Banner */}
      <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-ashoka-900 to-ashoka-950 p-6 md:p-8 text-white shadow-xl">
        <div className="absolute top-0 right-0 w-44 h-44 bg-white/5 rounded-full blur-2xl" />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight font-sans">
              Welcome, {user?.name}!
            </h1>
            <p className="text-xs text-slate-300 mt-1 max-w-xl font-medium">
              Manage your driving credentials, submit license applications, take exams, and verify records. Linked Aadhaar: {user?.aadhaarMock || 'Not Linked'}.
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              to="/ll-apply"
              className="px-4 py-2.5 bg-saffron-500 hover:bg-saffron-600 rounded-lg text-xs font-bold transition-all shadow-md shadow-saffron-500/20"
            >
              Apply for LL
            </Link>
            <Link
              to="/dl-apply"
              className="px-4 py-2.5 bg-white text-ashoka-900 hover:bg-slate-100 rounded-lg text-xs font-bold transition-all shadow-md"
            >
              Apply for DL
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Active Licenses & DigiLocker Wallet */}
        <div className="space-y-8 lg:col-span-1">
          {/* Active Licenses */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
              <Award className="text-saffron-500" size={18} />
              Active Licenses
            </h3>
            {licenses.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No active license records found. Complete your LL online test or DL driving exam to generate credentials.
              </p>
            ) : (
              <div className="space-y-3">
                {licenses.map(lic => (
                  <div
                    key={lic._id}
                    className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 relative overflow-hidden flex flex-col justify-between"
                  >
                    <div className="absolute top-0 right-0 px-2 py-0.5 text-[8px] font-bold text-white bg-tricolor-green uppercase rounded-bl">
                      {lic.status}
                    </div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {lic.type === 'LL' ? "Learner's License" : 'Driving License'}
                    </div>
                    <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-1 select-all">
                      {lic.licenseNumber}
                    </div>
                    <div className="text-[9px] text-slate-400 mt-2">
                      Valid till: {new Date(lic.expiryDate).toLocaleDateString()}
                    </div>
                    {lic.pdfUrl && (
                      <a
                        href={lic.pdfUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 inline-flex items-center gap-1 text-[10px] font-bold text-ashoka-900 dark:text-saffron-500 hover:underline self-start"
                      >
                        <Download size={12} />
                        Download PDF Certificate
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* DigiLocker Wallet */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
              <Wallet className="text-emerald-500" size={18} />
              DigiLocker Wallet
            </h3>
            {walletDocs.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                No verified documents stored yet. As your proofs get verified by RTO officers, they will show up here for future reuse.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {walletDocs.map((doc, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-center flex flex-col justify-between"
                  >
                    <span className="text-[10px] font-bold text-slate-800 dark:text-slate-200 capitalize">
                      {doc.type.replace('_', ' ')}
                    </span>
                    <span className="text-[8px] text-emerald-500 font-bold block mt-1">✓ Verified</span>
                    <a
                      href={doc.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 text-[9px] text-ashoka-900 dark:text-saffron-500 hover:underline block"
                    >
                      View File
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Application Tracking Timeline & Pending Actions */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-6">
            <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="text-ashoka-900 dark:text-blue-400" size={18} />
              My License Applications
            </h3>

            {applications.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-xs text-slate-500">You haven't submitted any applications yet.</p>
                <Link
                  to="/ll-apply"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-saffron-500 hover:underline"
                >
                  Apply for a Learner License now <ArrowRight size={14} />
                </Link>
              </div>
            ) : (
              <div className="space-y-8">
                {applications.map(app => {
                  const statusIdx = getStatusIndex(app.status);
                  
                  return (
                    <div
                      key={app._id}
                      className="p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-800/20 space-y-4"
                    >
                      {/* Application Info Header */}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800/80 pb-3">
                        <div>
                          <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                            {app.type === 'LL' ? "Learner's License" : 'Permanent Driving License'}
                          </div>
                          <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 select-all mt-0.5">
                            App No: {app.applicationNumber}
                          </div>
                        </div>
                        
                        {/* Dynamic Context Actions */}
                        <div className="flex gap-2">
                          {app.status === 'submitted' && (
                            <Link
                              to={`/upload-docs/${app._id}`}
                              className="px-3 py-1.5 bg-saffron-500 hover:bg-saffron-600 text-white rounded-lg text-[10px] font-bold shadow-sm"
                            >
                              Upload Documents
                            </Link>
                          )}

                          {app.status === 'doc_verification' && (
                            <Link
                              to={`/pay-fee/${app._id}`}
                              className="px-3 py-1.5 bg-ashoka-900 hover:bg-ashoka-950 text-white rounded-lg text-[10px] font-bold shadow-sm flex items-center gap-1"
                            >
                              <CreditCard size={12} />
                              Pay Fee (Mock)
                            </Link>
                          )}

                          {app.status === 'approved' && app.type === 'LL' && (
                            <Link
                              to={`/book-slot/${app._id}/LL_test`}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold shadow-sm flex items-center gap-1"
                            >
                              <Calendar size={12} />
                              Book Mock Exam Slot
                            </Link>
                          )}

                          {app.status === 'approved' && app.type === 'DL' && (
                            <Link
                              to={`/book-slot/${app._id}/DL_test`}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold shadow-sm flex items-center gap-1"
                            >
                              <Calendar size={12} />
                              Book Practical Test Slot
                            </Link>
                          )}

                          {app.status === 'test_scheduled' && app.type === 'LL' && (
                            <Link
                              to={`/mock-test/${app._id}`}
                              className="px-3 py-1.5 bg-saffron-500 hover:bg-saffron-600 text-white rounded-lg text-[10px] font-bold shadow-sm"
                            >
                              Take Online Test
                            </Link>
                          )}
                        </div>
                      </div>

                      {/* Visual Timeline Tracker */}
                      <div>
                        <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 mb-2">
                          <span>Application Status Progress</span>
                          <span className="text-ashoka-900 dark:text-saffron-500 capitalize">
                            {app.status.replace('_', ' ')}
                          </span>
                        </div>
                        <div className="flex items-center justify-between w-full relative">
                          <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-200 dark:bg-slate-800 -translate-y-1/2 z-0" />
                          <div
                            className="absolute top-1/2 left-0 h-1 bg-tricolor-green -translate-y-1/2 z-0 transition-all duration-500"
                            style={{
                              width: `${
                                statusIdx >= 0
                                  ? (statusIdx / (statusSteps.length - 1)) * 100
                                  : 0
                              }%`
                            }}
                          />
                          {statusSteps.map((step, idx) => {
                            const isDone = idx <= statusIdx;
                            const isActive = idx === statusIdx;
                            return (
                              <div key={step.key} className="flex flex-col items-center z-10 relative">
                                <div
                                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold transition-colors ${
                                    isDone
                                      ? 'bg-tricolor-green text-white'
                                      : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                                  } ${isActive ? 'active-step-ring border border-saffron-500' : ''}`}
                                >
                                  {isDone ? '✓' : idx + 1}
                                </div>
                                <span
                                  className={`text-[8px] mt-1.5 font-semibold text-center w-14 hidden sm:block ${
                                    isActive
                                      ? 'text-ashoka-900 dark:text-saffron-500'
                                      : 'text-slate-500 dark:text-slate-400'
                                  }`}
                                >
                                  {step.label}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Last history remark */}
                      {app.statusHistory.length > 0 && (
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-normal p-3 rounded-lg border border-slate-100 dark:border-slate-800/80 bg-slate-100/50 dark:bg-slate-800/40">
                          <strong>Latest Update:</strong> {app.statusHistory[app.statusHistory.length - 1].remarks}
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
