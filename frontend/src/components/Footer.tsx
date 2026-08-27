import React from 'react';
import { useTranslation } from 'react-i18next';
import { ShieldCheck, Mail, Phone, MapPin } from 'lucide-react';

const Footer: React.FC = () => {
  const { t } = useTranslation();

  return (
    <footer className="w-full bg-slate-900 text-slate-400 border-t border-slate-800 transition-colors duration-300">
      {/* Top Footer Sections */}
      <div className="container mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Info Column */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-saffron-500 flex items-center justify-center font-bold text-white text-sm">
              eP
            </div>
            <span className="font-extrabold text-lg text-white leading-tight">
              e-Seva Parivahan
            </span>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            An educational/hackathon clone built to demonstrate advanced web engineering and modernized service flows for driving applications.
          </p>
          <div className="flex items-center gap-2 text-xs text-saffron-500 font-semibold mt-2">
            <ShieldCheck size={16} />
            Secure Cryptographic Blockchain Wallet Verification
          </div>
        </div>

        {/* Contact Links */}
        <div className="flex flex-col gap-3">
          <h4 className="text-white font-bold text-sm uppercase tracking-wider">Contact Info</h4>
          <ul className="text-sm flex flex-col gap-2.5">
            <li className="flex items-center gap-2">
              <Mail size={16} className="text-saffron-500" />
              support@esevaparivahan.org
            </li>
            <li className="flex items-center gap-2">
              <Phone size={16} className="text-saffron-500" />
              +91 80 2553 3525
            </li>
            <li className="flex items-center gap-2">
              <MapPin size={16} className="text-saffron-500" />
              Seva Kendra, Koramangala, Bengaluru Urban, Karnataka - 560034
            </li>
          </ul>
        </div>

        {/* Sitemap / Quicklinks */}
        <div className="flex flex-col gap-3">
          <h4 className="text-white font-bold text-sm uppercase tracking-wider">Project Scope</h4>
          <p className="text-xs leading-relaxed text-slate-400">
            This system simulates registrations, OTP verification, document upload, OCR scanners, mock test centers, test payment calculations, RTO officer scheduling, and tamper-proof blockchain registries.
          </p>
          <div className="text-xs text-slate-500 mt-2">
            Built using Node.js, Express, React, TailwindCSS, MongoDB Atlas, and Tesseract OCR.
          </div>
        </div>
      </div>

      {/* Mandatory Persistent Educational Disclaimer Banner */}
      <div className="w-full bg-slate-950 py-4 border-t border-slate-800 text-center">
        <div className="container mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs font-bold text-yellow-400 tracking-wide">
            ⚠ {t('disclaimer')}
          </p>
          <p className="text-[10px] text-slate-500">
            &copy; 2026 e-Seva Parivahan. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
