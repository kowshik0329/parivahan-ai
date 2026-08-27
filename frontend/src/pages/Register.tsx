import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import api from '../services/api';
import { UserPlus, User, Mail, Phone, Lock, ShieldAlert, Sparkles, CheckCircle2 } from 'lucide-react';

const Register: React.FC = () => {
  const navigate = useNavigate();
  const setUser = useAuthStore((state) => state.setUser);
  const setTokens = useAuthStore((state) => state.setTokens);

  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // OTP Popups
  const [showOtpPopup, setShowOtpPopup] = useState(false);
  const [otpVal, setOtpVal] = useState('');
  const [otpPhone, setOtpPhone] = useState('');
  const [otpMockHint, setOtpMockHint] = useState('');
  const [otpSuccess, setOtpSuccess] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm<any>({
    resolver: zodResolver(
      z.object({
        name: z.string().min(3, { message: 'Name must be at least 3 characters' }),
        email: z.string().email({ message: 'Please enter a valid email address' }),
        phone: z.string().regex(/^\d{10}$/, { message: 'Phone number must be exactly 10 digits' }),
        password: z.string().min(6, { message: 'Password must be at least 6 characters' })
      })
    )
  });

  const onSubmit = async (data: any) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await api.post('/auth/register', data);
      
      // Open OTP verify screen
      setOtpPhone(data.phone);
      setOtpMockHint(res.data.mockOtp);
      setShowOtpPopup(true);
      setLoading(false);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Registration failed. Try a different email/phone.');
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await api.post('/auth/verify-otp', {
        phone: otpPhone,
        otp: otpVal
      });

      setOtpSuccess('OTP Verified successfully! Logging in...');
      setTimeout(() => {
        const { accessToken, refreshToken, user } = res.data;
        setTokens(accessToken, refreshToken);
        setUser(user);
        setShowOtpPopup(false);
        setLoading(false);
        navigate('/dashboard'); // Citizen dashboard
      }, 1200);

    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Invalid OTP code.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f19] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden transition-colors duration-300">
      <div className="absolute top-10 right-10 w-64 h-64 rounded-full bg-saffron-500/5 blur-3xl" />
      <div className="absolute bottom-10 left-10 w-80 h-80 rounded-full bg-emerald-500/5 blur-3xl" />

      <div className="max-w-md w-full space-y-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-2xl shadow-xl z-10 transition-colors">
        <div>
          <div className="mx-auto h-12 w-12 rounded-xl bg-saffron-500/10 flex items-center justify-center text-saffron-600 dark:text-saffron-400">
            <UserPlus size={24} />
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900 dark:text-white font-sans">
            Citizen Registration
          </h2>
          <p className="mt-2 text-center text-sm text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-ashoka-900 dark:text-saffron-500 hover:underline">
              Sign In
            </Link>
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 text-xs font-semibold rounded-lg flex items-center gap-2">
            <ShieldAlert size={16} />
            {errorMsg}
          </div>
        )}

        <form className="mt-8 space-y-5" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <input
                  type="text"
                  {...register('name')}
                  className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-950 dark:text-slate-100 text-sm focus:outline-none focus:border-saffron-500"
                  placeholder="Rahul Kumar"
                />
                <User size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
              </div>
              {errors.name && (
                <p className="text-red-500 text-xs mt-1">{(errors.name as any).message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  {...register('email')}
                  className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-950 dark:text-slate-100 text-sm focus:outline-none focus:border-saffron-500"
                  placeholder="rahul@example.com"
                />
                <Mail size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
              </div>
              {errors.email && (
                <p className="text-red-500 text-xs mt-1">{(errors.email as any).message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Mobile Number
              </label>
              <div className="relative">
                <input
                  type="text"
                  maxLength={10}
                  {...register('phone')}
                  className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-950 dark:text-slate-100 text-sm focus:outline-none focus:border-saffron-500"
                  placeholder="9876543210"
                />
                <Phone size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
              </div>
              {errors.phone && (
                <p className="text-red-500 text-xs mt-1">{(errors.phone as any).message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  {...register('password')}
                  className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-950 dark:text-slate-100 text-sm focus:outline-none focus:border-saffron-500"
                  placeholder="••••••••"
                />
                <Lock size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
              </div>
              {errors.password && (
                <p className="text-red-500 text-xs mt-1">{(errors.password as any).message}</p>
              )}
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-3 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-saffron-500 hover:bg-saffron-600 focus:outline-none shadow-md shadow-saffron-500/10 hover:shadow-saffron-500/25 transition-all disabled:opacity-50"
            >
              {loading ? 'Registering...' : 'Register'}
            </button>
          </div>
        </form>

        {/* OTP POPUP OVERLAY */}
        {showOtpPopup && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 w-full max-w-sm mx-4 space-y-4 shadow-2xl relative animate-in zoom-in-95 duration-150">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Sparkles className="text-saffron-500" size={18} />
                Mobile OTP Verification
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                An OTP has been simulated for your registered number <strong>+91 {otpPhone}</strong>. Check your backend console logs.
              </p>

              {otpMockHint && (
                <div className="p-2.5 bg-saffron-500/10 border border-saffron-500/25 rounded-lg text-xs text-saffron-600 dark:text-saffron-400 font-bold flex flex-col gap-1">
                  <span>Demo Mode Auto-Detected:</span>
                  <span className="text-sm font-mono text-center tracking-widest text-slate-900 dark:text-slate-100">{otpMockHint}</span>
                </div>
              )}

              {otpSuccess && (
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 text-emerald-600 dark:text-emerald-400 text-xs font-semibold rounded-lg flex items-center gap-2">
                  <CheckCircle2 size={16} />
                  {otpSuccess}
                </div>
              )}

              <div>
                <input
                  type="text"
                  maxLength={6}
                  value={otpVal}
                  onChange={(e) => setOtpVal(e.target.value)}
                  className="w-full text-center text-xl font-mono py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-950 dark:text-slate-100 focus:outline-none focus:border-saffron-500 tracking-widest"
                  placeholder="000000"
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowOtpPopup(false)}
                  className="flex-1 py-2.5 text-xs font-bold text-slate-500 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  onClick={handleVerifyOtp}
                  disabled={loading}
                  className="flex-1 py-2.5 text-xs font-bold text-white bg-saffron-500 hover:bg-saffron-600 rounded-xl shadow-md shadow-saffron-500/20"
                >
                  {loading ? 'Verifying...' : 'Verify & Log In'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Register;
