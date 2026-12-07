import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Sidebar } from '../components/common/Sidebar';
import { AdminTopBar } from '../components/common/AdminTopBar';
import { CertificateDiploma } from '../components/certificate/CertificateDiploma';
import { BlockchainRecordCard } from '../components/certificate/BlockchainRecordCard';
import { PublicQrCard } from '../components/certificate/PublicQrCard';
import { StatusBadge } from '../components/common/StatusBadge';
import { certificateService } from '../services/certificateService';
import { downloadCertificatePdf, triggerPrintCertificate } from '../utils/pdfExport';
import { Certificate } from '../types';
import {
  ArrowLeft,
  Download,
  Share2,
  ExternalLink,
  ShieldCheck,
  Award,
  Calendar,
  User,
  BookOpen,
  Building2,
  CheckCircle2,
  Printer,
  RefreshCw,
  Clock,
  Check,
} from 'lucide-react';

export const CertificateDetailsPage: React.FC = () => {
  const { certificates, selectedCertId, navigateTo, openBlockExplorer, showToast } = useApp();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [cert, setCert] = useState<Certificate | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  useEffect(() => {
    const loadCert = async () => {
      if (!selectedCertId) return;
      
      // Check in local cache first
      const cached = certificates.find((c) => c.id === selectedCertId || c.certificateId === selectedCertId);
      if (cached) {
        setCert(cached);
      } else {
        setIsLoading(true);
        try {
          const fromFirestore = await certificateService.getCertificateById(selectedCertId);
          if (fromFirestore) {
            setCert(fromFirestore);
          } else if (certificates.length > 0) {
            setCert(certificates[0]);
          }
        } catch {
          if (certificates.length > 0) setCert(certificates[0]);
        } finally {
          setIsLoading(false);
        }
      }
    };

    loadCert();
  }, [selectedCertId, certificates]);

  const activeCert = cert || certificates[0];

  const handlePrint = () => {
    triggerPrintCertificate('printable-certificate');
  };

  const handleDownloadPdf = async () => {
    if (!activeCert || isExportingPdf) return;
    setIsExportingPdf(true);
    showToast('Generating official PDF certificate...');
    try {
      await downloadCertificatePdf(activeCert, { elementId: 'printable-certificate' });
      showToast('PDF downloaded successfully!');
    } catch (err) {
      console.error('PDF generation error:', err);
      showToast('Failed to generate PDF. Please try the Print option.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleShareLink = () => {
    if (!activeCert) return;
    const url = `${window.location.origin}/?verify=${activeCert.id}`;
    navigator.clipboard.writeText(url);
    showToast('Public verification link copied to clipboard!');
  };

  if (isLoading || !activeCert) {
    return (
      <div className="min-h-screen bg-[#f8f9ff] flex items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-[#004ac6]">
          <RefreshCw className="w-5 h-5 animate-spin" />
          <span>Loading certificate details from Firestore...</span>
        </div>
      </div>
    );
  }

  const isPendingRegistration =
    activeCert.status === 'Pending Blockchain Registration' ||
    activeCert.status === 'PENDING' ||
    !activeCert.txHash ||
    activeCert.txHash === 'Pending';

  return (
    <div className="min-h-screen bg-[#f8f9ff] flex">
      {/* Desktop Sidebar */}
      <div className="hidden md:block w-[280px] shrink-0">
        <Sidebar />
      </div>

      {/* Mobile Drawer */}
      {mobileSidebarOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileSidebarOpen(false)}
          ></div>
          <div className="relative z-10 w-[280px] bg-[#eff4ff]">
            <Sidebar onCloseMobile={() => setMobileSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <AdminTopBar onOpenMobileSidebar={() => setMobileSidebarOpen(true)} />

        <main className="flex-1 p-4 sm:p-8 max-w-[1400px] w-full mx-auto space-y-6">
          {/* Breadcrumb & Navigation Back */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigateTo('certificates')}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#434655] hover:text-[#004ac6] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Certificates</span>
            </button>

            <div className="flex items-center gap-2">
              <span className="text-xs text-[#737686]">Status:</span>
              <StatusBadge status={activeCert.status} size="sm" />
            </div>
          </div>

          {/* Certificate Title Header */}
          <div className="bg-white p-6 rounded-2xl border border-[#c3c6d7] shadow-[0_2px_8px_rgba(0,0,0,0.02)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0b1c30] tracking-tight">
                  {activeCert.studentName}
                </h1>
                <span className="font-mono text-xs font-bold text-[#004ac6] bg-[#dbe1ff] px-2.5 py-1 rounded-md">
                  {activeCert.id}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#434655] mt-1">
                Program: <span className="font-semibold text-[#0b1c30]">{activeCert.course}</span> • Issued by {activeCert.institution}
              </p>
            </div>

            {/* Quick Actions Top */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={handlePrint}
                className="bg-white border border-[#c3c6d7] text-[#0b1c30] hover:bg-[#eff4ff] hover:border-[#004ac6] px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors shadow-sm"
              >
                <Printer className="w-4 h-4 text-[#004ac6]" />
                <span>Print</span>
              </button>

              <button
                onClick={handleDownloadPdf}
                disabled={isExportingPdf}
                className="bg-[#004ac6] text-white hover:bg-[#003ea8] px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors shadow-sm disabled:opacity-75"
              >
                {isExportingPdf ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                <span>{isExportingPdf ? 'Exporting...' : 'Download PDF'}</span>
              </button>

              <button
                onClick={handleShareLink}
                className="bg-[#eff4ff] border border-[#c3c6d7] text-[#004ac6] hover:bg-[#dbe1ff] px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors shadow-sm"
              >
                <Share2 className="w-4 h-4" />
                <span>Share Link</span>
              </button>
            </div>
          </div>

          {/* TWO COLUMN GRID: DIPLOMA VISUAL (LEFT) & METADATA PANELS (RIGHT) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT: Certificate Visual & Print Wrapper (7 Cols) */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-[#eff4ff]/60 p-4 sm:p-8 rounded-2xl border border-[#c3c6d7] flex justify-center shadow-inner">
                <CertificateDiploma
                  certificate={activeCert}
                  studentName={activeCert.studentName}
                  course={activeCert.course}
                  institution={activeCert.institution}
                  formattedDate={activeCert.formattedDate}
                  certificateId={activeCert.id}
                />
              </div>

              {/* Action Buttons Toolbar below certificate */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  onClick={handleDownloadPdf}
                  disabled={isExportingPdf}
                  className="bg-white border border-[#c3c6d7] hover:border-[#004ac6] p-3.5 rounded-xl text-xs font-semibold text-[#0b1c30] hover:bg-[#eff4ff] flex items-center justify-center gap-2 transition-colors shadow-sm disabled:opacity-75"
                >
                  {isExportingPdf ? (
                    <RefreshCw className="w-4 h-4 animate-spin text-[#004ac6]" />
                  ) : (
                    <Download className="w-4 h-4 text-[#004ac6]" />
                  )}
                  <span>{isExportingPdf ? 'Saving PDF...' : 'Download PDF'}</span>
                </button>

                <button
                  onClick={handlePrint}
                  className="bg-white border border-[#c3c6d7] hover:border-[#004ac6] p-3.5 rounded-xl text-xs font-semibold text-[#0b1c30] hover:bg-[#eff4ff] flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  <Printer className="w-4 h-4 text-[#004ac6]" />
                  <span>Print Diploma</span>
                </button>

                <button
                  onClick={handleShareLink}
                  className="bg-white border border-[#c3c6d7] hover:border-[#004ac6] p-3.5 rounded-xl text-xs font-semibold text-[#0b1c30] hover:bg-[#eff4ff] flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  <Share2 className="w-4 h-4 text-[#004ac6]" />
                  <span>Copy Verify URL</span>
                </button>
              </div>
            </div>

            {/* RIGHT: Metadata, Blockchain Card, and Public QR (5 Cols) */}
            <div className="lg:col-span-5 space-y-6">
              {/* Verification Status Banner */}
              <div
                className={`rounded-2xl p-5 flex items-center gap-4 border ${
                  isPendingRegistration
                    ? 'bg-[#fef3c7] border-[#fde68a]'
                    : 'bg-[#dcfce7] border-[#bbf7d0]'
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-xl text-white flex items-center justify-center shrink-0 shadow-sm ${
                    isPendingRegistration ? 'bg-[#d97706]' : 'bg-[#16a34a]'
                  }`}
                >
                  {isPendingRegistration ? <Clock className="w-7 h-7" /> : <ShieldCheck className="w-7 h-7" />}
                </div>
                <div>
                  <h4
                    className={`text-sm font-bold ${
                      isPendingRegistration ? 'text-[#92400e]' : 'text-[#166534]'
                    }`}
                  >
                    {isPendingRegistration
                      ? 'Firestore Verified • Pending Blockchain Registration'
                      : 'Authentic & Valid Certificate'}
                  </h4>
                  <p
                    className={`text-xs mt-0.5 ${
                      isPendingRegistration ? 'text-[#b45309]' : 'text-[#166534]'
                    }`}
                  >
                    {isPendingRegistration
                      ? 'Certificate is saved in Firestore database. Ethereum smart contract deployment will follow in Phase 2.'
                      : 'Anchored to Ethereum ledger. This credential matches official issuer records.'}
                  </p>
                </div>
              </div>

              {/* Certificate Details Table */}
              <div className="bg-white border border-[#c3c6d7] rounded-2xl overflow-hidden shadow-sm">
                <div className="px-6 py-4 bg-[#eff4ff] border-b border-[#c3c6d7]">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#0b1c30] flex items-center gap-2">
                    <Award className="w-4 h-4 text-[#004ac6]" />
                    Certificate Metadata
                  </h4>
                </div>

                <div className="p-6 divide-y divide-[#c3c6d7]/40 text-xs">
                  <div className="py-2.5 flex justify-between">
                    <span className="text-[#737686] font-medium">Certificate ID</span>
                    <span className="font-mono font-bold text-[#004ac6]">{activeCert.id}</span>
                  </div>

                  <div className="py-2.5 flex justify-between">
                    <span className="text-[#737686] font-medium">Recipient Student</span>
                    <span className="font-semibold text-[#0b1c30]">{activeCert.studentName}</span>
                  </div>

                  {activeCert.studentEmail && (
                    <div className="py-2.5 flex justify-between">
                      <span className="text-[#737686] font-medium">Student Email</span>
                      <span className="text-[#0b1c30]">{activeCert.studentEmail}</span>
                    </div>
                  )}

                  <div className="py-2.5 flex justify-between">
                    <span className="text-[#737686] font-medium">Course / Program</span>
                    <span className="font-semibold text-[#0b1c30] text-right">{activeCert.course}</span>
                  </div>

                  <div className="py-2.5 flex justify-between">
                    <span className="text-[#737686] font-medium">Issuing Institution</span>
                    <span className="font-semibold text-[#0b1c30]">{activeCert.institution}</span>
                  </div>

                  <div className="py-2.5 flex justify-between">
                    <span className="text-[#737686] font-medium">Completion Date</span>
                    <span className="text-[#0b1c30]">{activeCert.completionDate || activeCert.issueDate}</span>
                  </div>

                  <div className="py-2.5 flex justify-between">
                    <span className="text-[#737686] font-medium">Issue Date</span>
                    <span className="text-[#0b1c30]">{activeCert.formattedDate}</span>
                  </div>

                  <div className="py-2.5 flex justify-between items-center">
                    <span className="text-[#737686] font-medium">Status</span>
                    <StatusBadge status={activeCert.status} size="sm" />
                  </div>

                  {activeCert.grade && (
                    <div className="py-2.5 flex justify-between">
                      <span className="text-[#737686] font-medium">Grade / Honour</span>
                      <span className="font-bold text-[#16a34a]">{activeCert.grade}</span>
                    </div>
                  )}

                  {activeCert.description && (
                    <div className="pt-3">
                      <span className="block text-[#737686] font-medium mb-1">Competencies &amp; Description</span>
                      <p className="text-[11px] text-[#434655] bg-[#f8f9ff] p-3 rounded-lg border border-[#c3c6d7]/60">
                        {activeCert.description}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Blockchain Record Card */}
              <BlockchainRecordCard certificate={activeCert} />

              {/* Public QR Code Card */}
              <PublicQrCard certificate={activeCert} />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
