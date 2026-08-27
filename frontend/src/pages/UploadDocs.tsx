import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Upload, FileCheck, ShieldAlert, Sparkles, CheckCircle2, ArrowLeft } from 'lucide-react';

const REQUIRED_DOCS = [
  { type: 'photo', label: 'Passport Size Photograph', accept: 'image/*' },
  { type: 'signature', label: 'Applicant Signature Scan', accept: 'image/*' },
  { type: 'age_proof', label: 'Age Proof (Aadhaar/PAN/Passport)', accept: 'image/*,application/pdf' },
  { type: 'address_proof', label: 'Address Proof (Utility Bill/Aadhaar)', accept: 'image/*,application/pdf' }
];

const UploadDocs: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [app, setApp] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [uploadingType, setUploadingType] = useState<string | null>(null);
  const [ocrResults, setOcrResults] = useState<Record<string, any>>({});
  const [errorMsg, setErrorMsg] = useState('');

  const fetchApplication = async () => {
    try {
      const res = await api.get(`/applications/${id}`);
      setApp(res.data);
      
      // Seed existing OCR data
      const existingOcr: Record<string, any> = {};
      res.data.documents.forEach((d: any) => {
        if (d.ocrExtracted) {
          existingOcr[d.type] = d.ocrExtracted;
        }
      });
      setOcrResults(existingOcr);
    } catch (err) {
      console.error('Error fetching application:', err);
      setErrorMsg('Failed to load application.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplication();
  }, [id]);

  const handleFileUpload = async (type: string, file: File) => {
    setUploadingType(type);
    setErrorMsg('');
    try {
      const formData = new FormData();
      formData.append('document', file);
      formData.append('docType', type);

      const res = await api.post(`/applications/${id}/documents`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      // Update app status and documents
      setApp((prev: any) => ({
        ...prev,
        documents: res.data.documents,
        status: res.data.status
      }));

      // Find if OCR results were returned
      const doc = res.data.documents.find((d: any) => d.type === type);
      if (doc?.ocrExtracted) {
        setOcrResults(prev => ({
          ...prev,
          [type]: doc.ocrExtracted
        }));
      }

    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'File upload failed. Format must be JPG/PNG/PDF.');
    } finally {
      setUploadingType(null);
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
    <div className="container mx-auto px-4 py-8 max-w-3xl min-h-screen space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => navigate('/dashboard')}
          className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 transition-colors"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white font-sans">
            Upload Documents
          </h2>
          <p className="text-xs text-slate-500">
            Application Number: {app?.applicationNumber} | Type: {app?.type}
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 text-xs font-semibold rounded-lg flex items-center gap-2">
          <ShieldAlert size={16} />
          {errorMsg}
        </div>
      )}

      {/* Upload Cards */}
      <div className="grid grid-cols-1 gap-6">
        {REQUIRED_DOCS.map(doc => {
          const uploadedDoc = app?.documents.find((d: any) => d.type === doc.type);
          const isUploaded = !!uploadedDoc;
          const ocr = ocrResults[doc.type];

          return (
            <div
              key={doc.type}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all duration-300 hover:border-slate-300 dark:hover:border-slate-700/60"
            >
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-slate-800 dark:text-slate-200">
                    {doc.label}
                  </span>
                  {isUploaded && (
                    <span className="inline-flex items-center gap-0.5 text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                      Uploaded
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400">Supported formats: JPG, JPEG, PNG, PDF (Max 5MB)</p>

                {/* Scanned OCR Result View Differentiator */}
                {isUploaded && ocr && (
                  <div className="mt-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-800/40 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
                        <Sparkles size={12} className="text-saffron-500" />
                        AI OCR Scan Report
                      </span>
                      <span className="text-[9px] font-mono bg-slate-200 dark:bg-slate-700/50 px-1.5 py-0.5 rounded text-slate-600 dark:text-slate-300">
                        Conf: {ocr.textConfidence}%
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-600 dark:text-slate-300 font-medium">
                      <div>Scanned Name: <strong className="text-slate-800 dark:text-slate-100">{ocr.extractedName || 'N/A'}</strong></div>
                      <div>Scanned DOB: <strong className="text-slate-800 dark:text-slate-100">{ocr.extractedDob || 'N/A'}</strong></div>
                    </div>

                    {ocr.warnings?.length > 0 ? (
                      <div className="space-y-1">
                        {ocr.warnings.map((w: string, wIdx: number) => (
                          <div key={wIdx} className="text-[9px] font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                            <ShieldAlert size={10} />
                            {w}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-[9px] font-bold text-emerald-500 flex items-center gap-1">
                        <CheckCircle2 size={10} />
                        Profile fields matched successfully.
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Upload Input Control */}
              <div className="flex items-center gap-3">
                {isUploaded && (
                  <a
                    href={uploadedDoc.url}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 rounded-xl"
                  >
                    View File
                  </a>
                )}
                <label className="cursor-pointer">
                  <input
                    type="file"
                    accept={doc.accept}
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.[0]) {
                        handleFileUpload(doc.type, e.target.files[0]);
                      }
                    }}
                    disabled={uploadingType === doc.type}
                  />
                  <span className="flex items-center gap-1.5 px-4 py-2 border border-transparent text-xs font-bold rounded-xl text-white bg-saffron-500 hover:bg-saffron-600 focus:outline-none shadow-sm transition-all disabled:opacity-50">
                    <Upload size={14} />
                    {uploadingType === doc.type ? 'Processing OCR...' : 'Upload'}
                  </span>
                </label>
              </div>
            </div>
          );
        })}
      </div>

      {/* Done Action */}
      <div className="flex justify-end pt-4">
        <button
          onClick={() => navigate('/dashboard')}
          className="px-6 py-2.5 bg-ashoka-900 hover:bg-ashoka-950 text-white rounded-xl text-xs font-bold shadow-md transition-all"
        >
          Confirm & Return to Dashboard
        </button>
      </div>
    </div>
  );
};

export default UploadDocs;
