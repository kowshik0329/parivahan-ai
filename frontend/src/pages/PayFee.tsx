import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { CreditCard, ShieldCheck, CheckCircle2, ShieldAlert, FileDown, ArrowLeft } from 'lucide-react';

const PayFee: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [app, setApp] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [paymentObj, setPaymentObj] = useState<any>(null);
  
  const [errorMsg, setErrorMsg] = useState('');
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [receiptUrl, setReceiptUrl] = useState('');

  const fetchApplication = async () => {
    try {
      const res = await api.get(`/applications/${id}`);
      setApp(res.data);
      
      // Calculate fee
      const feeAmount = res.data.type === 'LL' ? 200 : 500;
      
      // Initialize mock order on backend
      const orderRes = await api.post('/payments/create-order', {
        applicationId: id,
        amount: feeAmount,
        purpose: `${res.data.type}_FEE`
      });
      setPaymentObj(orderRes.data.payment);
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to load payment invoice.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplication();
  }, [id]);

  const handleSimulatePayment = async (status: 'success' | 'failed') => {
    if (!paymentObj) return;
    setPaying(true);
    setErrorMsg('');
    try {
      const res = await api.post('/payments/verify', {
        paymentId: paymentObj._id,
        simulateStatus: status
      });

      if (res.data.payment.status === 'success') {
        setPaymentSuccess(true);
        setReceiptUrl(res.data.payment.receiptUrl);
      } else {
        setErrorMsg('Payment transaction failed. Please retry.');
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Payment verification failed.');
    } finally {
      setPaying(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0b0f19]">
        <div className="w-8 h-8 border-4 border-saffron-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const feeAmount = app?.type === 'LL' ? 200 : 500;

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
            Secure Fee Payment
          </h2>
          <p className="text-xs text-slate-500">Hackathon Payment Gateway Simulation</p>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 text-xs font-semibold rounded-lg flex items-center gap-2">
          <ShieldAlert size={16} />
          {errorMsg}
        </div>
      )}

      {paymentSuccess ? (
        /* Success Screen */
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-2xl shadow-xl text-center space-y-6 animate-in zoom-in-95 duration-200">
          <div className="mx-auto w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
            <CheckCircle2 size={32} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-950 dark:text-slate-100">Payment Successful!</h3>
            <p className="text-xs text-slate-500 mt-1">Transaction ID: {paymentObj?.gatewayTxnId || 'pay_txn_mock_xxxx'}</p>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl text-xs space-y-2 text-left">
            <div className="flex justify-between"><span>Application:</span><strong>{app?.applicationNumber}</strong></div>
            <div className="flex justify-between"><span>Service Fee:</span><strong>INR {feeAmount}.00</strong></div>
            <div className="flex justify-between"><span>Gateway Status:</span><strong className="text-emerald-500">PAID</strong></div>
          </div>

          <div className="flex flex-col gap-3 pt-2">
            {receiptUrl && (
              <a
                href={receiptUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full flex items-center justify-center gap-1.5 py-3 bg-tricolor-green hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-500/10 transition-all"
              >
                <FileDown size={14} />
                Download Payment Receipt
              </a>
            )}
            <button
              onClick={() => navigate('/dashboard')}
              className="w-full py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition-all"
            >
              Back to Citizen Dashboard
            </button>
          </div>
        </div>
      ) : (
        /* Checkout Screen */
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-xl space-y-6">
          <div className="border-b dark:border-slate-800 pb-4">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Billing Invoice</span>
            <div className="flex justify-between items-center mt-1">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                {app?.type === 'LL' ? "Learner's License Fee" : 'Driving License Fee'}
              </h3>
              <span className="text-lg font-extrabold text-ashoka-900 dark:text-saffron-500">INR {feeAmount}.00</span>
            </div>
            <p className="text-[10px] text-slate-500 mt-1">Application Number: {app?.applicationNumber}</p>
          </div>

          {/* Test Card Form Container */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <CreditCard size={14} />
              Simulated Card Details
            </h4>
            <div className="space-y-3 p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border dark:border-slate-800/80 text-xs">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-slate-400 font-semibold">Cardholder Name</span>
                <input type="text" readOnly value={app?.personalDetails?.name} className="bg-transparent border-none p-0 focus:ring-0 font-bold text-slate-800 dark:text-slate-200 focus:outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4 pt-2 border-t dark:border-slate-800">
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] text-slate-400 font-semibold">Card Number</span>
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-200">•••• •••• •••• 4242</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] text-slate-400 font-semibold">Expiry Date</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">12 / 2030</span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Trigger Buttons */}
          <div className="flex flex-col gap-3 border-t dark:border-slate-800 pt-4">
            <button
              onClick={() => handleSimulatePayment('success')}
              disabled={paying}
              className="w-full py-3 bg-saffron-500 hover:bg-saffron-600 text-white rounded-xl text-xs font-bold shadow-md shadow-saffron-500/10 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              <ShieldCheck size={14} />
              {paying ? 'Processing simulation...' : 'Pay Success (Simulation)'}
            </button>
            <button
              onClick={() => handleSimulatePayment('failed')}
              disabled={paying}
              className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md shadow-red-500/10 transition-all disabled:opacity-50"
            >
              Simulate Payment Failure
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PayFee;
