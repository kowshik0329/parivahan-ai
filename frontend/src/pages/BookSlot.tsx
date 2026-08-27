import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Calendar, CheckCircle2, ShieldAlert, Clock, ArrowLeft } from 'lucide-react';

const BookSlot: React.FC = () => {
  const { id, testType } = useParams<{ id: string; testType: string }>();
  const navigate = useNavigate();
  const [app, setApp] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Date Picker - default to tomorrow
  const getTomorrowDateStr = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  const [selectedDate, setSelectedDate] = useState(getTomorrowDateStr());
  const [slots, setSlots] = useState<any[]>([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const fetchApplication = async () => {
    try {
      const res = await api.get(`/applications/${id}`);
      setApp(res.data);
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to load application details.');
    } finally {
      setLoading(false);
    }
  };

  const fetchSlots = async () => {
    if (!app || !selectedDate) return;
    try {
      const res = await api.get('/appointments/available-slots', {
        params: {
          rtoOfficeId: app.rtoOfficeId._id,
          date: selectedDate
        }
      });
      setSlots(res.data);
      setSelectedSlot(''); // reset
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to query available slots.');
    }
  };

  useEffect(() => {
    fetchApplication();
  }, [id]);

  useEffect(() => {
    if (app) {
      fetchSlots();
    }
  }, [app, selectedDate]);

  const handleBookSlot = async () => {
    if (!selectedSlot) return;
    setBooking(true);
    setErrorMsg('');
    try {
      await api.post('/appointments/book', {
        applicationId: id,
        date: selectedDate,
        timeSlot: selectedSlot,
        type: testType
      });
      setBookingSuccess(true);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to book slot.');
    } finally {
      setBooking(false);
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
    <div className="container mx-auto px-4 py-8 max-w-md min-h-screen space-y-6">
      {/* Header */}
      <div className="flex items-center gap-2 mb-2">
        <button
          onClick={() => navigate('/dashboard')}
          className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 transition-colors"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white font-sans">
            Book Test Slot
          </h2>
          <p className="text-xs text-slate-500">
            {testType === 'LL_test' ? 'Learner License Mock Exam' : 'Practical DL Road Driving Test'}
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 text-xs font-semibold rounded-lg flex items-center gap-2">
          <ShieldAlert size={16} />
          {errorMsg}
        </div>
      )}

      {bookingSuccess ? (
        /* Success Screen */
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-2xl shadow-xl text-center space-y-6 animate-in zoom-in-95 duration-200">
          <div className="mx-auto w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
            <CheckCircle2 size={32} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-950 dark:text-slate-100 font-sans">Slot Booked successfully!</h3>
            <p className="text-xs text-slate-500 mt-1">Check your dashboard to take or attend your exam.</p>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl text-xs space-y-2 text-left">
            <div className="flex justify-between"><span>RTO Center:</span><strong>{app?.rtoOfficeId?.name}</strong></div>
            <div className="flex justify-between"><span>Test Date:</span><strong>{new Date(selectedDate).toLocaleDateString()}</strong></div>
            <div className="flex justify-between"><span>Time Slot:</span><strong>{selectedSlot}</strong></div>
          </div>

          <button
            onClick={() => navigate('/dashboard')}
            className="w-full py-3 bg-ashoka-900 hover:bg-ashoka-950 text-white rounded-xl text-xs font-bold transition-all shadow-md"
          >
            Back to Dashboard
          </button>
        </div>
      ) : (
        /* Booking Selector Screen */
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-xl space-y-6">
          <div className="space-y-4">
            {/* RTO Center static info */}
            <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border dark:border-slate-800/80 text-xs">
              <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">RTO Office Location</span>
              <strong className="text-slate-800 dark:text-slate-200">{app?.rtoOfficeId?.name}</strong>
              <p className="text-slate-500 dark:text-slate-400 mt-0.5 leading-normal">{app?.rtoOfficeId?.address}</p>
            </div>

            {/* Date Selection */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1">
                <Calendar size={12} />
                Choose Test Date
              </label>
              <input
                type="date"
                min={getTomorrowDateStr()}
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-950 dark:text-slate-100 text-sm focus:outline-none focus:border-saffron-500"
              />
            </div>

            {/* Time Slot Selector */}
            <div className="space-y-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1">
                <Clock size={12} />
                Select Available Time Slot
              </label>
              <div className="space-y-3">
                {slots.map(s => {
                  const isSelected = selectedSlot === s.slot;
                  return (
                    <button
                      key={s.slot}
                      type="button"
                      disabled={!s.isAvailable}
                      onClick={() => setSelectedSlot(s.slot)}
                      className={`w-full p-4 rounded-xl border text-left flex justify-between items-center transition-all duration-200 ${
                        !s.isAvailable 
                          ? 'opacity-40 cursor-not-allowed bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-800 text-slate-400' 
                          : isSelected
                          ? 'border-saffron-500 bg-saffron-500/10 text-saffron-600 dark:text-saffron-400 ring-2 ring-saffron-500/35'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700/60 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      <div className="space-y-1">
                        <span className="text-xs font-bold block">{s.slot}</span>
                        <span className="text-[10px] text-slate-400 block font-semibold">
                          Remaining capacity: {s.remaining} / {s.capacity}
                        </span>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        s.isAvailable ? 'bg-emerald-500/10 text-emerald-600' : 'bg-red-500/10 text-red-600'
                      }`}>
                        {s.isAvailable ? 'Available' : 'Full'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Confirm Button */}
          <button
            onClick={handleBookSlot}
            disabled={booking || !selectedSlot}
            className="w-full py-3.5 bg-saffron-500 hover:bg-saffron-600 text-white rounded-xl text-xs font-bold shadow-md shadow-saffron-500/10 transition-all disabled:opacity-50"
          >
            {booking ? 'Reserving slot...' : 'Book Test Slot'}
          </button>
        </div>
      )}
    </div>
  );
};

export default BookSlot;
