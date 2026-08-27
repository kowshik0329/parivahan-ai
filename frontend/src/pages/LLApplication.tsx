import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import api from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, ArrowRight, ArrowLeft, ShieldAlert } from 'lucide-react';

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
      mcwg: false, // Motorcycle with gear
      mcwog: false, // Motorcycle without gear
      lmv: false, // Light Motor Vehicle
      trans: false, // Transport Vehicle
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
  React.useEffect(() => {
    if (sameAsPermanent) {
      setValue('currStreet', permStreet);
      setValue('currCity', permCity);
      setValue('currState', permState);
      setValue('currZip', permZip);
    }
  }, [sameAsPermanent, permStreet, permCity, permState, permZip, setValue]);

  // Seed list of RTO offices (usually fetched, but we can fetch them on load)
  const [rtoOffices, setRtoOffices] = useState<any[]>([]);
  React.useEffect(() => {
    const fetchRto = async () => {
      try {
        const res = await api.get('/rto-offices');
        setRtoOffices(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchRto();
  }, []);

  const handleNextStep = () => {
    // Validate fields per step before advancing
    if (step === 1) {
      const name = watch('name');
      const dob = watch('dob');
      const phone = watch('phone');
      if (!name || !dob || !phone) {
        setErrorMsg('Please enter all personal details.');
        return;
      }
    }
    if (step === 2) {
      const pStr = watch('permStreet');
      const pC = watch('permCity');
      const pSt = watch('permState');
      const pZ = watch('permZip');
      if (!pStr || !pC || !pSt || !pZ) {
        setErrorMsg('Please enter all permanent address details.');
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
        setErrorMsg('Please select at least one vehicle class.');
        return;
      }
      if (!rto) {
        setErrorMsg('Please select an RTO center.');
        return;
      }
    }
    setErrorMsg('');
    setStep(prev => prev + 1);
  };

  const onSubmit = async (data: any) => {
    if (!data.declare) {
      setErrorMsg('Please accept the declaration terms.');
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
      setErrorMsg(err.response?.data?.message || 'Failed to submit application.');
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl min-h-screen space-y-6">
      <div className="flex items-center gap-2 mb-2">
        <div className="p-2 bg-saffron-500/10 rounded-lg text-saffron-600">
          <FileText size={22} />
        </div>
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white font-sans">
            Learner's License Form
          </h2>
          <p className="text-xs text-slate-500">Apply for a new Learner's License (LL)</p>
        </div>
      </div>

      {/* Steps Indicator */}
      <div className="flex justify-between items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-sm text-xs font-bold text-slate-500">
        <span className={step >= 1 ? 'text-saffron-500' : ''}>1. Personal info</span>
        <span>&rarr;</span>
        <span className={step >= 2 ? 'text-saffron-500' : ''}>2. Address details</span>
        <span>&rarr;</span>
        <span className={step >= 3 ? 'text-saffron-500' : ''}>3. Vehicles & RTO</span>
        <span>&rarr;</span>
        <span className={step >= 4 ? 'text-saffron-500' : ''}>4. Declaration</span>
      </div>

      {errorMsg && (
        <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 text-xs font-semibold rounded-lg flex items-center gap-2">
          <ShieldAlert size={16} />
          {errorMsg}
        </div>
      )}

      {/* Multi-step form box */}
      <form onSubmit={handleSubmit(onSubmit)} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-xl space-y-6">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              className="space-y-4"
            >
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 border-b pb-2">Personal Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Full Name</label>
                  <input type="text" {...register('name')} className="w-full px-3 py-2 rounded-lg border dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none text-slate-950 dark:text-slate-100" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Date of Birth</label>
                  <input type="date" {...register('dob')} className="w-full px-3 py-2 rounded-lg border dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none text-slate-950 dark:text-slate-100" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Mobile Number</label>
                  <input type="text" {...register('phone')} className="w-full px-3 py-2 rounded-lg border dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none text-slate-950 dark:text-slate-100" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Email Address</label>
                  <input type="email" {...register('email')} className="w-full px-3 py-2 rounded-lg border dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none text-slate-950 dark:text-slate-100" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Blood Group</label>
                  <select {...register('bloodGroup')} className="w-full px-3 py-2 rounded-lg border dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none text-slate-950 dark:text-slate-100">
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              className="space-y-6"
            >
              {/* Permanent Address */}
              <div className="space-y-4">
                <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 border-b pb-2">Permanent Address</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Flat/House, Street Name</label>
                    <input type="text" {...register('permStreet')} className="w-full px-3 py-2 rounded-lg border dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none text-slate-950 dark:text-slate-100" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">City/District</label>
                    <input type="text" {...register('permCity')} className="w-full px-3 py-2 rounded-lg border dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none text-slate-950 dark:text-slate-100" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">State</label>
                    <input type="text" {...register('permState')} className="w-full px-3 py-2 rounded-lg border dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none text-slate-950 dark:text-slate-100" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Pincode</label>
                    <input type="text" {...register('permZip')} className="w-full px-3 py-2 rounded-lg border dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none text-slate-950 dark:text-slate-100" />
                  </div>
                </div>
              </div>

              {/* Current Address */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b pb-2">
                  <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">Current Address</h3>
                  <label className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold cursor-pointer">
                    <input type="checkbox" {...register('sameAsPermanent')} />
                    Same as permanent address
                  </label>
                </div>
                {!sameAsPermanent && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Flat/House, Street Name</label>
                      <input type="text" {...register('currStreet')} className="w-full px-3 py-2 rounded-lg border dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none text-slate-950 dark:text-slate-100" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">City/District</label>
                      <input type="text" {...register('currCity')} className="w-full px-3 py-2 rounded-lg border dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none text-slate-950 dark:text-slate-100" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">State</label>
                      <input type="text" {...register('currState')} className="w-full px-3 py-2 rounded-lg border dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none text-slate-950 dark:text-slate-100" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Pincode</label>
                      <input type="text" {...register('currZip')} className="w-full px-3 py-2 rounded-lg border dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none text-slate-950 dark:text-slate-100" />
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              className="space-y-6"
            >
              {/* Vehicle Classes */}
              <div className="space-y-3">
                <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 border-b pb-2">Vehicle Class Selection</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <label className="flex items-center gap-2 p-3 border dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer">
                    <input type="checkbox" {...register('mcwog')} />
                    <div>
                      <div className="font-bold text-slate-800 dark:text-slate-200">MCWOG</div>
                      <div className="text-[10px] text-slate-500">Motorcycle without gear (e.g. Scooter)</div>
                    </div>
                  </label>
                  <label className="flex items-center gap-2 p-3 border dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer">
                    <input type="checkbox" {...register('mcwg')} />
                    <div>
                      <div className="font-bold text-slate-800 dark:text-slate-200">MCWG</div>
                      <div className="text-[10px] text-slate-500">Motorcycle with gear (e.g. Bike)</div>
                    </div>
                  </label>
                  <label className="flex items-center gap-2 p-3 border dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer">
                    <input type="checkbox" {...register('lmv')} />
                    <div>
                      <div className="font-bold text-slate-800 dark:text-slate-200">LMV</div>
                      <div className="text-[10px] text-slate-500">Light Motor Vehicle (e.g. Car)</div>
                    </div>
                  </label>
                  <label className="flex items-center gap-2 p-3 border dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer">
                    <input type="checkbox" {...register('trans')} />
                    <div>
                      <div className="font-bold text-slate-800 dark:text-slate-200">TRANSPORT</div>
                      <div className="text-[10px] text-slate-500">Commercial Transport Vehicle</div>
                    </div>
                  </label>
                </div>
              </div>

              {/* RTO Office Selection */}
              <div className="space-y-3">
                <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 border-b pb-2">Assigned RTO Center</h3>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Select RTO Office</label>
                  <select {...register('rtoOfficeId')} className="w-full px-3 py-2 rounded-lg border dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none text-slate-950 dark:text-slate-100">
                    <option value="">-- Choose RTO Center --</option>
                    {rtoOffices.map(o => (
                      <option key={o._id} value={o._id}>{o.name} ({o.district}, {o.state})</option>
                    ))}
                  </select>
                </div>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              className="space-y-4"
            >
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 border-b pb-2">Declarations & Consent</h3>
              <p className="text-xs text-slate-500 leading-relaxed bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border dark:border-slate-800/80">
                1. I declare that I am physically fit to operate the select classes of vehicles.
                <br />
                2. I hereby consent to e-Seva Parivahan utilizing my mock profile credentials and Aadhaar mapping metrics to simulate the document verification audits.
                <br />
                3. I understand this is a mock hackathon software application. No real driving license will be issued by governmental authorities.
              </p>
              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer pt-2">
                <input type="checkbox" {...register('declare')} />
                I accept all terms and conditions
              </label>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Buttons Controls */}
        <div className="flex justify-between items-center border-t border-slate-100 dark:border-slate-800 pt-4 mt-6">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep(prev => prev - 1)}
              className="flex items-center gap-1.5 px-4 py-2 border dark:border-slate-800 text-xs font-bold rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <ArrowLeft size={14} />
              Previous
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNextStep}
              className="flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold rounded-xl text-white bg-saffron-500 hover:bg-saffron-600 shadow-sm"
            >
              Next Step
              <ArrowRight size={14} />
            </button>
          ) : (
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 text-xs font-bold rounded-xl text-white bg-tricolor-green hover:bg-emerald-700 shadow-md shadow-emerald-500/10 disabled:opacity-50"
            >
              {loading ? 'Submitting Form...' : 'Submit Application'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default LLApplication;
