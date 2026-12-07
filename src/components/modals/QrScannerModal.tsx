import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { X, QrCode, Camera, ShieldCheck, CheckCircle2, ArrowRight } from 'lucide-react';

export const QrScannerModal: React.FC = () => {
  const { isQrScannerOpen, setIsQrScannerOpen, openVerifyWithQuery, certificates } = useApp();
  const [isScanning, setIsScanning] = useState(true);

  if (!isQrScannerOpen) return null;

  const handleScanSample = (certId: string) => {
    setIsScanning(false);
    setTimeout(() => {
      setIsQrScannerOpen(false);
      openVerifyWithQuery(certId);
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl border border-[#c3c6d7] max-w-md w-full overflow-hidden flex flex-col shadow-2xl animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#c3c6d7] bg-[#eff4ff] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#004ac6] flex items-center justify-center text-white">
              <QrCode className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0b1c30]">QR Code Scanner</h3>
              <p className="text-[11px] text-[#434655]">Point camera or select sample to verify</p>
            </div>
          </div>
          <button
            onClick={() => setIsQrScannerOpen(false)}
            className="p-1.5 text-[#737686] hover:text-[#0b1c30] hover:bg-white rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Viewport simulation */}
        <div className="p-6 flex flex-col items-center">
          <div className="relative w-64 h-64 bg-[#0b1c30] rounded-2xl overflow-hidden flex items-center justify-center border-4 border-[#004ac6] shadow-inner mb-6">
            {/* Viewfinder Target lines */}
            <div className="absolute inset-4 border-2 border-white/40 rounded-xl pointer-events-none"></div>
            
            {/* Animated Laser Scanning Line */}
            {isScanning ? (
              <div className="absolute left-4 right-4 h-0.5 bg-[#004ac6] shadow-[0_0_12px_#2563eb] animate-bounce"></div>
            ) : (
              <div className="absolute inset-0 bg-[#16a34a]/30 flex items-center justify-center">
                <CheckCircle2 className="w-12 h-12 text-white animate-pulse" />
              </div>
            )}

            {/* Camera icon center */}
            <div className="text-white/60 flex flex-col items-center gap-2">
              <Camera className="w-10 h-10 animate-pulse" />
              <span className="text-[11px] font-medium tracking-wide">Scanning QR Code...</span>
            </div>
          </div>

          <p className="text-xs text-[#434655] text-center mb-4">
            Position the certificate QR code within the frame to verify automatically.
          </p>

          {/* Quick sample chips */}
          <div className="w-full bg-[#f8f9ff] p-3.5 rounded-xl border border-[#c3c6d7]">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-[#737686] mb-2 text-center">
              Or simulate scanning a registered certificate:
            </span>
            <div className="flex flex-col gap-1.5">
              {certificates.slice(0, 3).map((c) => (
                <button
                  key={c.id}
                  onClick={() => handleScanSample(c.id)}
                  className="w-full px-3 py-2 text-xs bg-white hover:bg-[#dbe1ff] hover:text-[#004ac6] border border-[#c3c6d7] rounded-lg flex items-center justify-between font-medium transition-colors"
                >
                  <span className="font-mono font-bold text-[#004ac6]">{c.id}</span>
                  <span className="text-[#0b1c30] truncate max-w-[160px]">{c.studentName}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#737686]" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-[#c3c6d7] bg-[#f8f9ff] flex justify-end">
          <button
            onClick={() => setIsQrScannerOpen(false)}
            className="px-4 py-2 rounded-lg border border-[#c3c6d7] text-xs font-semibold text-[#434655] hover:bg-white transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
