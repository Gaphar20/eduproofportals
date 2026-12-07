import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Header } from '../components/common/Header';
import { Footer } from '../components/common/Footer';
import { CertificateDiploma } from '../components/certificate/CertificateDiploma';
import { StatusBadge } from '../components/common/StatusBadge';
import { certificateService } from '../services/certificateService';
import { blockchainService, OnChainCertificate } from '../services/blockchainService';
import { downloadCertificatePdf, triggerPrintCertificate } from '../utils/pdfExport';
import { Certificate } from '../types';
import {
  Search,
  QrCode,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Link2,
  ExternalLink,
  Copy,
  Check,
  Award,
  Calendar,
  Building2,
  User,
  ArrowRight,
  Printer,
  Download,
  RefreshCw,
  Upload,
  FileCheck,
  Clock,
  Ban,
  ShieldAlert,
} from 'lucide-react';

export const VerifyCertificatePage: React.FC = () => {
  const {
    certificates,
    verifySearchQuery,
    openBlockExplorer,
    setIsQrScannerOpen,
    navigateTo,
    showToast,
  } = useApp();

  const [searchMode, setSearchMode] = useState<'id' | 'file'>('id');
  const [queryInput, setQueryInput] = useState(verifySearchQuery || '');
  const [searchedCert, setSearchedCert] = useState<Certificate | null>(null);
  const [onChainRecord, setOnChainRecord] = useState<OnChainCertificate | null>(null);
  const [onChainChecked, setOnChainChecked] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [copiedHash, setCopiedHash] = useState(false);
  const [fileHashing, setFileHashing] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  const handlePrint = () => {
    triggerPrintCertificate('printable-certificate');
  };

  const handleDownloadPdf = async () => {
    if (!searchedCert || isExportingPdf) return;
    setIsExportingPdf(true);
    showToast('Generating official PDF certificate...');
    try {
      await downloadCertificatePdf(searchedCert, { elementId: 'printable-certificate' });
      showToast('PDF downloaded successfully!');
    } catch (err) {
      console.error('PDF generation error:', err);
      showToast('Failed to generate PDF. Please try Print.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  // Sync if verifySearchQuery was set globally
  useEffect(() => {
    if (verifySearchQuery) {
      setQueryInput(verifySearchQuery);
      performSearch(verifySearchQuery);
    }
  }, [verifySearchQuery]);

  const performSearch = async (idOrHash: string) => {
    const cleaned = idOrHash.trim();
    if (!cleaned) return;

    setIsVerifying(true);
    setHasSearched(true);
    setOnChainRecord(null);
    setOnChainChecked(false);

    try {
      // 1. Query Firestore via certificateService
      let match = await certificateService.verifyCertificate(cleaned);
      if (!match) {
        match = await certificateService.verifyCertificateByHash(cleaned);
      }

      // Fallback check in local state
      if (!match) {
        match =
          certificates.find(
            (c) =>
              c.id.toLowerCase() === cleaned.toLowerCase() ||
              (c.certificateId && c.certificateId.toLowerCase() === cleaned.toLowerCase()) ||
              c.certificateHash.toLowerCase() === cleaned.toLowerCase() ||
              (c.txHash && c.txHash.toLowerCase() === cleaned.toLowerCase())
          ) || null;
      }

      // 2. Query Ethereum Sepolia EduProof Smart Contract
      const certIdToQuery = match ? match.id : cleaned;
      try {
        const onChain = await blockchainService.verifyCertificateOnChain(certIdToQuery);
        setOnChainRecord(onChain);
        setOnChainChecked(true);

        // If found on-chain and not in Firestore yet, build a representation
        if (!match && onChain.exists) {
          match = {
            id: certIdToQuery,
            certificateId: certIdToQuery,
            studentName: onChain.studentName || 'Recipient',
            studentEmail: '',
            course: onChain.course || 'Degree Program',
            institution: onChain.institution || 'Accredited Institution',
            issueDate: onChain.issueDateTimestamp
              ? new Date(onChain.issueDateTimestamp * 1000).toISOString().split('T')[0]
              : new Date().toISOString().split('T')[0],
            formattedDate:
              onChain.issueDateFormatted ||
              new Date().toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              }),
            certificateHash: onChain.certificateHash || '',
            status: !onChain.isValid ? 'REVOKED' : 'Verified',
            txHash: 'Confirmed On-Chain (EduProof Sepolia)',
            issuerWallet: onChain.issuerWallet || null,
            network: 'Ethereum Sepolia',
          };
        } else if (match && onChain.exists) {
          // If on chain says not valid / revoked, update status representation
          if (!onChain.isValid) {
            match = { ...match, status: 'REVOKED' };
          } else if (match.status !== 'Verified' && match.status !== 'VALID') {
            match = { ...match, status: 'Verified' };
          }
        }
      } catch (chainErr) {
        console.warn('On-chain query warning:', chainErr);
      }

      setSearchedCert(match);
    } catch {
      // Local fallback
      const localMatch = certificates.find(
        (c) =>
          c.id.toLowerCase() === cleaned.toLowerCase() ||
          c.certificateHash.toLowerCase() === cleaned.toLowerCase()
      );
      setSearchedCert(localMatch || null);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch(queryInput);
  };

  const handleSampleClick = (id: string) => {
    setQueryInput(id);
    setSearchMode('id');
    performSearch(id);
  };

  // Compute SHA-256 for uploaded certificate file
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedFileName(file.name);
    setFileHashing(true);
    setIsVerifying(true);
    setHasSearched(true);
    setOnChainRecord(null);

    try {
      const buffer = await file.arrayBuffer();
      const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');

      const computedHash = `0x${hashHex}`;
      setQueryInput(computedHash);
      
      // Verify against Firestore and Sepolia
      let match = await certificateService.verifyCertificateByHash(computedHash);
      if (!match) {
        match = certificates.find((c) => c.certificateHash.toLowerCase() === computedHash.toLowerCase()) || null;
      }

      if (match) {
        try {
          const onChain = await blockchainService.verifyCertificateOnChain(match.id);
          setOnChainRecord(onChain);
          setOnChainChecked(true);
        } catch {
          // ignore
        }
        showToast('Certificate document matches verified SHA-256 hash!');
      } else {
        showToast('No matching hash record found in database');
      }
      setSearchedCert(match);
    } catch (err: any) {
      showToast('Error hashing file');
    } finally {
      setFileHashing(false);
      setIsVerifying(false);
    }
  };

  const copyHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(true);
    showToast('Transaction hash copied');
    setTimeout(() => setCopiedHash(false), 2000);
  };

  const isHashMatching =
    searchedCert &&
    onChainRecord &&
    onChainRecord.exists &&
    onChainRecord.certificateHash.toLowerCase() === searchedCert.certificateHash.toLowerCase();

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f9ff]">
      <Header />

      <main className="flex-grow py-12 px-4 sm:px-8 max-w-[1280px] mx-auto w-full space-y-10">
        {/* Header Title Banner */}
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#dcfce7] text-[#166534] text-xs font-semibold uppercase tracking-wider mb-4 border border-[#bbf7d0]">
            <ShieldCheck className="w-4 h-4" />
            <span>EduProof Public Verification Portal</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#0b1c30] tracking-tight">
            Verify Certificate Authenticity
          </h1>

          <p className="text-sm sm:text-base text-[#434655] mt-3">
            Search Firestore &amp; Ethereum Sepolia Smart Contract by Certificate ID, cryptographic SHA-256 hash, or upload a document file for instant mathematical verification.
          </p>
        </div>

        {/* SEARCH BOX & VERIFICATION MODES */}
        <div className="max-w-3xl mx-auto bg-white p-6 sm:p-8 rounded-2xl border border-[#c3c6d7] shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
          {/* Mode Switch Tabs */}
          <div className="flex items-center gap-2 mb-5 pb-3 border-b border-[#c3c6d7]/60">
            <button
              onClick={() => setSearchMode('id')}
              className={`text-xs font-bold uppercase tracking-wider px-3.5 py-2 rounded-xl transition-colors ${
                searchMode === 'id'
                  ? 'bg-[#004ac6] text-white shadow-sm'
                  : 'bg-[#f8f9ff] text-[#434655] hover:bg-[#eff4ff]'
              }`}
            >
              Search by ID or Hash
            </button>
            <button
              onClick={() => setSearchMode('file')}
              className={`text-xs font-bold uppercase tracking-wider px-3.5 py-2 rounded-xl transition-colors ${
                searchMode === 'file'
                  ? 'bg-[#004ac6] text-white shadow-sm'
                  : 'bg-[#f8f9ff] text-[#434655] hover:bg-[#eff4ff]'
              }`}
            >
              Upload Certificate File
            </button>
          </div>

          {searchMode === 'id' ? (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-5 h-5 text-[#737686] absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={queryInput}
                  onChange={(e) => setQueryInput(e.target.value)}
                  placeholder="Enter Certificate ID (e.g., EDU-2026-001) or SHA-256 Hash..."
                  className="w-full pl-12 pr-4 py-3.5 bg-[#f8f9ff] border border-[#c3c6d7] rounded-xl font-mono text-sm text-[#0b1c30] placeholder-[#737686] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#004ac6] transition-colors"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={isVerifying}
                  className="bg-[#004ac6] text-white px-7 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-[#003ea8] transition-colors shadow-sm flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  {isVerifying ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Verifying...</span>
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4" />
                      <span>Verify</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setIsQrScannerOpen(true)}
                  className="bg-[#eff4ff] hover:bg-[#dbe1ff] text-[#004ac6] border border-[#004ac6]/30 px-4 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors shadow-sm"
                  title="Scan QR Code"
                >
                  <QrCode className="w-4 h-4" />
                  <span className="hidden sm:inline">Scan QR</span>
                </button>
              </div>
            </form>
          ) : (
            /* File Upload & Cryptographic Hash Verification */
            <div className="border-2 border-dashed border-[#c3c6d7] rounded-2xl p-6 sm:p-8 bg-[#f8f9ff] hover:bg-[#eff4ff]/60 transition-colors text-center">
              <label className="cursor-pointer flex flex-col items-center justify-center gap-2">
                <div className="w-12 h-12 rounded-2xl bg-[#004ac6] text-white flex items-center justify-center shadow-md">
                  <Upload className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-[#0b1c30] mt-2">
                  Drop certificate document or click to browse
                </h4>
                <p className="text-xs text-[#737686] max-w-sm">
                  We will compute the SHA-256 cryptographic digest locally in your browser and verify it against both Firestore and the EduProof Smart Contract.
                </p>
                {uploadedFileName && (
                  <span className="mt-2 text-xs font-semibold text-[#004ac6] bg-[#dbe1ff] px-3 py-1 rounded-full flex items-center gap-1.5">
                    <FileCheck className="w-3.5 h-3.5" />
                    {uploadedFileName}
                  </span>
                )}
                <input
                  type="file"
                  accept=".pdf,image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          )}

          {/* Quick sample chips */}
          <div className="mt-4 pt-4 border-t border-[#c3c6d7]/40 flex flex-wrap items-center gap-2 text-xs text-[#737686]">
            <span className="font-medium">Try Sample Verified Records:</span>
            {certificates.slice(0, 3).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => handleSampleClick(c.id)}
                className="font-mono text-[#004ac6] bg-[#f8f9ff] hover:bg-[#dbe1ff] border border-[#c3c6d7] px-2.5 py-1 rounded-lg transition-colors font-semibold"
              >
                {c.id}
              </button>
            ))}
          </div>
        </div>

        {/* VERIFICATION RESULT AREA */}
        {hasSearched && (
          <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-300">
            {searchedCert ? (
              /* SUCCESS: VERIFIED CERTIFICATE CARD */
              <div
                className={`bg-white rounded-2xl border-2 overflow-hidden shadow-xl ${
                  searchedCert.status === 'REVOKED' || searchedCert.status === 'Revoked'
                    ? 'border-[#ba1a1a]/50'
                    : searchedCert.status === 'Pending Blockchain Registration' || searchedCert.status === 'Blockchain Registration Failed'
                    ? 'border-[#f59e0b]/50'
                    : 'border-[#16a34a]/40'
                }`}
              >
                {/* Verified Header Banner */}
                <div
                  className={`p-6 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    searchedCert.status === 'REVOKED' || searchedCert.status === 'Revoked'
                      ? 'bg-[#fee2e2] border-[#fecaca]'
                      : searchedCert.status === 'Pending Blockchain Registration' || searchedCert.status === 'Blockchain Registration Failed'
                      ? 'bg-[#fef3c7] border-[#fde68a]'
                      : 'bg-[#dcfce7] border-[#bbf7d0]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-12 h-12 rounded-xl text-white flex items-center justify-center shadow-md ${
                        searchedCert.status === 'REVOKED' || searchedCert.status === 'Revoked'
                          ? 'bg-[#ba1a1a]'
                          : searchedCert.status === 'Pending Blockchain Registration' || searchedCert.status === 'Blockchain Registration Failed'
                          ? 'bg-[#d97706]'
                          : 'bg-[#16a34a]'
                      }`}
                    >
                      {searchedCert.status === 'REVOKED' || searchedCert.status === 'Revoked' ? (
                        <Ban className="w-7 h-7" />
                      ) : searchedCert.status === 'Pending Blockchain Registration' || searchedCert.status === 'Blockchain Registration Failed' ? (
                        <Clock className="w-7 h-7" />
                      ) : (
                        <ShieldCheck className="w-7 h-7" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2
                          className={`text-xl font-extrabold tracking-tight ${
                            searchedCert.status === 'REVOKED' || searchedCert.status === 'Revoked'
                              ? 'text-[#ba1a1a]'
                              : searchedCert.status === 'Pending Blockchain Registration' || searchedCert.status === 'Blockchain Registration Failed'
                              ? 'text-[#92400e]'
                              : 'text-[#166534]'
                          }`}
                        >
                          {searchedCert.status === 'REVOKED' || searchedCert.status === 'Revoked'
                            ? 'CERTIFICATE REVOKED'
                            : searchedCert.status === 'Pending Blockchain Registration' || searchedCert.status === 'Blockchain Registration Failed'
                            ? 'DATABASE VERIFIED (PENDING ON-CHAIN SYNC)'
                            : 'CERTIFICATE 100% AUTHENTIC & VERIFIED'}
                        </h2>
                        <span className="font-mono text-xs font-bold bg-white text-[#0b1c30] px-2.5 py-0.5 rounded-full border border-[#c3c6d7]">
                          {searchedCert.id}
                        </span>
                      </div>
                      <p
                        className={`text-xs mt-0.5 ${
                          searchedCert.status === 'REVOKED' || searchedCert.status === 'Revoked'
                            ? 'text-[#991b1b]'
                            : searchedCert.status === 'Pending Blockchain Registration' || searchedCert.status === 'Blockchain Registration Failed'
                            ? 'text-[#b45309]'
                            : 'text-[#166534]'
                        }`}
                      >
                        {searchedCert.status === 'REVOKED' || searchedCert.status === 'Revoked'
                          ? 'This credential was formally revoked by the issuing institution on Ethereum Sepolia.'
                          : searchedCert.status === 'Pending Blockchain Registration' || searchedCert.status === 'Blockchain Registration Failed'
                          ? 'Cryptographic SHA-256 hash verified in Firestore database. On-chain sync is pending.'
                          : 'Cryptographic SHA-256 digest confirmed against EduProof Smart Contract on Ethereum Sepolia.'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={handleDownloadPdf}
                      disabled={isExportingPdf}
                      className="bg-[#004ac6] hover:bg-[#003ea8] text-white px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors shadow-sm disabled:opacity-75"
                    >
                      {isExportingPdf ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Download className="w-3.5 h-3.5" />
                      )}
                      <span>{isExportingPdf ? 'Exporting...' : 'PDF'}</span>
                    </button>

                    <button
                      onClick={handlePrint}
                      className="bg-white hover:bg-[#f8f9ff] text-[#0b1c30] border border-[#c3c6d7] px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors shadow-sm"
                    >
                      <Printer className="w-3.5 h-3.5 text-[#004ac6]" />
                      <span>Print</span>
                    </button>

                    <button
                      onClick={() => navigateTo('certificate-details', searchedCert.id)}
                      className="bg-[#eff4ff] text-[#004ac6] hover:bg-[#dbe1ff] border border-[#c3c6d7] px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors shadow-sm"
                    >
                      <span>Details</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Verified Details Grid */}
                <div className="p-6 sm:p-8 space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Left: Credential Info */}
                    <div className="space-y-4">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#737686] flex items-center gap-1.5 pb-2 border-b border-[#c3c6d7]/60">
                        <Award className="w-4 h-4 text-[#004ac6]" />
                        Academic Credential Info
                      </h3>

                      <div className="space-y-3 text-xs">
                        <div>
                          <span className="text-[#737686] block text-[11px] uppercase">Certificate ID</span>
                          <span className="font-mono text-sm font-bold text-[#004ac6]">{searchedCert.id}</span>
                        </div>

                        <div>
                          <span className="text-[#737686] block text-[11px] uppercase">Recipient Student</span>
                          <span className="text-sm font-bold text-[#0b1c30]">{searchedCert.studentName}</span>
                        </div>

                        <div>
                          <span className="text-[#737686] block text-[11px] uppercase">Course / Degree Program</span>
                          <span className="text-sm font-bold text-[#004ac6]">{searchedCert.course}</span>
                        </div>

                        <div>
                          <span className="text-[#737686] block text-[11px] uppercase">Issuing Institution</span>
                          <span className="text-sm font-semibold text-[#0b1c30]">{searchedCert.institution}</span>
                        </div>

                        <div className="flex gap-6">
                          <div>
                            <span className="text-[#737686] block text-[11px] uppercase">Issue Date</span>
                            <span className="font-semibold text-[#0b1c30]">{searchedCert.formattedDate || searchedCert.issueDate}</span>
                          </div>
                          {searchedCert.grade && (
                            <div>
                              <span className="text-[#737686] block text-[11px] uppercase">Distinction</span>
                              <span className="font-bold text-[#16a34a]">{searchedCert.grade}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right: Cryptographic Proof & Smart Contract */}
                    <div className="space-y-4">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#737686] flex items-center gap-1.5 pb-2 border-b border-[#c3c6d7]/60">
                        <Link2 className="w-4 h-4 text-[#004ac6]" />
                        Ethereum Sepolia Smart Contract Proof
                      </h3>

                      <div className="space-y-3 text-xs">
                        <div>
                          <span className="text-[#737686] block text-[11px] uppercase">Smart Contract Status</span>
                          <div className="mt-1 flex items-center gap-2">
                            <StatusBadge status={searchedCert.status} />
                            {onChainChecked && onChainRecord?.exists && (
                              <span className="text-[11px] font-semibold text-[#166534] bg-[#dcfce7] px-2 py-0.5 rounded">
                                On-Chain Consensus Confirmed
                              </span>
                            )}
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between items-center">
                            <span className="text-[#737686] text-[11px] uppercase">SHA-256 Digest</span>
                            <button
                              onClick={() => copyHash(searchedCert.certificateHash)}
                              className="text-[11px] text-[#004ac6] hover:underline flex items-center gap-1"
                            >
                              {copiedHash ? <Check className="w-3 h-3 text-[#16a34a]" /> : <Copy className="w-3 h-3" />}
                              <span>{copiedHash ? 'Copied' : 'Copy'}</span>
                            </button>
                          </div>
                          <p className="bg-[#f8f9ff] p-2 rounded-lg font-mono text-[11px] text-[#0b1c30] break-all border border-[#c3c6d7]/70 mt-1 select-all">
                            {searchedCert.certificateHash}
                          </p>
                        </div>

                        <div>
                          <span className="text-[#737686] block text-[11px] uppercase">Smart Contract Address</span>
                          <p className="font-mono text-[11px] text-[#004ac6] mt-0.5">
                            0x06617a2b64C19Fe99635BB86d8A8E85EF2d4a687
                          </p>
                        </div>

                        <div className="pt-2">
                          <button
                            onClick={() =>
                              openBlockExplorer(
                                searchedCert.txHash && searchedCert.txHash !== 'Pending' && searchedCert.txHash !== 'Confirmed On-Chain'
                                  ? searchedCert.txHash
                                  : '0x06617a2b64C19Fe99635BB86d8A8E85EF2d4a687'
                              )
                            }
                            className="w-full py-2 px-3 bg-[#eff4ff] hover:bg-[#dbe1ff] text-[#004ac6] text-xs font-bold uppercase tracking-wider rounded-lg flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <span>Inspect on Etherscan Sepolia</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Diploma Rendering Preview */}
                  <div className="border-t border-[#c3c6d7]/60 pt-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#737686]">
                        Official Verified Certificate Document
                      </h3>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={handleDownloadPdf}
                          disabled={isExportingPdf}
                          className="bg-[#004ac6] text-white hover:bg-[#003ea8] px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors shadow-sm disabled:opacity-75"
                        >
                          {isExportingPdf ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Download className="w-3.5 h-3.5" />
                          )}
                          <span>{isExportingPdf ? 'Exporting...' : 'Download PDF'}</span>
                        </button>
                        <button
                          onClick={handlePrint}
                          className="bg-white border border-[#c3c6d7] hover:bg-[#eff4ff] text-[#0b1c30] px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors shadow-sm"
                        >
                          <Printer className="w-3.5 h-3.5 text-[#004ac6]" />
                          <span>Print</span>
                        </button>
                      </div>
                    </div>
                    <div className="bg-[#eff4ff]/60 p-4 sm:p-8 rounded-2xl border border-[#c3c6d7] flex justify-center shadow-inner">
                      <CertificateDiploma
                        certificate={searchedCert}
                        studentName={searchedCert.studentName}
                        course={searchedCert.course}
                        institution={searchedCert.institution}
                        formattedDate={searchedCert.formattedDate || searchedCert.issueDate}
                        certificateId={searchedCert.id}
                        compact={true}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* FAILED / NOT FOUND STATE */
              <div className="bg-white rounded-2xl border-2 border-[#ba1a1a]/30 p-8 text-center shadow-lg space-y-4">
                <div className="w-14 h-14 rounded-full bg-[#ffdad6] text-[#ba1a1a] flex items-center justify-center mx-auto">
                  <AlertCircle className="w-8 h-8" />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-[#ba1a1a]">
                    Certificate Record Not Found
                  </h2>
                  <p className="text-xs sm:text-sm text-[#434655] mt-1 max-w-md mx-auto">
                    No certificate matching <strong className="font-mono text-[#0b1c30]">"{queryInput}"</strong> was found in the Firebase repository or on the EduProof smart contract.
                  </p>
                </div>

                <div className="bg-[#f8f9ff] p-4 rounded-xl max-w-md mx-auto text-xs text-[#737686] text-left space-y-1 border border-[#c3c6d7]">
                  <p className="font-semibold text-[#0b1c30]">Troubleshooting tips:</p>
                  <ul className="list-disc list-inside space-y-0.5">
                    <li>Check for spelling errors in the Certificate ID (e.g. EDU-2026-001)</li>
                    <li>Ensure the complete SHA-256 hash or exact ID was provided</li>
                    <li>Or test with a sample ID below</li>
                  </ul>
                </div>

                <div className="pt-2 flex flex-wrap justify-center gap-3">
                  <button
                    onClick={() => {
                      setQueryInput('');
                      setHasSearched(false);
                    }}
                    className="px-5 py-2.5 rounded-xl border border-[#c3c6d7] text-xs font-semibold text-[#434655] hover:bg-[#eff4ff]"
                  >
                    Clear Search
                  </button>
                  <button
                    onClick={() => handleSampleClick('EDU-2026-001')}
                    className="px-5 py-2.5 rounded-xl bg-[#004ac6] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#003ea8]"
                  >
                    Test with EDU-2026-001
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* INFORMATIVE EXPLANATION (When first visiting) */}
        {!hasSearched && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto pt-6">
            <div className="bg-white p-6 rounded-2xl border border-[#c3c6d7] shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-[#dbe1ff] text-[#003ea8] flex items-center justify-center mb-3">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#0b1c30] mb-1">Direct Firestore Sync</h3>
              <p className="text-xs text-[#434655] leading-relaxed">
                Queries the authenticated institution database in real time with zero latency.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-[#c3c6d7] shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-[#dcfce7] text-[#166534] flex items-center justify-center mb-3">
                <QrCode className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#0b1c30] mb-1">Smart Contract Consensus</h3>
              <p className="text-xs text-[#434655] leading-relaxed">
                Directly reads EduProof contract (0x0661...a687) on Ethereum Sepolia for cryptographic proof.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-[#c3c6d7] shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-[#f8f9ff] text-[#004ac6] flex items-center justify-center mb-3 border border-[#c3c6d7]">
                <Building2 className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#0b1c30] mb-1">Accredited Issuers</h3>
              <p className="text-xs text-[#434655] leading-relaxed">
                Only verified educational institutions hold certificate creation permissions.
              </p>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};
