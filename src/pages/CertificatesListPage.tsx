import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Sidebar } from '../components/common/Sidebar';
import { AdminTopBar } from '../components/common/AdminTopBar';
import { StatusBadge } from '../components/common/StatusBadge';
import { downloadCertificatePdf } from '../utils/pdfExport';
import {
  Search,
  Plus,
  ChevronRight,
  Copy,
  ExternalLink,
  ShieldCheck,
  RefreshCw,
  BookOpen,
  Download,
} from 'lucide-react';

export const CertificatesListPage: React.FC = () => {
  const { certificates, certificatesLoading, refreshCertificates, navigateTo, openBlockExplorer, showToast } = useApp();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [programFilter, setProgramFilter] = useState<string>('ALL');

  // Extract unique programs for filter dropdown
  const uniquePrograms = useMemo(() => {
    const set = new Set(certificates.map((c) => c.course));
    return Array.from(set);
  }, [certificates]);

  const filteredCertificates = useMemo(() => {
    return certificates.filter((c) => {
      const term = searchTerm.toLowerCase();
      const matchesSearch =
        c.studentName.toLowerCase().includes(term) ||
        c.id.toLowerCase().includes(term) ||
        c.course.toLowerCase().includes(term) ||
        (c.studentEmail && c.studentEmail.toLowerCase().includes(term));

      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'VALID' && (c.status === 'VALID' || c.status === 'Valid')) ||
        (statusFilter === 'PENDING' && (c.status === 'PENDING' || c.status.includes('Pending'))) ||
        (statusFilter === 'REVOKED' && c.status === 'REVOKED');

      const matchesProgram = programFilter === 'ALL' || c.course === programFilter;

      return matchesSearch && matchesStatus && matchesProgram;
    });
  }, [certificates, searchTerm, statusFilter, programFilter]);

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
          {/* Header */}
          <div className="bg-white p-6 rounded-2xl border border-[#c3c6d7] shadow-[0_2px_8px_rgba(0,0,0,0.02)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0b1c30] tracking-tight">
                  Issued Certificates
                </h1>
                <span className="text-xs font-semibold bg-[#dbe1ff] text-[#003ea8] px-2.5 py-0.5 rounded-full">
                  {certificates.length} Stored in Firestore
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#434655] mt-1">
                Browse, filter, and manage all academic credentials issued by your institution.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => refreshCertificates()}
                className="p-2.5 rounded-xl border border-[#c3c6d7] hover:bg-[#f8f9ff] text-[#434655] transition-colors"
                title="Refresh from Firestore"
              >
                <RefreshCw className={`w-4 h-4 ${certificatesLoading ? 'animate-spin text-[#004ac6]' : ''}`} />
              </button>

              <button
                onClick={() => navigateTo('issue')}
                className="bg-[#004ac6] text-white px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-[#003ea8] transition-colors shadow-sm flex items-center gap-2 whitespace-nowrap self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" />
                <span>Issue Certificate</span>
              </button>
            </div>
          </div>

          {/* Search & Filter Toolbar */}
          <div className="bg-white p-4 rounded-xl border border-[#c3c6d7] flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#737686] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by ID, student name, email, or course..."
                className="w-full pl-10 pr-4 py-2 bg-[#f8f9ff] border border-[#c3c6d7] rounded-lg text-xs text-[#0b1c30] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#004ac6]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Program / Course Filter Dropdown */}
              <div className="flex items-center gap-1.5 bg-[#f8f9ff] border border-[#c3c6d7] rounded-lg px-2.5 py-1 text-xs">
                <BookOpen className="w-3.5 h-3.5 text-[#737686]" />
                <span className="text-[#737686] font-medium">Program:</span>
                <select
                  value={programFilter}
                  onChange={(e) => setProgramFilter(e.target.value)}
                  className="bg-transparent text-xs text-[#0b1c30] font-semibold focus:outline-none cursor-pointer"
                >
                  <option value="ALL">All Programs</option>
                  {uniquePrograms.map((prog) => (
                    <option key={prog} value={prog}>
                      {prog}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status Filter Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto">
                {[
                  { key: 'ALL', label: 'All' },
                  { key: 'VALID', label: 'Valid' },
                  { key: 'PENDING', label: 'Pending Blockchain' },
                  { key: 'REVOKED', label: 'Revoked' },
                ].map((st) => (
                  <button
                    key={st.key}
                    onClick={() => setStatusFilter(st.key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                      statusFilter === st.key
                        ? 'bg-[#004ac6] text-white'
                        : 'bg-[#f8f9ff] text-[#434655] border border-[#c3c6d7] hover:bg-[#dbe1ff]'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Certificates Table */}
          <div className="bg-white rounded-2xl border border-[#c3c6d7] overflow-hidden shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#f8f9ff] text-[#434655] uppercase tracking-wider font-semibold border-b border-[#c3c6d7]/60">
                  <tr>
                    <th className="py-3.5 px-5">Certificate ID</th>
                    <th className="py-3.5 px-5">Recipient Name</th>
                    <th className="py-3.5 px-5">Course / Program</th>
                    <th className="py-3.5 px-5">Issue Date</th>
                    <th className="py-3.5 px-5">Status</th>
                    <th className="py-3.5 px-5">SHA-256 Digest</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#c3c6d7]/40 text-[#0b1c30]">
                  {certificatesLoading ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-[#737686]">
                        <div className="flex items-center justify-center gap-2">
                          <RefreshCw className="w-4 h-4 animate-spin text-[#004ac6]" />
                          <span>Loading records from Firestore...</span>
                        </div>
                      </td>
                    </tr>
                  ) : filteredCertificates.length > 0 ? (
                    filteredCertificates.map((cert) => (
                      <tr
                        key={cert.id}
                        onClick={() => navigateTo('certificate-details', cert.id)}
                        className="hover:bg-[#eff4ff]/60 transition-colors group cursor-pointer"
                      >
                        <td className="py-4 px-5 font-mono font-bold text-[#004ac6]">
                          {cert.id}
                        </td>
                        <td className="py-4 px-5">
                          <div className="font-semibold text-[#0b1c30]">{cert.studentName}</div>
                          <div className="text-[11px] text-[#737686]">{cert.studentEmail}</div>
                        </td>
                        <td className="py-4 px-5">
                          <span className="font-medium text-[#0b1c30]">{cert.course}</span>
                          {cert.grade && (
                            <span className="ml-2 text-[10px] text-[#004ac6] bg-[#dbe1ff] px-1.5 py-0.5 rounded font-semibold">
                              {cert.grade}
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-5 text-[#434655]">
                          {cert.formattedDate}
                        </td>
                        <td className="py-4 px-5">
                          <StatusBadge status={cert.status} size="sm" />
                        </td>
                        <td className="py-4 px-5 font-mono text-[11px] text-[#737686]">
                          <span title={cert.certificateHash}>
                            {cert.certificateHash.slice(0, 10)}...{cert.certificateHash.slice(-6)}
                          </span>
                        </td>
                        <td className="py-4 px-5 text-right">
                          <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                            <button
                              onClick={async () => {
                                showToast(`Downloading PDF for ${cert.studentName}...`);
                                try {
                                  await downloadCertificatePdf(cert, {
                                    studentName: cert.studentName,
                                    certificateId: cert.id,
                                  });
                                  showToast('PDF downloaded successfully!');
                                } catch {
                                  showToast('Could not download PDF');
                                }
                              }}
                              title="Download PDF Certificate"
                              className="p-1.5 text-[#434655] hover:text-[#004ac6] hover:bg-[#eff4ff] rounded-lg transition-colors"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(`${window.location.origin}/?verify=${cert.id}`);
                                showToast(`Public verification link copied for ${cert.id}`);
                              }}
                              title="Copy Public Link"
                              className="p-1.5 text-[#434655] hover:text-[#004ac6] hover:bg-[#eff4ff] rounded-lg transition-colors"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => navigateTo('certificate-details', cert.id)}
                              className="bg-[#004ac6] text-white hover:bg-[#003ea8] px-3 py-1.5 rounded-lg font-semibold text-xs transition-colors flex items-center gap-1 shadow-sm"
                            >
                              <span>View</span>
                              <ChevronRight className="w-3 h-3" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-[#737686]">
                        No certificates match your search query or filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="p-4 bg-[#f8f9ff] border-t border-[#c3c6d7]/60 flex items-center justify-between text-xs text-[#737686]">
              <span>Showing {filteredCertificates.length} of {certificates.length} records</span>
              <span className="flex items-center gap-1 text-[#166534]">
                <ShieldCheck className="w-4 h-4" />
                <span>Firestore Synced • Verifiable by Public Portal</span>
              </span>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
