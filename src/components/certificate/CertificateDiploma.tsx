import React from 'react';
import { Certificate } from '../../types';
import { Award, ShieldCheck, GraduationCap, CheckCircle2 } from 'lucide-react';

interface CertificateDiplomaProps {
  certificate?: Partial<Certificate>;
  studentName?: string;
  course?: string;
  institution?: string;
  formattedDate?: string;
  certificateId?: string;
  compact?: boolean;
}

export const CertificateDiploma: React.FC<CertificateDiplomaProps> = ({
  certificate,
  studentName = 'Jane Doe',
  course = 'Blockchain Fundamentals',
  institution = 'Web3Bridge',
  formattedDate = 'August 26, 2026',
  certificateId = '0x...PreviewOnly',
  compact = false,
}) => {
  const displayStudent = certificate?.studentName || studentName;
  const displayCourse = certificate?.course || course;
  const displayInstitution = certificate?.institution || institution;
  const displayDate = certificate?.formattedDate || formattedDate;
  const displayId = certificate?.id || certificateId;

  return (
    <div
      id="printable-certificate"
      className={`cert-diploma-border bg-white text-center rounded-xl shadow-lg relative flex flex-col justify-between items-center transition-all ${
        compact ? 'p-6 sm:p-8 max-w-lg w-full min-h-[380px]' : 'p-8 sm:p-12 w-full max-w-2xl min-h-[480px]'
      }`}
    >
      {/* Inner fine border */}
      <div className="cert-diploma-inner absolute inset-2 sm:inset-3 pointer-events-none rounded-lg"></div>

      {/* Subtle Guilloche / Watermark Pattern */}
      <div 
        className="absolute inset-0 opacity-[0.035] pointer-events-none rounded-xl"
        style={{
          backgroundImage: `radial-gradient(#004ac6 1.5px, transparent 1.5px), radial-gradient(#0b1c30 1.5px, transparent 1.5px)`,
          backgroundSize: '24px 24px',
          backgroundPosition: '0 0, 12px 12px'
        }}
      ></div>

      {/* Top Banner & Header */}
      <div className="z-10 w-full flex flex-col items-center pt-2">
        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#eff4ff] border border-[#c3c6d7] flex items-center justify-center text-[#004ac6] mb-3 shadow-sm">
          <GraduationCap className="w-6 h-6 sm:w-7 sm:h-7" />
        </div>

        <h3 className="text-xs sm:text-sm font-extrabold text-[#004ac6] tracking-[0.25em] uppercase font-mono">
          Certificate of Completion
        </h3>
        <p className="text-xs text-[#737686] italic mt-1 font-serif">
          This is to certify that
        </p>
      </div>

      {/* Recipient & Course */}
      <div className="z-10 w-full py-4 sm:py-6">
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0b1c30] tracking-tight font-serif capitalize">
          {displayStudent || 'Student Name'}
        </h2>
        <div className="w-24 sm:w-32 h-0.5 bg-[#004ac6]/30 mx-auto my-3"></div>
        <p className="text-xs sm:text-sm text-[#434655] mb-1">
          has successfully completed the program
        </p>
        <h4 className="text-lg sm:text-xl font-bold text-[#004ac6] px-4">
          {displayCourse || 'Course Name'}
        </h4>
      </div>

      {/* Footer Info: Date, Seal, Institution */}
      <div className="z-10 w-full border-t border-[#c3c6d7]/70 pt-4 mt-2">
        <div className="flex justify-between items-end px-2 sm:px-6">
          {/* Issue Date */}
          <div className="text-left w-1/3">
            <p className="text-[11px] sm:text-xs font-semibold text-[#0b1c30]">{displayDate}</p>
            <p className="text-[9px] sm:text-[10px] font-bold text-[#737686] uppercase tracking-wider mt-0.5">Issue Date</p>
          </div>

          {/* Central Verified Seal Badge */}
          <div className="flex flex-col items-center w-1/3 group cursor-default">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-[#004ac6] rounded-full flex items-center justify-center text-white shadow-[0_0_15px_rgba(0,74,198,0.25)] border-2 border-white">
              <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="flex items-center gap-1 mt-1 text-[#166534] bg-[#dcfce7] px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold tracking-wider uppercase">
              <CheckCircle2 className="w-2.5 h-2.5" />
              <span>Verified</span>
            </div>
          </div>

          {/* Institution */}
          <div className="text-right w-1/3">
            <p className="text-[11px] sm:text-xs font-semibold text-[#0b1c30] truncate">{displayInstitution}</p>
            <p className="text-[9px] sm:text-[10px] font-bold text-[#737686] uppercase tracking-wider mt-0.5">Institution</p>
          </div>
        </div>

        {/* Certificate ID Monospace */}
        <div className="mt-4 pt-2 border-t border-[#c3c6d7]/30 flex items-center justify-between text-[10px] text-[#737686] px-2">
          <span className="font-mono">ID: {displayId}</span>
          <span className="text-[9px] uppercase font-semibold text-[#004ac6]">Ethereum Testnet Certified</span>
        </div>
      </div>
    </div>
  );
};
