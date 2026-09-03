import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import api from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  ArrowRight,
  ArrowLeft,
  ShieldAlert,
  CheckCircle2,
  Bike,
  Car,
  Truck,
  Building2,
  MapPin,
  User,
  ShieldCheck,
  Check
} from 'lucide-react';

const STEPS = [
  { id: 1, title: 'Personal', subtitle: 'Identity details' },
  { id: 2, title: 'Address', subtitle: 'Permanent & Current' },
  { id: 3, title: 'Vehicles & RTO', subtitle: 'Classes & Kendra' },
  { id: 4, title: 'Declaration', subtitle: 'Review & Submit' }
];

const LLApplication: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [step, setStep] = useState(1);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: {
      name: user?.name || '',
      dob: user?.dob ? user.dob.split('T')[0] : '',
      phone: user?.phone || '',
      email: user?.email || '',
      bloodGroup: 'O+',
      // Address permanent
      permStreet: user?.address?.permanent?.street || '',
      permCity: user?.address?.permanent?.city || '',
      permState: user?.address?.permanent?.state || '',
      permZip: user?.address?.permanent?.zip || '',
      // Address current
      sameAsPermanent: false,
      currStreet: user?.address?.current?.street || '',
      currCity: user?.address?.current?.city || '',
      currState: user?.address?.current?.state || '',
      currZip: user?.address?.current?.zip || '',
      // Vehicle Classes
      mcwg: false,
      mcwog: false,
      lmv: false,
      trans: false,
      rtoOfficeId: '',
      declare: false
    }
  });

  const sameAsPermanent = watch('sameAsPermanent');
  const permStreet = watch('permStreet');
  const permCity = watch('permCity');
  const permState = watch('permState');
  const permZip = watch('permZip');

  // Sync current address if toggle is active
  useEffect(() => {
    if (sameAsPermanent) {
      setValue('currStreet', permStreet);
      setValue('currCity', permCity);
      setValue('currState', permState);
      setValue('currZip', permZip);
    }
  }, [sameAsPermanent, permStreet, permCity, permState, permZip, setValue]);

  // Seed list of RTO offices
  const [rtoOffices, setRtoOffices] = useState<any[]>([]);
  useEffect(() => {
    const fetchRto = async () => {
      try {
        const res = await api.get('/rto-offices');
        setRtoOffices(res.data);
      } catch (err) {
        console.error('Failed to load RTO offices', err);
      }
    };
    fetchRto();
  }, []);

  const handleNextStep = () => {
    if (step === 1) {
      const name = watch('name');
      const dob = watch('dob');
      const phone = watch('phone');
      if (!name || !dob || !phone) {
        setErrorMsg('Please enter all required personal details (Full Name, DOB, and Mobile Number).');
        return;
      }
    }
    if (step === 2) {
      const pStr = watch('permStreet');
      const pC = watch('permCity');
      const pSt = watch('permState');
      const pZ = watch('permZip');
      if (!pStr || !pC || !pSt || !pZ) {
        setErrorMsg('Please complete all permanent address fields (Street, City, State, and Pincode).');
        return;
      }
    }
    if (step === 3) {
      const mcwg = watch('mcwg');
      const mcwog = watch('mcwog');
      const lmv = watch('lmv');
      const trans = watch('trans');
      const rto = watch('rtoOfficeId');
      if (!mcwg && !mcwog && !lmv && !trans) {
        setErrorMsg('Please select at least one vehicle class to apply for.');
        return;
      }
      if (!rto) {
        setErrorMsg('Please select your designated RTO office location.');
        return;
      }
    }
    setErrorMsg('');
    setStep((prev) => prev + 1);
  };

  const onSubmit = async (data: any) => {
    if (!data.declare) {
      setErrorMsg('Please review and check the declaration consent box to proceed.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      const vehicleClasses: string[] = [];
      if (data.mcwg) vehicleClasses.push('MCWG');
      if (data.mcwog) vehicleClasses.push('MCWOG');
      if (data.lmv) vehicleClasses.push('LMV');
      if (data.trans) vehicleClasses.push('TRANS');

      const payload = {
        type: 'LL',
        vehicleClasses,
        rtoOfficeId: data.rtoOfficeId,
        personalDetails: {
          name: data.name,
          dob: data.dob,
          phone: data.phone,
          email: data.email,
          bloodGroup: data.bloodGroup
        },
        addressDetails: {
          permanent: {
            street: data.permStreet,
            city: data.permCity,
            state: data.permState,
            zip: data.permZip
          },
          current: {
            street: data.currStreet,
            city: data.currCity,
            state: data.currState,
            zip: data.currZip
          }
        }
      };

      const res = await api.post('/applications', payload);

      // Auto-save address to user profile
      await api.patch('/users/me', {
        dob: data.dob,
        address: payload.addressDetails
      });

      navigate(`/upload-docs/${res.data.application._id}`);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to submit application. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl min-h-screen space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-saffron-500/10 text-saffron-600 dark:text-saffron-400 flex items-center justify-center shrink-0">
          <FileText size={22} />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-sans tracking-tight">
            Learner's License Application
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Form 2 under Central Motor Vehicles Rules — 100% online submission
          </p>
        </div>
      </div>

      {/* Modern Multi-Step Visual Progress Bar */}
      <div className="civic-card p-4 sm:p-5">
        <div className="flex items-center justify-between relative">
          {/* Connector Rail */}
          <div className="absolute top-4 left-6 right-6 h-0.5 bg-slate-200 dark:bg-slate-800 -translate-y-1/2 z-0" />
          <div
            className="absolute top-4 left-6 h-0.5 bg-saffron-500 -translate-y-1/2 z-0 transition-all duration-300"
            style={{ width: `${((step - 1) / (STEPS.length - 1)) * 100}%` }}
          />

          {STEPS.map((s) => {
            const isDone = s.id < step;
            const isCurrent = s.id === step;
            return (
              <div key={s.id} className="flex flex-col items-center z-10 relative">
                <button
                  type="button"
                  disabled={s.id > step}
                  onClick={() => s.id < step && setStep(s.id)}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all shadow-sm ${
                    isDone
                      ? 'bg-tricolor-green text-white'
                      : isCurrent
                      ? 'bg-saffron-500 text-white active-step-ring ring-4 ring-saffron-100 dark:ring-saffron-950/60'
                      : 'bg-white dark:bg-slate-800 text-slate-400 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {isDone ? <Check size={14} /> : s.id}
                </button>
                <span
                  className={`text-[11px] font-bold mt-2 text-center hidden sm:block ${
                    isCurrent
                      ? 'text-saffron-600 dark:text-saffron-400 font-extrabold'
                      : isDone
                      ? 'text-slate-800 dark:text-slate-200'
                      : 'text-slate-400'
                  }`}
                >
                  {s.title}
                </span>
                <span className="text-[9px] text-slate-400 hidden sm:block text-center">{s.subtitle}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Error Alert Box */}
      {errorMsg && (
        <div className="p-3.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 text-xs font-semibold rounded-xl flex items-center gap-2.5 animate-in slide-in-from-top-1">
          <ShieldAlert size={18} className="shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Form Card Container */}
      <form onSubmit={handleSubmit(onSubmit)} className="civic-card p-6 sm:p-8 space-y-6">
        <AnimatePresence mode="wait">
          {/* STEP 1: Personal Details */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              className="space-y-5"
            >
              <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                <h2 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <User size={16} className="text-saffron-500" />
                  <span>Step 1: Applicant Identity Details</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">Please ensure name and birthdate match your government ID proofs.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Full Name (as per Aadhaar / 10th Certificate) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    {...register('name')}
                    placeholder="Enter your full legal name"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-saffron-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Date of Birth <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    {...register('dob')}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-saffron-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Mobile Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    {...register('phone')}
                    placeholder="10-digit mobile number"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-saffron-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    {...register('email')}
                    placeholder="name@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-saffron-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Blood Group <span className="text-red-500">*</span>
                  </label>
                  <select
                    {...register('bloodGroup')}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-saffron-500"
                  >
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+ (Most Common)</option>
                    <option value="O-">O-</option>
                  </select>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 2: Address Details */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              className="space-y-6"
            >
              {/* Permanent Address */}
              <div className="space-y-4">
                <div className="border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-2">
                  <MapPin size={16} className="text-ashoka-900 dark:text-blue-400" />
                  <h2 className="font-bold text-sm text-slate-900 dark:text-white">Permanent Address</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Flat/House, Building, Street Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      {...register('permStreet')}
                      placeholder="e.g. #42, 3rd Cross, Indiranagar"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-saffron-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      City / District <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      {...register('permCity')}
                      placeholder="City or District"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-saffron-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      State <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      {...register('permState')}
                      placeholder="e.g. Karnataka"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-saffron-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Pincode <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      {...register('permZip')}
                      placeholder="6-digit PIN"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-saffron-500"
                    />
                  </div>
                </div>
              </div>

              {/* Current Address */}
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                  <div className="flex items-center gap-2">
                    <MapPin size={16} className="text-emerald-500" />
                    <h2 className="font-bold text-sm text-slate-900 dark:text-white">Current Address</h2>
                  </div>
                  <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 font-semibold cursor-pointer select-none">
                    <input
                      type="checkbox"
                      {...register('sameAsPermanent')}
                      className="w-4 h-4 rounded text-saffron-500 focus:ring-saffron-500"
                    />
                    <span>Same as permanent address</span>
                  </label>
                </div>

                {!sameAsPermanent && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Flat/House, Street Name
                      </label>
                      <input
                        type="text"
                        {...register('currStreet')}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-saffron-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        City / District
                      </label>
                      <input
                        type="text"
                        {...register('currCity')}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-saffron-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        State
                      </label>
                      <input
                        type="text"
                        {...register('currState')}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-saffron-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Pincode
                      </label>
                      <input
                        type="text"
                        {...register('currZip')}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-saffron-500"
                      />
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* STEP 3: Vehicle Class & RTO */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              className="space-y-6"
            >
              {/* Vehicle Classes */}
              <div className="space-y-3">
                <div className="border-b border-slate-100 dark:border-slate-800 pb-2">
                  <h2 className="font-bold text-sm text-slate-900 dark:text-white">
                    Select Vehicle Classes to Apply
                  </h2>
                  <p className="text-xs text-slate-500">Choose all vehicle categories you wish to operate.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <label className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-saffron-500 dark:hover:border-saffron-500 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      {...register('mcwog')}
                      className="mt-1 w-4 h-4 rounded text-saffron-500 focus:ring-saffron-500"
                    />
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Bike size={16} className="text-saffron-500" />
                        <span>MCWOG</span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">Motorcycle Without Gear (e.g. Scooter, Moped)</p>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-saffron-500 dark:hover:border-saffron-500 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      {...register('mcwg')}
                      className="mt-1 w-4 h-4 rounded text-saffron-500 focus:ring-saffron-500"
                    />
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Bike size={16} className="text-ashoka-900 dark:text-blue-400" />
                        <span>MCWG</span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">Motorcycle With Gear (e.g. Geared Bike)</p>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-saffron-500 dark:hover:border-saffron-500 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      {...register('lmv')}
                      className="mt-1 w-4 h-4 rounded text-saffron-500 focus:ring-saffron-500"
                    />
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Car size={16} className="text-emerald-500" />
                        <span>LMV</span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">Light Motor Vehicle (e.g. Car, Jeep, Small Van)</p>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-saffron-500 dark:hover:border-saffron-500 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      {...register('trans')}
                      className="mt-1 w-4 h-4 rounded text-saffron-500 focus:ring-saffron-500"
                    />
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Truck size={16} className="text-purple-500" />
                        <span>TRANSPORT</span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">Commercial Goods or Passenger Vehicle</p>
                    </div>
                  </label>
                </div>
              </div>

              {/* RTO Office Selection */}
              <div className="space-y-3 pt-2">
                <div className="border-b border-slate-100 dark:border-slate-800 pb-2">
                  <h2 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Building2 size={16} className="text-ashoka-900 dark:text-blue-400" />
                    <span>Designated Regional Transport Office (RTO)</span>
                  </h2>
                  <p className="text-xs text-slate-500">Select the local Kendra handling your verification.</p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Select RTO Office <span className="text-red-500">*</span>
                  </label>
                  <select
                    {...register('rtoOfficeId')}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-saffron-500"
                  >
                    <option value="">-- Choose RTO Center --</option>
                    {rtoOffices.map((o) => (
                      <option key={o._id} value={o._id}>
                        {o.name} ({o.district}, {o.state})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 4: Declaration */}
          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              className="space-y-4"
            >
              <div className="border-b border-slate-100 dark:border-slate-800 pb-2">
                <h2 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                  <ShieldCheck size={16} className="text-emerald-500" />
                  <span>Step 4: Official Declarations & Consent</span>
                </h2>
                <p className="text-xs text-slate-500">Review terms before initiating the document upload stage.</p>
              </div>

              <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-2.5">
                <p>
                  <strong>1. Physical Fitness:</strong> I declare that I am medically and physically fit to operate the selected classes of vehicles and do not suffer from any unmanaged impairment.
                </p>
                <p>
                  <strong>2. OCR Audit Consent:</strong> I hereby consent to automated text extraction and OCR comparison against my uploaded age and address documents.
                </p>
                <p>
                  <strong>3. Educational Demonstration:</strong> I acknowledge that this platform simulates Parivahan vehicle services for educational and hackathon demonstration purposes.
                </p>
              </div>

              <label className="flex items-start gap-2.5 text-xs font-bold text-slate-800 dark:text-slate-200 cursor-pointer pt-2 select-none">
                <input
                  type="checkbox"
                  {...register('declare')}
                  className="mt-0.5 w-4 h-4 rounded text-tricolor-green focus:ring-emerald-500"
                />
                <span>I solemnly declare that all particulars entered above are true to the best of my knowledge.</span>
              </label>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Form Footer Action Buttons */}
        <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-5 mt-6">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((prev) => prev - 1)}
              className="flex items-center gap-1.5 px-4 py-2.5 border border-slate-200 dark:border-slate-700 text-xs font-bold rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <ArrowLeft size={14} />
              <span>Previous</span>
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNextStep}
              className="flex items-center gap-1.5 px-6 py-2.5 text-xs font-bold rounded-xl text-white bg-saffron-500 hover:bg-saffron-600 transition-all shadow-sm"
            >
              <span>Next Step</span>
              <ArrowRight size={14} />
            </button>
          ) : (
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-2.5 text-xs font-bold rounded-xl text-white bg-tricolor-green hover:bg-emerald-700 shadow-md shadow-emerald-500/20 transition-all disabled:opacity-50"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Submitting Application...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={16} />
                  <span>Submit Application</span>
                </>
              )}
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default LLApplication;
