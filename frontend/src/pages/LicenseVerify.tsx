import React, { useState } from 'react';
import api from '../services/api';
import { Search, ShieldCheck, CheckCircle2, ShieldAlert, Layers, KeySquare } from 'lucide-react';

const LicenseVerify: React.FC = () => {
  const [tokenInput, setTokenInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenInput.trim()) return;

    setLoading(true);
    setErrorMsg('');
    setResult(null);

    try {
      // Encode token to escape slashes in URL
      const encodedToken = encodeURIComponent(tokenInput.trim());
      const res = await api.get(`/licenses/verify/${encodedToken}`);
      setResult(res.data);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || 'Verification failed. License token is invalid or does not exist.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-xl min-h-screen space-y-6">
      {/* Title */}
      <div className="text-center">
        <div className="mx-auto w-12 h-12 rounded-xl bg-saffron-500/10 text-saffron-600 dark:text-saffron-400 flex items-center justify-center mb-3">
          <KeySquare size={24} />
        </div>
        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white font-sans">
          License Verification Portal
        </h2>
        <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 leading-normal">
          Public check to verify license authenticity and cryptographic signature against our tamper-proof blockchain registry.
        </p>
      </div>

      {/* Input Form */}
      <form onSubmit={handleVerify} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-md flex gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            placeholder="Enter LL/DL Number (e.g. KA-01/LL/2026/0009483)"
            className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:outline-none focus:border-saffron-500"
          />
          <Search size={14} className="absolute left-3 top-3.5 text-slate-400" />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2.5 bg-ashoka-900 hover:bg-ashoka-950 text-white text-xs font-bold rounded-xl shadow-md transition-all disabled:opacity-50"
        >
          {loading ? 'Verifying...' : 'Verify'}
        </button>
      </form>

      {errorMsg && (
        <div className="p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 text-xs font-semibold rounded-xl flex items-center gap-2">
          <ShieldAlert size={20} className="shrink-0" />
          <div>
            <h4 className="font-bold">Verification Failed</h4>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* Result Display Differentiator */}
      {result && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden animate-in zoom-in-95 duration-200">
          {/* Header verified seal */}
          <div className={`p-4 text-white flex items-center justify-between ${
            result.blockchainVerified ? 'bg-emerald-600' : 'bg-red-600'
          }`}>
            <div className="flex items-center gap-2">
              <ShieldCheck size={20} />
              <span className="text-xs font-bold uppercase tracking-wider">
                {result.blockchainVerified ? 'Cryptographically Sealed' : 'Chain Seals Failed'}
              </span>
            </div>
            <span className="text-[10px] font-bold bg-white/20 px-2 py-0.5 rounded uppercase">
              {result.status}
            </span>
          </div>

          <div className="p-6 space-y-6">
            {/* Metadata Grid */}
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-[10px] text-slate-400 font-semibold block mb-0.5">License Number</span>
                <strong className="text-slate-800 dark:text-slate-200 font-mono text-[13px]">{result.licenseNumber}</strong>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-semibold block mb-0.5">Holder Name (Masked)</span>
                <strong className="text-slate-800 dark:text-slate-200">{result.holderName}</strong>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-semibold block mb-0.5">License Type</span>
                <strong className="text-slate-800 dark:text-slate-200">
                  {result.type === 'LL' ? 'Learner License (LL)' : 'Permanent Driving License (DL)'}
                </strong>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-semibold block mb-0.5">Vehicle Classes</span>
                <strong className="text-slate-800 dark:text-slate-200">{result.vehicleClasses.join(', ')}</strong>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-semibold block mb-0.5">Date of Issue</span>
                <strong className="text-slate-800 dark:text-slate-200">{result.issueDate}</strong>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-semibold block mb-0.5">Date of Expiry</span>
                <strong className="text-slate-800 dark:text-slate-200">{result.expiryDate}</strong>
              </div>
            </div>

            {/* Cryptographic Ledger Details */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border dark:border-slate-800/80 space-y-3">
              <div className="flex items-center gap-1 text-slate-500 font-bold uppercase tracking-wider text-[9px]">
                <Layers size={12} className="text-saffron-500 animate-pulse" />
                <span>Simulated Blockchain Registry Details</span>
              </div>
              
              <div className="space-y-1.5 text-[10px] leading-relaxed">
                <div className="flex justify-between">
                  <span className="text-slate-400">Blockchain Validation:</span>
                  <strong className={result.blockchainVerified ? 'text-emerald-500' : 'text-red-500'}>
                    {result.blockchainVerified ? '✓ PASSED' : '✗ FAILED'}
                  </strong>
                </div>
                <div className="flex flex-col gap-0.5 mt-1 border-t dark:border-slate-800 pt-1.5">
                  <span className="text-slate-400 font-semibold">Coded Ledger Block Hash:</span>
                  <span className="font-mono text-[9px] text-slate-600 dark:text-slate-300 break-all select-all leading-normal bg-white dark:bg-slate-900/50 p-1.5 rounded border dark:border-slate-800 mt-1">
                    {result.blockHash || 'N/A'}
                  </span>
                </div>
              </div>
            </div>

            {/* Verification message explanation */}
            <p className="text-[10px] text-slate-400 leading-normal text-center italic">
              * Verification results are powered by hashing license properties against the local blockchain state. No personal databases were queried.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default LicenseVerify;
