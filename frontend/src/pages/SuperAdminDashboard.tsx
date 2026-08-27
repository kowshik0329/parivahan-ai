import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Layers, Settings, Users, PlusCircle, Trash2, ShieldAlert, CheckCircle2, History, Map, Compass } from 'lucide-react';

const SuperAdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'stats' | 'rtos' | 'officers' | 'audits'>('stats');
  
  // Data lists
  const [rtos, setRtos] = useState<any[]>([]);
  const [officers, setOfficers] = useState<any[]>([]);
  const [audits, setAudits] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Office builder form
  const [rtoName, setRtoName] = useState('');
  const [rtoState, setRtoState] = useState('');
  const [rtoDistrict, setRtoDistrict] = useState('');
  const [rtoAddress, setRtoAddress] = useState('');
  const [rtoLat, setRtoLat] = useState('20.5937');
  const [rtoLng, setRtoLng] = useState('78.9629');
  const [rtoContact, setRtoContact] = useState('');
  const [rtoCapacity, setRtoCapacity] = useState('30');

  // Officer builder form
  const [offName, setOffName] = useState('');
  const [offEmail, setOffEmail] = useState('');
  const [offPhone, setOffPhone] = useState('');
  const [offPassword, setOffPassword] = useState('');

  const [actionLoading, setActionLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchAdminData = async () => {
    try {
      const [rtoRes, offRes, audRes, statsRes] = await Promise.all([
        api.get('/rto-offices'),
        api.get('/admin/officers'),
        api.get('/admin/audit-logs'),
        api.get('/admin/stats')
      ]);
      setRtos(rtoRes.data);
      setOfficers(offRes.data);
      setAudits(audRes.data);
      setStats(statsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [activeTab]);

  const handleCreateRto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rtoName || !rtoState || !rtoDistrict || !rtoAddress || !rtoContact) {
      setErrorMsg('Please enter all RTO details.');
      return;
    }
    setActionLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await api.post('/rto-offices', {
        name: rtoName,
        state: rtoState,
        district: rtoDistrict,
        address: rtoAddress,
        lat: parseFloat(rtoLat),
        lng: parseFloat(rtoLng),
        contact: rtoContact,
        dailySlotCapacity: parseInt(rtoCapacity)
      });
      setSuccessMsg(`RTO office "${rtoName}" added successfully.`);
      setRtoName('');
      setRtoState('');
      setRtoDistrict('');
      setRtoAddress('');
      setRtoContact('');
      fetchAdminData();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to create RTO Office.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteRto = async (rtoId: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete ${name}?`)) return;
    setActionLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await api.delete(`/rto-offices/${rtoId}`);
      setSuccessMsg(`RTO office "${name}" deleted.`);
      fetchAdminData();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to delete RTO Office.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateOfficer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offName || !offEmail || !offPhone || !offPassword) {
      setErrorMsg('Please enter all officer details.');
      return;
    }
    setActionLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await api.post('/admin/officers', {
        name: offName,
        email: offEmail,
        phone: offPhone,
        password: offPassword
      });
      setSuccessMsg(`Officer account for "${offName}" created.`);
      setOffName('');
      setOffEmail('');
      setOffPhone('');
      setOffPassword('');
      fetchAdminData();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to create officer account.');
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
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white font-sans flex items-center gap-1.5">
          <Settings className="text-saffron-500" />
          Super Admin Console
        </h2>
        <p className="text-xs text-slate-500">Configure global RTO databases, register officers, and review system audit trails.</p>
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
          onClick={() => setActiveTab('stats')}
          className={`px-4 py-2 border-b-2 transition-colors ${
            activeTab === 'stats' ? 'border-saffron-500 text-saffron-500' : 'border-transparent hover:text-slate-700'
          }`}
        >
          Analytics & Graphs
        </button>
        <button
          onClick={() => setActiveTab('rtos')}
          className={`px-4 py-2 border-b-2 transition-colors ${
            activeTab === 'rtos' ? 'border-saffron-500 text-saffron-500' : 'border-transparent hover:text-slate-700'
          }`}
        >
          Manage RTO Offices ({rtos.length})
        </button>
        <button
          onClick={() => setActiveTab('officers')}
          className={`px-4 py-2 border-b-2 transition-colors ${
            activeTab === 'officers' ? 'border-saffron-500 text-saffron-500' : 'border-transparent hover:text-slate-700'
          }`}
        >
          RTO Officer Accounts ({officers.length})
        </button>
        <button
          onClick={() => setActiveTab('audits')}
          className={`px-4 py-2 border-b-2 transition-colors ${
            activeTab === 'audits' ? 'border-saffron-500 text-saffron-500' : 'border-transparent hover:text-slate-700'
          }`}
        >
          System Audit Logs ({audits.length})
        </button>
      </div>

      {/* Tab 1: Stats & Chart */}
      {activeTab === 'stats' && stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 animate-in fade-in duration-200">
          {/* Analytics Cards */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm text-center">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Seeded RTO Offices</span>
            <span className="text-3xl font-extrabold text-ashoka-900 dark:text-saffron-500 block mt-2">{rtos.length}</span>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm text-center">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">RTO Officer Staff</span>
            <span className="text-3xl font-extrabold text-ashoka-900 dark:text-saffron-500 block mt-2">{officers.length}</span>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm text-center">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Submitted Forms</span>
            <span className="text-3xl font-extrabold text-ashoka-900 dark:text-saffron-500 block mt-2">{stats.totalApps}</span>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm text-center">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Average Clear Speed</span>
            <span className="text-3xl font-extrabold text-ashoka-900 dark:text-saffron-500 block mt-2">{stats.avgProcessingDays} Days</span>
          </div>

          {/* Recharts chart */}
          <div className="md:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
            <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-950 dark:text-white mb-6 flex items-center gap-1.5">
              <Layers size={18} className="text-saffron-500" />
              Application Traffic Trends (Last 7 Days)
            </h3>
            <div className="w-full h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.dailyApplications}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} fontWeight="bold" />
                  <YAxis stroke="#94a3b8" fontSize={11} fontWeight="bold" />
                  <Tooltip contentStyle={{ fontSize: '11px', fontFamily: 'sans-serif', borderRadius: '8px' }} />
                  <Line type="monotone" dataKey="count" name="Applications" stroke="#FF9933" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Manage Rtos */}
      {activeTab === 'rtos' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start animate-in fade-in duration-200">
          {/* RTO Creator Form */}
          <div className="lg:col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-4">
            <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5 border-b dark:border-slate-800 pb-3">
              <PlusCircle size={18} className="text-saffron-500" />
              Add RTO Center
            </h3>
            <form onSubmit={handleCreateRto} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">RTO Name / Code</label>
                <input type="text" value={rtoName} onChange={(e) => setRtoName(e.target.value)} placeholder="Delhi North RTO (DL-03)" className="w-full px-3 py-2 rounded-lg border dark:border-slate-800 bg-slate-50 dark:bg-slate-800 focus:outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">District</label>
                  <input type="text" value={rtoDistrict} onChange={(e) => setRtoDistrict(e.target.value)} placeholder="Dwarka" className="w-full px-3 py-2 rounded-lg border dark:border-slate-800 bg-slate-50 dark:bg-slate-800 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">State</label>
                  <input type="text" value={rtoState} onChange={(e) => setRtoState(e.target.value)} placeholder="Delhi" className="w-full px-3 py-2 rounded-lg border dark:border-slate-800 bg-slate-50 dark:bg-slate-800 focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Address Coordinates (Lat / Lng)</label>
                <div className="grid grid-cols-2 gap-2">
                  <input type="text" value={rtoLat} onChange={(e) => setRtoLat(e.target.value)} placeholder="Lat" className="w-full px-3 py-2 rounded-lg border dark:border-slate-800 bg-slate-50 dark:bg-slate-800 focus:outline-none" />
                  <input type="text" value={rtoLng} onChange={(e) => setRtoLng(e.target.value)} placeholder="Lng" className="w-full px-3 py-2 rounded-lg border dark:border-slate-800 bg-slate-50 dark:bg-slate-800 focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Physical Address</label>
                <input type="text" value={rtoAddress} onChange={(e) => setRtoAddress(e.target.value)} placeholder="Sector-10, Dwarka, New Delhi" className="w-full px-3 py-2 rounded-lg border dark:border-slate-800 bg-slate-50 dark:bg-slate-800 focus:outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Phone Contact</label>
                  <input type="text" value={rtoContact} onChange={(e) => setRtoContact(e.target.value)} placeholder="011-28031204" className="w-full px-3 py-2 rounded-lg border dark:border-slate-800 bg-slate-50 dark:bg-slate-800 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Daily Capacity</label>
                  <input type="number" value={rtoCapacity} onChange={(e) => setRtoCapacity(e.target.value)} className="w-full px-3 py-2 rounded-lg border dark:border-slate-800 bg-slate-50 dark:bg-slate-800 focus:outline-none" />
                </div>
              </div>
              <button type="submit" disabled={actionLoading} className="w-full py-2.5 bg-saffron-500 hover:bg-saffron-600 text-white rounded-lg font-bold shadow-md transition-all">
                {actionLoading ? 'Creating RTO...' : 'Save Office'}
              </button>
            </form>
          </div>

          {/* RTO Directory list */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-4 max-h-[600px] overflow-y-auto">
            <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5 border-b dark:border-slate-800 pb-3">
              <Compass size={18} className="text-ashoka-900 dark:text-blue-400" />
              RTO Directory
            </h3>
            <div className="space-y-3">
              {rtos.map(o => (
                <div key={o._id} className="p-4 border dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-800/10 flex justify-between items-center gap-4">
                  <div className="space-y-1">
                    <div className="font-bold text-xs text-slate-900 dark:text-white">{o.name}</div>
                    <p className="text-[10px] text-slate-500 leading-normal">{o.address}</p>
                    <div className="text-[9px] text-slate-400">Capacity: {o.dailySlotCapacity} daily slots | Contact: {o.contact}</div>
                  </div>
                  <button
                    onClick={() => handleDeleteRto(o._id, o.name)}
                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Officers List & Account Creation */}
      {activeTab === 'officers' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start animate-in fade-in duration-200">
          {/* Officer Creator Form */}
          <div className="lg:col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-4">
            <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5 border-b dark:border-slate-800 pb-3">
              <PlusCircle size={18} className="text-saffron-500" />
              Register Officer Staff
            </h3>
            <form onSubmit={handleCreateOfficer} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Full Name</label>
                <input type="text" value={offName} onChange={(e) => setOffName(e.target.value)} placeholder="Inspector Vijay Sharma" className="w-full px-3 py-2 rounded-lg border dark:border-slate-800 bg-slate-50 dark:bg-slate-800 focus:outline-none" />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Email Username</label>
                <input type="email" value={offEmail} onChange={(e) => setOffEmail(e.target.value)} placeholder="officer@esevaparivahan.org" className="w-full px-3 py-2 rounded-lg border dark:border-slate-800 bg-slate-50 dark:bg-slate-800 focus:outline-none" />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Phone Number</label>
                <input type="text" maxLength={10} value={offPhone} onChange={(e) => setOffPhone(e.target.value)} placeholder="9876543210" className="w-full px-3 py-2 rounded-lg border dark:border-slate-800 bg-slate-50 dark:bg-slate-800 focus:outline-none" />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Temporary Password</label>
                <input type="password" value={offPassword} onChange={(e) => setOffPassword(e.target.value)} placeholder="••••••••" className="w-full px-3 py-2 rounded-lg border dark:border-slate-800 bg-slate-50 dark:bg-slate-800 focus:outline-none" />
              </div>
              <button type="submit" disabled={actionLoading} className="w-full py-2.5 bg-saffron-500 hover:bg-saffron-600 text-white rounded-lg font-bold shadow-md transition-all">
                {actionLoading ? 'Creating account...' : 'Create Account'}
              </button>
            </form>
          </div>

          {/* Officers List Pane */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-4 max-h-[600px] overflow-y-auto">
            <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5 border-b dark:border-slate-800 pb-3">
              <Users size={18} className="text-ashoka-900 dark:text-blue-400" />
              Active Officer Staff Directory
            </h3>
            <div className="space-y-3">
              {officers.map(o => (
                <div key={o._id} className="p-4 border dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-800/10 flex justify-between items-center">
                  <div>
                    <div className="font-bold text-xs text-slate-900 dark:text-white">{o.name}</div>
                    <p className="text-[10px] text-slate-500 leading-normal">{o.email} | Phone: {o.phone}</p>
                  </div>
                  <span className="text-[9px] font-bold text-emerald-500 bg-emerald-500/10 px-2.5 py-0.5 rounded-full">
                    Active Staff
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Audits */}
      {activeTab === 'audits' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-4 max-h-[600px] overflow-y-auto animate-in fade-in duration-200">
          <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5 border-b dark:border-slate-800 pb-3">
            <History size={18} className="text-saffron-500" />
            Audit Action Trail Logs
          </h3>
          <div className="space-y-3">
            {audits.length === 0 ? (
              <p className="text-xs text-slate-500 py-10 text-center">No system actions audited yet.</p>
            ) : (
              audits.map(log => (
                <div key={log._id} className="p-3 border dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-800/25 text-xs flex justify-between items-start gap-4">
                  <div className="space-y-1">
                    <div className="font-semibold text-slate-800 dark:text-slate-200">
                      Actor: <strong>{log.actorId?.name || 'Unknown'}</strong> ({log.actorId?.role})
                    </div>
                    <p className="text-slate-600 dark:text-slate-400">
                      Operation: <strong>{log.action}</strong> {log.details ? `| details: ${JSON.stringify(log.details)}` : ''}
                    </p>
                  </div>
                  <span className="text-[9px] text-slate-400 whitespace-nowrap shrink-0">
                    {new Date(log.timestamp).toLocaleString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SuperAdminDashboard;
