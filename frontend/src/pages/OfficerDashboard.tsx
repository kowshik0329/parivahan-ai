import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { FileText, ShieldAlert, CheckCircle2, XCircle, Users, BarChart3, HelpCircle, FileCheck, ClipboardList, RefreshCw, Send, Check, X } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';

const OfficerDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'applications' | 'grievances' | 'stats'>('applications');
  const [apps, setApps] = useState<any[]>([]);
  const [grievances, setGrievances] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [statusFilter, setStatusFilter] = useState('doc_verification');
  const [typeFilter, setTypeFilter] = useState('');

  // Selected item modals
  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [selectedGrievance, setSelectedGrievance] = useState<any>(null);

  // Remarks / Fields state
  const [verifyRemarks, setVerifyRemarks] = useState('');
  const [testResult, setTestResult] = useState<'pass' | 'fail'>('pass');
  const [testRemarks, setTestRemarks] = useState('');
  const [grievanceRemarks, setGrievanceRemarks] = useState('');
  const [grievanceStatus, setGrievanceStatus] = useState('resolved');
  
  const [actionLoading, setActionLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchDashboardData = async () => {
    try {
      const [appRes, griRes, statsRes] = await Promise.all([
        api.get('/admin/applications', {
          params: {
            status: statusFilter || undefined,
            type: typeFilter || undefined
          }
        }),
        api.get('/grievances'),
        api.get('/admin/stats')
      ]);

      setApps(appRes.data);
      // Filter open tickets for officer resolution
      setGrievances(griRes.data.filter((g: any) => g.status !== 'resolved'));
      setStats(statsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [statusFilter, typeFilter, activeTab]);

  const handleVerifyDoc = async (docType: string, verified: boolean) => {
    setActionLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await api.post('/admin/verify-document', {
        applicationId: selectedApp._id,
        docType,
        verified,
        remarks: verifyRemarks
      });
      setSuccessMsg(`Document ${docType.replace('_', ' ')} has been ${verified ? 'Approved' : 'Rejected'}.`);
      setVerifyRemarks('');
      
      // Reload details
      const appRes = await api.get(`/applications/${selectedApp._id}`);
      setSelectedApp(appRes.data);
      fetchDashboardData();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to verify document.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRecordTest = async () => {
    if (!selectedApp) return;
    setActionLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await api.post('/admin/record-test-result', {
        applicationId: selectedApp._id,
        result: testResult,
        remarks: testRemarks
      });
      setSuccessMsg(`Practical driving test result (${testResult.toUpperCase()}) recorded. License processed.`);
      setTestRemarks('');
      setSelectedApp(null);
      fetchDashboardData();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to record driving test result.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleResolveGrievance = async () => {
    if (!selectedGrievance) return;
    setActionLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await api.patch(`/grievances/${selectedGrievance._id}`, {
        status: grievanceStatus,
        adminRemarks: grievanceRemarks
      });
      setSuccessMsg(`Ticket ${selectedGrievance.ticketNumber} status updated to ${grievanceStatus}.`);
      setGrievanceRemarks('');
      setSelectedGrievance(null);
      fetchDashboardData();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to update grievance ticket.');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0b0f19]">
        <div className="w-8 h-8 border-4 border-saffron-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl min-h-screen space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white font-sans flex items-center gap-1.5">
            <ClipboardList className="text-saffron-500" />
            RTO Officer Console
          </h2>
          <p className="text-xs text-slate-500">Review documents, enter driving test grades, and resolve grievances.</p>
        </div>
        <button
          onClick={fetchDashboardData}
          className="flex items-center gap-1 text-xs font-bold px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl"
        >
          <RefreshCw size={14} />
          Reload Queue
        </button>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 text-emerald-600 dark:text-emerald-400 text-xs font-semibold rounded-lg flex items-center gap-2">
          <CheckCircle2 size={16} />
          {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 text-xs font-semibold rounded-lg flex items-center gap-2">
          <ShieldAlert size={16} />
          {errorMsg}
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b dark:border-slate-800 text-xs font-bold text-slate-500 gap-1.5">
        <button
          onClick={() => { setActiveTab('applications'); setSelectedApp(null); }}
          className={`px-4 py-2 border-b-2 transition-colors ${
            activeTab === 'applications' ? 'border-saffron-500 text-saffron-500' : 'border-transparent hover:text-slate-700'
          }`}
        >
          Verification Queue ({apps.length})
        </button>
        <button
          onClick={() => { setActiveTab('grievances'); setSelectedGrievance(null); }}
          className={`px-4 py-2 border-b-2 transition-colors ${
            activeTab === 'grievances' ? 'border-saffron-500 text-saffron-500' : 'border-transparent hover:text-slate-700'
          }`}
        >
          Assigned Grievances ({grievances.length})
        </button>
        <button
          onClick={() => setActiveTab('stats')}
          className={`px-4 py-2 border-b-2 transition-colors ${
            activeTab === 'stats' ? 'border-saffron-500 text-saffron-500' : 'border-transparent hover:text-slate-700'
          }`}
        >
          Analytics Panel
        </button>
      </div>

      {/* Tab 1: Applications verification queue */}
      {activeTab === 'applications' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Applications list */}
          <div className="lg:col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-sm space-y-4 max-h-[600px] overflow-y-auto">
            {/* Filter tray */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-2 py-1.5 rounded-lg border dark:border-slate-800 bg-slate-50 dark:bg-slate-800"
              >
                <option value="doc_verification">Doc Verification</option>
                <option value="test_scheduled">Test Scheduled</option>
                <option value="test_completed">Test Completed</option>
                <option value="license_issued">License Issued</option>
                <option value="submitted">Submitted Only</option>
              </select>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="px-2 py-1.5 rounded-lg border dark:border-slate-800 bg-slate-50 dark:bg-slate-800"
              >
                <option value="">All Services</option>
                <option value="LL">Learner License</option>
                <option value="DL">Driving License</option>
              </select>
            </div>

            <div className="space-y-3">
              {apps.length === 0 ? (
                <p className="text-xs text-slate-500 py-10 text-center">No applications found in this queue state.</p>
              ) : (
                apps.map(a => {
                  const isActive = selectedApp?._id === a._id;
                  return (
                    <div
                      key={a._id}
                      onClick={() => setSelectedApp(a)}
                      className={`p-3 border rounded-xl cursor-pointer text-left transition-all ${
                        isActive 
                          ? 'border-saffron-500 bg-saffron-500/10'
                          : 'border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <div className="font-bold text-xs text-slate-800 dark:text-slate-200">
                        {a.userId?.name || 'Applicant'}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">{a.applicationNumber}</div>
                      <div className="flex justify-between items-center mt-2.5 text-[9px] font-bold text-slate-400">
                        <span className="px-2 py-0.5 bg-slate-200 dark:bg-slate-800 rounded uppercase">{a.type}</span>
                        <span className="capitalize text-saffron-500">{a.status.replace('_', ' ')}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Details Modal review screen */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm min-h-[400px]">
            {selectedApp ? (
              <div className="space-y-6">
                {/* Header Profile snapshot */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b dark:border-slate-800 pb-4">
                  <div>
                    <h3 className="text-lg font-bold text-slate-950 dark:text-slate-100">{selectedApp.userId?.name}</h3>
                    <p className="text-[10px] text-slate-500">
                      DOB: {new Date(selectedApp.userId?.dob).toLocaleDateString()} | Phone: {selectedApp.userId?.phone}
                    </p>
                  </div>
                  <span className="text-[10px] font-bold text-white bg-ashoka-900 px-2.5 py-1 rounded-lg uppercase">
                    {selectedApp.type} Application
                  </span>
                </div>

                {/* DL Slot result entry trigger */}
                {selectedApp.status === 'test_scheduled' && selectedApp.type === 'DL' && (
                  <div className="p-4 bg-slate-50 dark:bg-slate-800/40 border dark:border-slate-800 rounded-xl space-y-4">
                    <h4 className="font-bold text-xs text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                      <FileCheck size={14} className="text-saffron-500 animate-pulse" />
                      Grade Driving Test Result
                    </h4>
                    
                    <div className="flex gap-4 text-xs font-bold">
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input type="radio" name="testRes" checked={testResult === 'pass'} onChange={() => setTestResult('pass')} />
                        <span className="text-emerald-500">PASS (Issue License)</span>
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input type="radio" name="testRes" checked={testResult === 'fail'} onChange={() => setTestResult('fail')} />
                        <span className="text-red-500">FAIL (Reject / Re-test)</span>
                      </label>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Officer Remarks</label>
                      <input
                        type="text"
                        value={testRemarks}
                        onChange={(e) => setTestRemarks(e.target.value)}
                        placeholder="Enter practical road skill remarks..."
                        className="w-full px-3 py-1.5 rounded-lg border dark:border-slate-800 bg-white dark:bg-slate-900 text-xs focus:outline-none focus:border-saffron-500 text-slate-950 dark:text-slate-100"
                      />
                    </div>

                    <button
                      onClick={handleRecordTest}
                      disabled={actionLoading}
                      className="px-5 py-2 BG bg-ashoka-900 text-white rounded-lg text-xs font-bold hover:bg-ashoka-950 shadow-md"
                    >
                      {actionLoading ? 'Recording...' : 'Record Test Results'}
                    </button>
                  </div>
                )}

                {/* Documents side-by-side list */}
                <div className="space-y-4">
                  <h4 className="font-bold text-xs text-slate-400 uppercase tracking-wider">Uploaded Documents Review</h4>
                  
                  {selectedApp.documents.length === 0 ? (
                    <p className="text-xs text-slate-500">No documents uploaded for this application yet.</p>
                  ) : (
                    <div className="space-y-4">
                      {selectedApp.documents.map((doc: any, docIdx: number) => (
                        <div
                          key={docIdx}
                          className="p-4 border dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-800/10 grid grid-cols-1 md:grid-cols-3 gap-4"
                        >
                          {/* File detail and status */}
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-xs capitalize text-slate-900 dark:text-slate-100">
                                {doc.type.replace('_', ' ')}
                              </span>
                              <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded-full uppercase ${
                                doc.verified ? 'bg-emerald-500/10 text-emerald-600' : 'bg-amber-500/10 text-amber-600'
                              }`}>
                                {doc.verified ? 'Verified' : 'Pending'}
                              </span>
                            </div>
                            <a
                              href={doc.url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[10px] font-bold text-ashoka-900 dark:text-saffron-500 hover:underline block"
                            >
                              Open Uploaded File
                            </a>
                            
                            {/* OCR extraction helper */}
                            {doc.ocrExtracted && (
                              <div className="p-2 border dark:border-slate-800/80 rounded bg-white dark:bg-slate-900/50 text-[9px] text-slate-500 space-y-1 mt-2">
                                <div>OCR Name: <strong>{doc.ocrExtracted.extractedName || 'N/A'}</strong></div>
                                <div>OCR DOB: <strong>{doc.ocrExtracted.extractedDob || 'N/A'}</strong></div>
                                {doc.ocrExtracted.warnings?.length > 0 && (
                                  <div className="text-amber-500 font-semibold pt-1">
                                    ⚠ Mismatch warnings flagged!
                                  </div>
                                )}
                              </div>
                            )}
                          </div>

                          {/* Remarks field */}
                          <div>
                            <label className="block text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1">Verify Remarks</label>
                            <input
                              type="text"
                              value={verifyRemarks}
                              onChange={(e) => setVerifyRemarks(e.target.value)}
                              placeholder="Remarks (e.g. blurred image)..."
                              className="w-full px-2 py-1.5 rounded bg-white dark:bg-slate-900 border dark:border-slate-800 text-[11px] focus:outline-none"
                            />
                          </div>

                          {/* Action button */}
                          <div className="flex items-end justify-start md:justify-end gap-2">
                            <button
                              onClick={() => handleVerifyDoc(doc.type, false)}
                              disabled={actionLoading}
                              className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg text-xs font-bold flex items-center gap-1"
                              title="Reject document"
                            >
                              <X size={14} />
                              Reject
                            </button>
                            <button
                              onClick={() => handleVerifyDoc(doc.type, true)}
                              disabled={actionLoading || doc.verified}
                              className="p-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 rounded-lg text-xs font-bold flex items-center gap-1 disabled:opacity-40"
                              title="Approve document"
                            >
                              <Check size={14} />
                              Approve
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-slate-500 h-64 space-y-2">
                <FileText size={40} className="stroke-[1.5]" />
                <p className="text-xs">Select an application from the queue to start reviewing details.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Grievance Resolution Desk */}
      {activeTab === 'grievances' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start animate-in fade-in duration-200">
          {/* Grievance list */}
          <div className="lg:col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-sm space-y-4 max-h-[600px] overflow-y-auto">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Open Grievance Tickets</span>
            
            <div className="space-y-3">
              {grievances.length === 0 ? (
                <p className="text-xs text-slate-500 py-10 text-center">No pending grievance tickets found.</p>
              ) : (
                grievances.map(g => {
                  const isActive = selectedGrievance?._id === g._id;
                  return (
                    <div
                      key={g._id}
                      onClick={() => setSelectedGrievance(g)}
                      className={`p-3 border rounded-xl cursor-pointer text-left transition-all ${
                        isActive 
                          ? 'border-saffron-500 bg-saffron-500/10'
                          : 'border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <div className="font-bold text-xs text-slate-800 dark:text-slate-200">
                        {g.userId?.name || 'Citizen'}
                      </div>
                      <div className="text-[9px] text-slate-400 font-mono mt-0.5">Ticket: {g.ticketNumber}</div>
                      <div className="flex justify-between items-center mt-2 text-[9px] font-semibold text-slate-500">
                        <span>Category: {g.category}</span>
                        <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-500 font-bold uppercase">
                          {g.status}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Grievance Resolution details form */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm min-h-[400px]">
            {selectedGrievance ? (
              <div className="space-y-6">
                <div className="border-b dark:border-slate-800 pb-3 flex justify-between items-center">
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">Resolve Ticket {selectedGrievance.ticketNumber}</h3>
                    <p className="text-[9px] text-slate-500 mt-0.5">Submitted by: {selectedGrievance.userId?.name} | {selectedGrievance.userId?.email}</p>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border dark:border-slate-800 space-y-2 text-xs">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Complaint Description</span>
                  <p className="text-slate-800 dark:text-slate-200 leading-relaxed font-semibold">
                    {selectedGrievance.description}
                  </p>
                  {selectedGrievance.attachmentUrl && (
                    <a
                      href={selectedGrievance.attachmentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-block text-[9px] font-bold text-ashoka-900 dark:text-saffron-500 hover:underline"
                    >
                      Open Attached Screenshot Link
                    </a>
                  )}
                </div>

                {/* Resolution inputs */}
                <div className="space-y-4 pt-2 border-t dark:border-slate-800">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">Action Status</label>
                      <select
                        value={grievanceStatus}
                        onChange={(e) => setGrievanceStatus(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl border dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none"
                      >
                        <option value="resolved">Resolved (Close ticket)</option>
                        <option value="in_progress">Mark In Progress</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">Resolution Remarks</label>
                    <textarea
                      rows={3}
                      value={grievanceRemarks}
                      onChange={(e) => setGrievanceRemarks(e.target.value)}
                      placeholder="Write response message to the citizen..."
                      className="w-full px-3 py-2 text-xs rounded-xl border dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none"
                    />
                  </div>

                  <button
                    onClick={handleResolveGrievance}
                    disabled={actionLoading}
                    className="px-5 py-2.5 bg-ashoka-900 text-white rounded-xl text-xs font-bold hover:bg-ashoka-950 shadow-md flex items-center gap-1.5"
                  >
                    <Send size={14} />
                    {actionLoading ? 'Saving...' : 'Send Resolution Update'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-slate-500 h-64 space-y-2">
                <HelpCircle size={40} className="stroke-[1.5]" />
                <p className="text-xs">Select a grievance ticket from the sidebar to review and resolve.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: System Analytics stats */}
      {activeTab === 'stats' && stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm text-center">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Citizens</span>
            <span className="text-3xl font-extrabold text-ashoka-900 dark:text-saffron-500 block mt-2">{stats.totalUsers}</span>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm text-center">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Seeded Officers</span>
            <span className="text-3xl font-extrabold text-ashoka-900 dark:text-saffron-500 block mt-2">{stats.totalOfficers}</span>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm text-center">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Applications</span>
            <span className="text-3xl font-extrabold text-ashoka-900 dark:text-saffron-500 block mt-2">{stats.totalApps}</span>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm text-center">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Avg Turnaround Time</span>
            <span className="text-3xl font-extrabold text-ashoka-900 dark:text-saffron-500 block mt-2">{stats.avgProcessingDays} Days</span>
          </div>

          {/* Breakdown chart card */}
          <div className="md:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
            <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-900 dark:text-white mb-4 flex items-center gap-1.5">
              <BarChart3 size={18} className="text-saffron-500" />
              Service breakdown statistics
            </h3>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
              <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border dark:border-slate-800">
                <span className="text-[9px] text-slate-400 font-bold uppercase">LL Applications</span>
                <span className="text-xl font-bold block text-slate-800 dark:text-slate-200 mt-1">{stats.typeBreakdown.LL}</span>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border dark:border-slate-800">
                <span className="text-[9px] text-slate-400 font-bold uppercase">DL Applications</span>
                <span className="text-xl font-bold block text-slate-800 dark:text-slate-200 mt-1">{stats.typeBreakdown.DL}</span>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border dark:border-slate-800">
                <span className="text-[9px] text-slate-400 font-bold uppercase">Issued Licenses</span>
                <span className="text-xl font-bold block text-slate-800 dark:text-slate-200 mt-1">{stats.statusBreakdown.license_issued}</span>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border dark:border-slate-800">
                <span className="text-[9px] text-slate-400 font-bold uppercase">Pending Verification</span>
                <span className="text-xl font-bold block text-slate-800 dark:text-slate-200 mt-1">{stats.statusBreakdown.doc_verification}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OfficerDashboard;
