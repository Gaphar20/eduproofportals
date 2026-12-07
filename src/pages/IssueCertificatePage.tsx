import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Sidebar } from '../components/common/Sidebar';
import { AdminTopBar } from '../components/common/AdminTopBar';
import { CertificateDiploma } from '../components/certificate/CertificateDiploma';
import { storageService } from '../services/storageService';
import { downloadCertificatePdf } from '../utils/pdfExport';
import {
  Award,
  Calendar,
  User,
  Mail,
  BookOpen,
  FileText,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
  Upload,
  AlertCircle,
  Clock,
  Download,
  Wallet,
  ExternalLink,
  RotateCcw,
} from 'lucide-react';
import { Certificate } from '../types';

export const IssueCertificatePage: React.FC = () => {
  const {
    institution,
    issueCertificate,
    registerCertificateOnChain,
    openBlockExplorer,
    navigateTo,
    showToast,
    walletAddress,
    isWalletConnected,
    isSepolia,
    isConnectingWallet,
    connectWallet,
    switchToSepolia,
  } = useApp();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  // Form State
  const [studentName, setStudentName] = useState('Jane Doe');
  const [studentEmail, setStudentEmail] = useState('jane.doe@example.com');
  const [course, setCourse] = useState('Web3 & Smart Contract Engineering');
  const [issueDate, setIssueDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [completionDate, setCompletionDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [grade, setGrade] = useState('Distinction');
  const [description, setDescription] = useState(
    'Demonstrated exceptional competence in Solidity smart contract development, DeFi protocol mechanisms, and decentralized application architecture.'
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Flow State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStep, setSubmitStep] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [issuedCert, setIssuedCert] = useState<Certificate | null>(null);
  const [blockchainError, setBlockchainError] = useState<string | null>(null);
  const [isRetryingBlockchain, setIsRetryingBlockchain] = useState(false);

  const handlePreFillSample = (name: string, courseName: string, gradeStr: string) => {
    setStudentName(name);
    setStudentEmail(`${name.toLowerCase().replace(' ', '.')}@example.com`);
    setCourse(courseName);
    setGrade(gradeStr);
    setDescription(`Completion of advanced curriculum in ${courseName} with ${gradeStr} evaluation.`);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      showToast(`Selected file: ${e.target.files[0].name}`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setBlockchainError(null);

    // 1. Validation
    if (!studentName.trim()) {
      setErrorMessage('Student name is required');
      return;
    }
    if (!course.trim()) {
      setErrorMessage('Course name is required');
      return;
    }

    setIsSubmitting(true);
    setSubmitStep('1/4: Generating unique Certificate ID & SHA-256 hash...');

    try {
      let fileUrl = '';
      if (selectedFile) {
        setSubmitStep('Uploading certificate asset to Firebase Storage...');
        try {
          fileUrl = await storageService.uploadCertificateFile(selectedFile, `TEMP_${Date.now()}`);
        } catch {
          // Optional asset upload
        }
      }

      setSubmitStep('2/4: Saving certificate record to Firebase Firestore...');

      // 2 & 3: Create and save certificate to Firebase Firestore
      const newCert = await issueCertificate({
        studentName: studentName.trim(),
        studentEmail: studentEmail.trim(),
        course: course.trim(),
        institution: institution.name,
        issueDate,
        completionDate: completionDate || issueDate,
        grade: grade.trim(),
        description: description.trim(),
        fileUrl,
      });

      setSubmitStep('3/4: Requesting Ethereum Sepolia wallet connection & signature...');

      // 4, 5, 6, 7, 8, 9, 10: Call EduProof smart contract issueCertificate on Sepolia
      const onChainResult = await registerCertificateOnChain(newCert);

      if (onChainResult.success) {
        setSubmitStep('4/4: Certificate Verified on Ethereum Sepolia!');
        setIssuedCert(onChainResult.certificate);
        setBlockchainError(null);
      } else {
        setSubmitStep('Saved in Firebase (Smart Contract registration pending retry)');
        setIssuedCert(onChainResult.certificate);
        setBlockchainError(
          onChainResult.error || 'Blockchain transaction was not confirmed on Ethereum Sepolia.'
        );
      }

      setIsSubmitting(false);
    } catch (err: any) {
      setIsSubmitting(false);
      setErrorMessage(err.message || 'Failed to issue certificate.');
    }
  };

  const handleRetryBlockchain = async () => {
    if (!issuedCert) return;
    setIsRetryingBlockchain(true);
    setBlockchainError(null);
    try {
      const result = await registerCertificateOnChain(issuedCert);
      if (result.success) {
        setIssuedCert(result.certificate);
        showToast('Certificate successfully registered on Ethereum Sepolia!');
      } else {
        setBlockchainError(result.error || 'Smart contract registration failed. Please retry.');
      }
    } catch (err: any) {
      setBlockchainError(err.message || 'Smart contract retry failed.');
    } finally {
      setIsRetryingBlockchain(false);
    }
  };

  const formattedDate = new Date(issueDate).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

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

        <main className="flex-1 p-4 sm:p-8 max-w-[1400px] w-full mx-auto space-y-8">
          {/* Header */}
          <div className="bg-white p-6 rounded-2xl border border-[#c3c6d7] shadow-[0_2px_8px_rgba(0,0,0,0.02)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0b1c30] tracking-tight">
                  Issue New Certificate
                </h1>
                <span className="text-xs font-semibold bg-[#dbe1ff] text-[#003ea8] px-2.5 py-0.5 rounded-full">
                  Ethereum Sepolia Live
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#434655] mt-1">
                Enter recipient details below. Credentials are saved to Firebase and registered immutably on the EduProof smart contract.
              </p>
            </div>

            {/* Quick Sample Presets */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#737686] hidden lg:inline">Quick Fill:</span>
              <button
                type="button"
                onClick={() => handlePreFillSample('Abdulgafar Idris', 'Web3 Development', 'Distinction')}
                className="text-xs bg-[#eff4ff] hover:bg-[#dbe1ff] text-[#004ac6] px-2.5 py-1.5 rounded-lg font-medium transition-colors"
              >
                Web3 Dev
              </button>
              <button
                type="button"
                onClick={() => handlePreFillSample('Fatima Musa', 'Blockchain Fundamentals', 'Excellence')}
                className="text-xs bg-[#eff4ff] hover:bg-[#dbe1ff] text-[#004ac6] px-2.5 py-1.5 rounded-lg font-medium transition-colors"
              >
                Fundamentals
              </button>
            </div>
          </div>

          {/* Blockchain Status Banner */}
          <div className="bg-[#eff4ff] border border-[#c3c6d7] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${isWalletConnected && isSepolia ? 'bg-[#16a34a] animate-pulse' : 'bg-[#eab308]'}`}></div>
              <div>
                <span className="font-bold text-[#0b1c30]">Blockchain Network Status: </span>
                <span className="text-[#434655]">
                  {isWalletConnected ? (
                    isSepolia ? (
                      `Connected to Ethereum Sepolia (${walletAddress?.slice(0, 6)}...${walletAddress?.slice(-4)})`
                    ) : (
                      'Connected to wrong network. Ethereum Sepolia required.'
                    )
                  ) : (
                    'Browser wallet not connected. You will be prompted to connect during submission.'
                  )}
                </span>
              </div>
            </div>

            {!isWalletConnected ? (
              <button
                onClick={connectWallet}
                disabled={isConnectingWallet}
                className="bg-[#004ac6] text-white px-3.5 py-1.5 rounded-lg font-bold uppercase tracking-wider text-[11px] hover:bg-[#003ea8] transition-colors whitespace-nowrap"
              >
                {isConnectingWallet ? 'Connecting...' : 'Connect Wallet'}
              </button>
            ) : !isSepolia ? (
              <button
                onClick={switchToSepolia}
                className="bg-[#dc2626] text-white px-3.5 py-1.5 rounded-lg font-bold uppercase tracking-wider text-[11px] hover:bg-[#b91c1c] transition-colors whitespace-nowrap"
              >
                Switch to Sepolia
              </button>
            ) : (
              <span className="text-[#166534] font-semibold flex items-center gap-1 bg-[#dcfce7] px-2 py-1 rounded">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Ready for Smart Contract</span>
              </span>
            )}
          </div>

          {/* Error notification */}
          {errorMessage && (
            <div className="p-4 bg-[#fef2f2] border border-[#fecaca] rounded-2xl flex items-start gap-3 text-sm text-[#b91c1c]">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Certificate Creation Failed</p>
                <p className="text-xs mt-0.5 text-[#991b1b]">{errorMessage}</p>
              </div>
            </div>
          )}

          {/* TWO COLUMN WORKSPACE: FORM (LEFT) & LIVE DIPLOMA PREVIEW (RIGHT) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT FORM (5 Cols) */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-[#c3c6d7] p-6 sm:p-8 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
              <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#c3c6d7]/60">
                <h3 className="text-sm font-bold text-[#0b1c30] uppercase tracking-wider flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#004ac6]" />
                  Certificate Details
                </h3>
                <span className="text-[11px] text-[#166534] font-medium bg-[#dcfce7] px-2 py-0.5 rounded">
                  Live Sync
                </span>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Student Full Name */}
                <div>
                  <label className="block text-xs font-semibold text-[#0b1c30] uppercase tracking-wider mb-1.5">
                    Student Full Name *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#737686] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="e.g. Jane Doe"
                      className="w-full pl-10 pr-4 py-2.5 bg-[#f8f9ff] border border-[#c3c6d7] rounded-xl text-sm text-[#0b1c30] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#004ac6]"
                    />
                  </div>
                </div>

                {/* Student Email */}
                <div>
                  <label className="block text-xs font-semibold text-[#0b1c30] uppercase tracking-wider mb-1.5">
                    Student Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#737686] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={studentEmail}
                      onChange={(e) => setStudentEmail(e.target.value)}
                      placeholder="student@example.com"
                      className="w-full pl-10 pr-4 py-2.5 bg-[#f8f9ff] border border-[#c3c6d7] rounded-xl text-sm text-[#0b1c30] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#004ac6]"
                    />
                  </div>
                </div>

                {/* Course Name */}
                <div>
                  <label className="block text-xs font-semibold text-[#0b1c30] uppercase tracking-wider mb-1.5">
                    Course / Degree Program *
                  </label>
                  <div className="relative">
                    <BookOpen className="w-4 h-4 text-[#737686] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={course}
                      onChange={(e) => setCourse(e.target.value)}
                      placeholder="e.g. Master of Computer Science"
                      className="w-full pl-10 pr-4 py-2.5 bg-[#f8f9ff] border border-[#c3c6d7] rounded-xl text-sm text-[#0b1c30] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#004ac6]"
                    />
                  </div>
                </div>

                {/* Issue Date & Grade */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#0b1c30] uppercase tracking-wider mb-1.5">
                      Issue Date *
                    </label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 text-[#737686] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="date"
                        required
                        value={issueDate}
                        onChange={(e) => {
                          setIssueDate(e.target.value);
                          if (!completionDate) setCompletionDate(e.target.value);
                        }}
                        className="w-full pl-10 pr-3 py-2.5 bg-[#f8f9ff] border border-[#c3c6d7] rounded-xl text-xs text-[#0b1c30] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#004ac6]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0b1c30] uppercase tracking-wider mb-1.5">
                      Distinction / Grade
                    </label>
                    <input
                      type="text"
                      value={grade}
                      onChange={(e) => setGrade(e.target.value)}
                      placeholder="e.g. Distinction"
                      className="w-full px-4 py-2.5 bg-[#f8f9ff] border border-[#c3c6d7] rounded-xl text-sm text-[#0b1c30] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#004ac6]"
                    />
                  </div>
                </div>

                {/* Achievement Description */}
                <div>
                  <label className="block text-xs font-semibold text-[#0b1c30] uppercase tracking-wider mb-1.5">
                    Achievement Notes / Competencies
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Brief description of verified curriculum or achievements..."
                    className="w-full p-3 bg-[#f8f9ff] border border-[#c3c6d7] rounded-xl text-xs text-[#0b1c30] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#004ac6]"
                  ></textarea>
                </div>

                {/* Optional Certificate Document Upload (Firebase Storage) */}
                <div>
                  <label className="block text-xs font-semibold text-[#0b1c30] uppercase tracking-wider mb-1.5">
                    Optional Certificate Attachment (PDF / Image)
                  </label>
                  <div className="border border-dashed border-[#c3c6d7] rounded-xl p-3 bg-[#f8f9ff] hover:bg-white transition-colors text-center cursor-pointer">
                    <label className="cursor-pointer flex flex-col items-center justify-center gap-1">
                      <Upload className="w-4 h-4 text-[#004ac6]" />
                      <span className="text-xs text-[#434655]">
                        {selectedFile ? (
                          <span className="font-semibold text-[#004ac6]">{selectedFile.name}</span>
                        ) : (
                          'Upload credential document or PDF (Optional)'
                        )}
                      </span>
                      <input
                        type="file"
                        accept=".pdf,image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {/* Submit Action */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`w-full bg-[#004ac6] text-white py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-[#003ea8] transition-all shadow-md flex items-center justify-center gap-2 ${
                      isSubmitting ? 'opacity-75 cursor-wait' : ''
                    }`}
                  >
                    {isSubmitting ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Processing Issuance...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        <span>Issue on Ethereum Sepolia</span>
                      </>
                    )}
                  </button>

                  {isSubmitting && (
                    <div className="mt-3 p-3 bg-[#eff4ff] border border-[#c3c6d7] rounded-xl text-center text-xs text-[#004ac6] font-mono animate-pulse">
                      {submitStep}
                    </div>
                  )}
                </div>
              </form>
            </div>

            {/* RIGHT DIPLOMA PREVIEW (7 Cols) */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#434655]">
                    Live Diploma Rendering
                  </span>
                  <span className="text-[10px] text-[#737686]">(WYSIWYG)</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-[#166534] bg-[#dcfce7] px-2.5 py-1 rounded-full font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Ready to Issue</span>
                </div>
              </div>

              {/* Dynamic Live Certificate */}
              <div className="bg-[#eff4ff]/60 p-4 sm:p-8 rounded-2xl border border-[#c3c6d7] flex justify-center shadow-inner">
                <CertificateDiploma
                  studentName={studentName || 'Student Name'}
                  course={course || 'Course Name'}
                  institution={institution.name}
                  formattedDate={formattedDate}
                  certificateId="EDU-2026-PREVIEW"
                />
              </div>

              {/* Information Footnote */}
              <div className="p-4 bg-white rounded-xl border border-[#c3c6d7] text-xs text-[#434655] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#004ac6]" />
                  <span>Smart Contract: <strong className="text-[#0b1c30] font-mono">0x0661...a687</strong></span>
                </span>
                <span className="text-[#004ac6] flex items-center gap-1.5 font-medium">
                  <span>Network: Ethereum Sepolia</span>
                </span>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* ISSUANCE RESULT MODAL */}
      {issuedCert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-[#c3c6d7] max-w-lg w-full p-6 sm:p-8 shadow-2xl animate-in zoom-in-95 duration-200 text-center">
            {issuedCert.status === 'Verified' || issuedCert.status === 'VALID' ? (
              <>
                <div className="w-16 h-16 bg-[#dcfce7] text-[#166534] rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-[#bbf7d0]">
                  <CheckCircle2 className="w-8 h-8" />
                </div>

                <h3 className="text-2xl font-bold text-[#0b1c30] mb-2">
                  Certificate Verified on Ethereum!
                </h3>
                <p className="text-xs sm:text-sm text-[#434655] mb-6">
                  Certificate has been securely registered in Firebase and confirmed on the Ethereum Sepolia EduProof smart contract.
                </p>
              </>
            ) : (
              <>
                <div className="w-16 h-16 bg-[#fef3c7] text-[#b45309] rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-[#fde68a]">
                  <AlertCircle className="w-8 h-8" />
                </div>

                <h3 className="text-2xl font-bold text-[#0b1c30] mb-2">
                  Certificate Saved to Firebase
                </h3>
                <p className="text-xs sm:text-sm text-[#434655] mb-4">
                  The certificate is recorded in Firebase Firestore, but smart contract registration on Ethereum Sepolia failed or was cancelled.
                </p>

                {blockchainError && (
                  <div className="p-3 bg-[#fef2f2] border border-[#fecaca] rounded-xl text-left text-xs text-[#b91c1c] mb-4">
                    <p className="font-semibold mb-0.5">Blockchain Error:</p>
                    <p>{blockchainError}</p>
                  </div>
                )}
              </>
            )}

            <div className="bg-[#f8f9ff] p-4 rounded-xl border border-[#c3c6d7] text-left text-xs space-y-2 mb-6 font-mono">
              <div className="flex justify-between">
                <span className="text-[#737686]">Certificate ID:</span>
                <span className="font-bold text-[#004ac6]">{issuedCert.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#737686]">Recipient:</span>
                <span className="text-[#0b1c30]">{issuedCert.studentName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#737686]">Course:</span>
                <span className="text-[#0b1c30] truncate max-w-[200px]">{issuedCert.course}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-[#c3c6d7]/50">
                <span className="text-[#737686]">SHA-256 Hash:</span>
                <span className="text-[#004ac6] truncate max-w-[180px]">{issuedCert.certificateHash}</span>
              </div>

              {issuedCert.txHash && issuedCert.txHash !== 'Pending' ? (
                <div className="flex justify-between items-center pt-1">
                  <span className="text-[#737686]">Transaction:</span>
                  <button
                    onClick={() => openBlockExplorer(issuedCert.txHash)}
                    className="text-[#004ac6] hover:underline truncate max-w-[180px] flex items-center gap-1"
                  >
                    <span>{issuedCert.txHash.slice(0, 10)}...{issuedCert.txHash.slice(-6)}</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              ) : null}

              {issuedCert.issuerWallet && (
                <div className="flex justify-between items-center pt-1">
                  <span className="text-[#737686]">Issuer Wallet:</span>
                  <span className="text-[#0b1c30] truncate max-w-[180px]">{issuedCert.issuerWallet}</span>
                </div>
              )}

              <div className="flex justify-between items-center pt-1">
                <span className="text-[#737686]">Status:</span>
                <span
                  className={`font-sans font-semibold text-[11px] px-2 py-0.5 rounded ${
                    issuedCert.status === 'Verified' || issuedCert.status === 'VALID'
                      ? 'bg-[#dcfce7] text-[#166534]'
                      : 'bg-[#fee2e2] text-[#991b1b]'
                  }`}
                >
                  {issuedCert.status === 'Verified' || issuedCert.status === 'VALID'
                    ? 'Verified on Ethereum'
                    : 'Blockchain Registration Failed'}
                </span>
              </div>
            </div>

            {/* Retry Button if failed */}
            {issuedCert.status !== 'Verified' && issuedCert.status !== 'VALID' && (
              <div className="mb-4">
                <button
                  onClick={handleRetryBlockchain}
                  disabled={isRetryingBlockchain}
                  className="w-full bg-[#b45309] hover:bg-[#92400e] text-white py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors shadow-sm flex items-center justify-center gap-2"
                >
                  <RotateCcw className={`w-4 h-4 ${isRetryingBlockchain ? 'animate-spin' : ''}`} />
                  <span>{isRetryingBlockchain ? 'Confirming on Sepolia...' : 'Retry Smart Contract Registration'}</span>
                </button>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 mb-3">
              <button
                onClick={async () => {
                  if (isExportingPdf) return;
                  setIsExportingPdf(true);
                  showToast('Generating official PDF certificate...');
                  try {
                    await downloadCertificatePdf(issuedCert, {
                      elementId: 'printable-certificate',
                      studentName: issuedCert.studentName,
                      certificateId: issuedCert.id,
                    });
                    showToast('PDF downloaded successfully!');
                  } catch {
                    showToast('Failed to download PDF');
                  } finally {
                    setIsExportingPdf(false);
                  }
                }}
                disabled={isExportingPdf}
                className="flex-1 bg-[#004ac6] text-white py-3 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-[#003ea8] transition-colors shadow-sm flex items-center justify-center gap-2 disabled:opacity-75"
              >
                {isExportingPdf ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                <span>{isExportingPdf ? 'Exporting PDF...' : 'Download PDF Certificate'}</span>
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => {
                  const id = issuedCert.id;
                  setIssuedCert(null);
                  navigateTo('certificate-details', id);
                }}
                className="flex-1 bg-[#eff4ff] text-[#004ac6] hover:bg-[#dbe1ff] border border-[#c3c6d7] py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5"
              >
                <span>View Full Details</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  setIssuedCert(null);
                  setStudentName('');
                  setStudentEmail('');
                  setCourse('');
                  setSelectedFile(null);
                }}
                className="flex-1 bg-white hover:bg-[#f8f9ff] text-[#434655] border border-[#c3c6d7] py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors"
              >
                Issue Another
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
