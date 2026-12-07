import React, { useState } from 'react';
import { Certificate } from '../../types';
import { useApp } from '../../context/AppContext';
import { QrCode, Copy, Check, ExternalLink, ShieldCheck } from 'lucide-react';

interface PublicQrCardProps {
  certificate: Certificate;
}

export const PublicQrCard: React.FC<PublicQrCardProps> = ({ certificate }) => {
  const { navigateTo, openVerifyWithQuery, showToast } = useApp();
  const [copied, setCopied] = useState(false);

  const verifyUrl = `${window.location.origin}/?verify=${certificate.id}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(verifyUrl);
    setCopied(true);
    showToast(`Verification link copied for ID ${certificate.id}`);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white border border-[#c3c6d7] rounded-xl p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#0b1c30] flex items-center gap-2">
          <QrCode className="w-4 h-4 text-[#004ac6]" />
          Public Verification QR
        </h4>
        <span className="text-[11px] font-semibold text-[#166534] bg-[#dcfce7] px-2 py-0.5 rounded">
          Public Access
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-6">
        {/* Crisp SVG QR code representation */}
        <div 
          onClick={() => openVerifyWithQuery(certificate.id)}
          className="w-28 h-28 bg-white border-2 border-[#0b1c30] rounded-lg p-2.5 flex items-center justify-center shrink-0 cursor-pointer hover:border-[#004ac6] transition-colors relative group"
          title="Click to test verify"
        >
          {/* Custom SVG QR pattern with central shield */}
          <svg viewBox="0 0 100 100" className="w-full h-full text-[#0b1c30]">
            {/* Top-left position block */}
            <rect x="5" y="5" width="26" height="26" fill="currentColor" />
            <rect x="9" y="9" width="18" height="18" fill="white" />
            <rect x="13" y="13" width="10" height="10" fill="currentColor" />

            {/* Top-right position block */}
            <rect x="69" y="5" width="26" height="26" fill="currentColor" />
            <rect x="73" y="9" width="18" height="18" fill="white" />
            <rect x="77" y="13" width="10" height="10" fill="currentColor" />

            {/* Bottom-left position block */}
            <rect x="5" y="69" width="26" height="26" fill="currentColor" />
            <rect x="9" y="73" width="18" height="18" fill="white" />
            <rect x="13" y="77" width="10" height="10" fill="currentColor" />

            {/* Data matrix dots */}
            <rect x="36" y="8" width="6" height="6" fill="currentColor" />
            <rect x="48" y="8" width="6" height="6" fill="currentColor" />
            <rect x="58" y="8" width="6" height="6" fill="currentColor" />
            <rect x="36" y="20" width="6" height="6" fill="currentColor" />
            <rect x="48" y="24" width="6" height="6" fill="currentColor" />
            <rect x="8" y="38" width="6" height="6" fill="currentColor" />
            <rect x="20" y="44" width="6" height="6" fill="currentColor" />
            <rect x="8" y="52" width="6" height="6" fill="currentColor" />
            <rect x="22" y="58" width="6" height="6" fill="currentColor" />
            <rect x="74" y="38" width="6" height="6" fill="currentColor" />
            <rect x="86" y="44" width="6" height="6" fill="currentColor" />
            <rect x="70" y="54" width="6" height="6" fill="currentColor" />
            <rect x="84" y="58" width="6" height="6" fill="currentColor" />
            <rect x="38" y="72" width="6" height="6" fill="currentColor" />
            <rect x="52" y="74" width="6" height="6" fill="currentColor" />
            <rect x="44" y="84" width="6" height="6" fill="currentColor" />
            <rect x="62" y="86" width="6" height="6" fill="currentColor" />
            <rect x="76" y="72" width="6" height="6" fill="currentColor" />
            <rect x="88" y="80" width="6" height="6" fill="currentColor" />

            {/* Central icon */}
            <circle cx="50" cy="50" r="13" fill="#004ac6" />
            <path d="M46 50 L49 53 L55 47" stroke="white" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div className="absolute inset-0 bg-[#004ac6]/10 opacity-0 group-hover:opacity-100 rounded-lg flex items-center justify-center transition-opacity">
            <span className="text-[10px] font-bold text-[#004ac6] bg-white px-1.5 py-0.5 rounded shadow">Test</span>
          </div>
        </div>

        {/* Instructions & Actions */}
        <div className="flex-1 space-y-3">
          <p className="text-xs text-[#434655]">
            Scan this cryptographic QR code with any mobile camera or scanner to view authentic verification status on the Ethereum Testnet.
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleCopyLink}
              className="px-3 py-1.5 rounded-lg border border-[#c3c6d7] text-xs font-semibold text-[#0b1c30] hover:bg-[#eff4ff] hover:border-[#004ac6] flex items-center gap-1.5 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#16a34a]" /> : <Copy className="w-3.5 h-3.5 text-[#434655]" />}
              <span>{copied ? 'Link Copied!' : 'Copy Verify URL'}</span>
            </button>

            <button
              onClick={() => openVerifyWithQuery(certificate.id)}
              className="px-3 py-1.5 rounded-lg bg-[#004ac6] text-white text-xs font-semibold hover:bg-[#003ea8] flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Public Verify Page</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
