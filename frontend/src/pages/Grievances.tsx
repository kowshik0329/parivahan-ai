import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api from '../services/api';
import { AlertCircle, PlusCircle, CheckCircle2, ShieldAlert, FileText, ArrowRight } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import socketIOClient from 'socket.io-client';

const Grievances: React.FC = () => {
  const { user } = useAuthStore();
  const [grievances, setGrievances] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(
      z.object({
        category: z.string().min(1, { message: 'Category is required' }),
        description: z.string().min(10, { message: 'Description must be at least 10 characters' }),
        attachmentUrl: z.string().optional()
      })
    )
  });

  const fetchGrievances = async () => {
    try {
      const res = await api.get('/grievances');
      setGrievances(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGrievances();

    // Listen for WebSocket resolution updates
    if (user) {
      const socket = socketIOClient('http://localhost:5000');
      socket.emit('register_user', user.id);

      socket.on('notification', (data: any) => {
        if (data.type === 'GRIEVANCE_RESOLVED') {
          console.log('[SOCKET GRIEVANCE RESOLVED]:', data);
          // Reload ticket details
          fetchGrievances();
        }
      });

      return () => {
        socket.disconnect();
      };
    }
  }, [user]);

  const onSubmit = async (data: any) => {
    setSubmitting(true);
    setSuccessMsg('');
    setErrorMsg('');
    try {
      const res = await api.post('/grievances', data);
      setSuccessMsg(`Ticket ${res.data.grievance.ticketNumber} registered successfully!`);
      reset();
      fetchGrievances();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to submit grievance.');
    } finally {
      setSubmitting(false);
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
    <div className="container mx-auto px-4 py-8 max-w-4xl min-h-screen space-y-8 animate-in fade-in duration-300">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white font-sans flex items-center gap-1.5">
          <AlertCircle className="text-saffron-500" />
          Grievance Desk
        </h2>
        <p className="text-xs text-slate-500">File complaints, track resolution remarks, or report system glitches.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Grievance Registration Form */}
        <div className="lg:col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm h-fit">
          <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5 mb-4">
            <PlusCircle size={18} className="text-saffron-500" />
            File a Complaint
          </h3>

          {successMsg && (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 text-emerald-600 dark:text-emerald-400 text-xs font-semibold rounded-lg flex items-center gap-2 mb-4">
              <CheckCircle2 size={16} />
              {successMsg}
            </div>
          )}
          {errorMsg && (
            <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 text-xs font-semibold rounded-lg flex items-center gap-2 mb-4">
              <ShieldAlert size={16} />
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Issue Category</label>
              <select {...register('category')} className="w-full px-3 py-2 rounded-lg border dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none text-slate-950 dark:text-slate-100">
                <option value="">-- Select Category --</option>
                <option value="DELAY">Processing Delay</option>
                <option value="PAYMENT_FAIL">Payment Failure</option>
                <option value="DOCUMENT_VERIFICATION">Document Verification Issues</option>
                <option value="OTHER">Other Issues</option>
              </select>
              {errors.category && (
                <p className="text-red-500 text-[10px] mt-1">{(errors.category as any).message}</p>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Description</label>
              <textarea
                rows={4}
                {...register('description')}
                placeholder="Describe your issue in detail..."
                className="w-full px-3 py-2 rounded-lg border dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none text-slate-950 dark:text-slate-100"
              />
              {errors.description && (
                <p className="text-red-500 text-[10px] mt-1">{(errors.description as any).message}</p>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Attachment Link (Screenshot)</label>
              <input
                type="text"
                {...register('attachmentUrl')}
                placeholder="Paste mock link or screenshot URL..."
                className="w-full px-3 py-2 rounded-lg border dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none text-slate-950 dark:text-slate-100"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 bg-saffron-500 hover:bg-saffron-600 text-white rounded-lg text-xs font-bold shadow-md transition-all"
            >
              {submitting ? 'Registering Ticket...' : 'Submit Ticket'}
            </button>
          </form>
        </div>

        {/* Right Side: Grievance Ticketing Logs History */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-4">
          <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5 border-b dark:border-slate-800 pb-3">
            <FileText size={18} className="text-ashoka-900 dark:text-blue-400" />
            Ticket Logs History
          </h3>

          {grievances.length === 0 ? (
            <p className="text-xs text-slate-500 py-10 text-center">No grievance tickets recorded yet.</p>
          ) : (
            <div className="space-y-4">
              {grievances.map(g => (
                <div
                  key={g._id}
                  className="p-4 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-800/20 space-y-2 relative overflow-hidden"
                >
                  {/* Status Badge */}
                  <span className={`absolute top-0 right-0 px-2 py-0.5 text-[8px] font-bold text-white rounded-bl uppercase ${
                    g.status === 'open' ? 'bg-amber-500' : g.status === 'in_progress' ? 'bg-blue-500' : 'bg-tricolor-green'
                  }`}>
                    {g.status.replace('_', ' ')}
                  </span>

                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 select-all">
                    Ticket: {g.ticketNumber} | Category: {g.category}
                  </div>
                  
                  <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed font-semibold">
                    {g.description}
                  </p>

                  {g.attachmentUrl && (
                    <a
                      href={g.attachmentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[9px] font-bold text-ashoka-900 dark:text-saffron-500 hover:underline block"
                    >
                      View Attached Screenshot
                    </a>
                  )}

                  {/* Admin Remarks */}
                  {g.adminRemarks && (
                    <div className="mt-2.5 text-[10px] text-slate-500 dark:text-slate-400 leading-normal p-2.5 rounded border border-slate-100 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-800/40">
                      <strong>RTO Officer Remarks:</strong> {g.adminRemarks}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Grievances;
