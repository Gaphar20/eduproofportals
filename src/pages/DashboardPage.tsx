import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Sidebar } from '../components/common/Sidebar';
import { AdminTopBar } from '../components/common/AdminTopBar';
import { StatCard } from '../components/common/StatCard';
import { StatusBadge } from '../components/common/StatusBadge';
import {
  Award,
  ShieldCheck,
  Users,
  Blocks,
  Plus,
  ArrowRight,
  ExternalLink,
  CheckCircle2,
  Clock,
  ChevronRight,
  FileCheck2,
  RefreshCw,
  Layers,
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const {
    certificates,
    certificatesLoading,
    dashboardStats,
    activities,
    institution,
    currentUser,
    navigateTo,
    openBlockExplorer,
    refreshCertificates,
    showToast,
    walletAddress,
    isWalletConnected,
    isConnectingWallet,
    isSepolia,
    connectWallet,
    switchToSepolia,
  } = useApp();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshCertificates();
    setIsRefreshing(false);
    showToast('Dashboard records refreshed from Firestore');
  };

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
          {/* Welcome Banner & Quick Action */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-[#c3c6d7] shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0b1c30] tracking-tight">
                  Dashboard
                </h1>
                <span className="text-xs font-semibold bg-[#dbe1ff] text-[#003ea8] px-2.5 py-0.5 rounded-full">
                  Firestore Connected
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#434655] mt-1">
                Welcome back, <span className="font-semibold text-[#0b1c30]">{currentUser?.displayName || institution.name}</span>. Here is your institutional credential overview.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleRefresh}
                disabled={isRefreshing || certificatesLoading}
                className="p-2.5 rounded-xl border border-[#c3c6d7] hover:bg-[#f8f9ff] text-[#434655] transition-colors"
                title="Refresh Firestore Records"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing || certificatesLoading ? 'animate-spin text-[#004ac6]' : ''}`} />
              </button>

              <button
                onClick={() => navigateTo('issue')}
                className="bg-[#004ac6] text-white px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-[#003ea8] transition-colors shadow-sm flex items-center gap-2 whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Issue Certificate</span>
              </button>
            </div>
          </div>

          {/* 4 STAT CARDS - Dynamically Calculated from Firestore Data */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              label="Certificates Issued"
              value={dashboardStats.certificatesIssued}
              subtext="Total Firestore records"
              trendPositive={true}
              icon={<Award className="w-5 h-5" />}
              iconBgColor="bg-[#dbe1ff] text-[#004ac6]"
            />

            <StatCard
              label="Verified Certificates"
              value={dashboardStats.verifiedCertificates}
              subtext={`${dashboardStats.certificatesIssued > 0 ? Math.round((dashboardStats.verifiedCertificates / dashboardStats.certificatesIssued) * 100) : 100}% verified`}
              trendPositive={true}
              icon={<ShieldCheck className="w-5 h-5" />}
              iconBgColor="bg-[#dcfce7] text-[#166534]"
            />

            <StatCard
              label="Enrolled Students"
              value={dashboardStats.enrolledStudents}
              subtext="Unique recipients"
              trendPositive={true}
              icon={<Users className="w-5 h-5" />}
              iconBgColor="bg-[#e0e7ff] text-[#4338ca]"
            />

            <StatCard
              label="Blockchain Registrations"
              value={dashboardStats.blockchainRegistrations}
              subtext="Ethereum Sepolia pending"
              trendPositive={true}
              icon={<Blocks className="w-5 h-5" />}
              iconBgColor="bg-[#fae8ff] text-[#86198f]"
            />
          </div>

          {/* TWO COLUMN CONTENT: RECENT CERTIFICATES (LEFT) & BLOCKCHAIN ACTIVITY (RIGHT) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT: Recent Certificates Table (8 Cols) */}
            <div className="lg:col-span-8 bg-white rounded-2xl border border-[#c3c6d7] overflow-hidden shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
              <div className="p-6 border-b border-[#c3c6d7]/70 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-[#0b1c30]">Recent Certificates</h3>
                  <p className="text-xs text-[#737686]">Credentials stored in Firestore database</p>
                </div>
                <button
                  onClick={() => navigateTo('certificates')}
                  className="text-xs font-bold text-[#004ac6] hover:underline flex items-center gap-1"
                >
                  <span>View All</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#f8f9ff] text-[#434655] uppercase tracking-wider font-semibold border-b border-[#c3c6d7]/60">
                    <tr>
                      <th className="py-3.5 px-5">Certificate ID</th>
                      <th className="py-3.5 px-5">Student Name</th>
                      <th className="py-3.5 px-5">Course / Program</th>
                      <th className="py-3.5 px-5">Issue Date</th>
                      <th className="py-3.5 px-5">Status</th>
                      <th className="py-3.5 px-5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#c3c6d7]/40 text-[#0b1c30]">
                    {certificatesLoading ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-[#737686]">
                          <div className="flex items-center justify-center gap-2">
                            <RefreshCw className="w-4 h-4 animate-spin text-[#004ac6]" />
                            <span>Loading certificates from Firestore...</span>
                          </div>
                        </td>
                      </tr>
                    ) : certificates.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-[#737686]">
                          No certificates issued yet. Click "Issue Certificate" to create your first record.
                        </td>
                      </tr>
                    ) : (
                      certificates.slice(0, 5).map((cert) => (
                        <tr
                          key={cert.id}
                          className="hover:bg-[#eff4ff]/60 transition-colors group cursor-pointer"
                          onClick={() => navigateTo('certificate-details', cert.id)}
                        >
                          <td className="py-4 px-5 font-mono font-bold text-[#004ac6]">
                            {cert.id}
                          </td>
                          <td className="py-4 px-5 font-semibold">
                            {cert.studentName}
                          </td>
                          <td className="py-4 px-5 text-[#434655]">
                            {cert.course}
                          </td>
                          <td className="py-4 px-5 text-[#737686]">
                            {cert.formattedDate}
                          </td>
                          <td className="py-4 px-5">
                            <StatusBadge status={cert.status} size="sm" />
                          </td>
                          <td className="py-4 px-5 text-right">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                navigateTo('certificate-details', cert.id);
                              }}
                              className="text-[#004ac6] hover:bg-[#dbe1ff] px-2.5 py-1 rounded-lg font-semibold text-xs transition-colors inline-flex items-center gap-1"
                            >
                              <span>View</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="p-4 bg-[#f8f9ff] border-t border-[#c3c6d7]/60 flex items-center justify-between text-xs text-[#737686]">
                <span>Showing {Math.min(5, certificates.length)} of {certificates.length} certificates</span>
                <button
                  onClick={() => navigateTo('issue')}
                  className="font-semibold text-[#004ac6] hover:underline flex items-center gap-1"
                >
                  <span>+ Issue another certificate</span>
                </button>
              </div>
            </div>

            {/* RIGHT: Blockchain Activity Feed & Testnet Status (4 Cols) */}
            <div className="lg:col-span-4 space-y-6">
              {/* Blockchain Activity Card (Ready for future on-chain contract events) */}
              <div className="bg-white rounded-2xl border border-[#c3c6d7] p-6 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#16a34a] animate-ping"></div>
                    <h3 className="text-sm font-bold text-[#0b1c30] uppercase tracking-wider">
                      Blockchain Activity
                    </h3>
                  </div>
                  <span className="text-[10px] uppercase font-bold text-[#004ac6] bg-[#dbe1ff] px-2 py-0.5 rounded">
                    Phase 2 Ready
                  </span>
                </div>

                <div className="space-y-3">
                  {activities.map((act) => (
                    <div
                      key={act.id}
                      onClick={() => openBlockExplorer(act.txHash)}
                      className="p-3 bg-[#f8f9ff] rounded-xl border border-[#c3c6d7]/70 hover:border-[#004ac6] hover:bg-[#eff4ff] cursor-pointer transition-all text-xs"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-[#0b1c30] flex items-center gap-1.5">
                          {act.status === 'CONFIRMED' ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#16a34a]" />
                          ) : (
                            <Clock className="w-3.5 h-3.5 text-[#92400e]" />
                          )}
                          {act.title}
                        </span>
                        <span className="text-[10px] text-[#737686]">{act.timeAgo}</span>
                      </div>

                      <p className="font-mono text-[11px] text-[#434655] truncate">
                        {act.txHash}
                      </p>

                      {act.blockNumber && (
                        <div className="mt-1 flex items-center justify-between text-[10px] text-[#737686]">
                          <span>Block #{act.blockNumber}</span>
                          <span className="text-[#004ac6] font-medium flex items-center gap-0.5">
                            Inspect <ExternalLink className="w-2.5 h-2.5" />
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => openBlockExplorer()}
                  className="w-full mt-4 py-2.5 text-xs font-bold text-[#004ac6] bg-[#eff4ff] hover:bg-[#dbe1ff] rounded-xl transition-colors flex items-center justify-center gap-1.5"
                >
                  <Blocks className="w-3.5 h-3.5" />
                  <span>Open Testnet Block Explorer</span>
                </button>
              </div>

              {/* Node Network Status Box */}
              <div className="bg-[#0b1c30] text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-white/70 uppercase tracking-wider">
                    Smart Contract & Network
                  </span>
                  <span className="flex items-center gap-1.5 text-xs text-[#4ade80] font-medium">
                    <span className="w-2 h-2 rounded-full bg-[#4ade80] animate-pulse"></span>
                    Sepolia Live
                  </span>
                </div>

                <p className="text-sm font-bold text-white mb-2">
                  EduProof Smart Contract
                </p>
                <div className="space-y-2 text-xs font-mono">
                  <div>
                    <div className="flex justify-between text-white/50 text-[10px] uppercase mb-0.5">
                      <span>Contract Address</span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText('0x06617a2b64C19Fe99635BB86d8A8E85EF2d4a687');
                          showToast('Contract address copied');
                        }}
                        className="text-[#93c5fd] hover:underline"
                      >
                        Copy
                      </button>
                    </div>
                    <div className="bg-white/10 px-2 py-1.5 rounded text-[11px] text-[#93c5fd] truncate select-all">
                      0x06617a2b64C19Fe99635BB86d8A8E85EF2d4a687
                    </div>
                  </div>

                  <div className="flex justify-between pt-1 border-t border-white/10">
                    <span className="text-white/50">Consensus:</span>
                    <span className="text-white">Ethereum Sepolia (11155111)</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-white/50">Storage Layer:</span>
                    <span className="text-[#93c5fd]">Firestore Sync</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-white/50">Signing Wallet:</span>
                    <span className="text-white">
                      {isWalletConnected ? (
                        <span className="text-[#4ade80]">{walletAddress?.slice(0, 6)}...{walletAddress?.slice(-4)}</span>
                      ) : (
                        <span className="text-[#fca5a5]">Not Connected</span>
                      )}
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-white/10 flex justify-between items-center text-[11px]">
                  {!isWalletConnected ? (
                    <button
                      onClick={() => connectWallet()}
                      disabled={isConnectingWallet}
                      className="w-full py-2 bg-[#004ac6] hover:bg-[#003ea8] text-white rounded-lg font-bold uppercase tracking-wider text-[11px] transition-colors"
                    >
                      {isConnectingWallet ? 'Connecting...' : 'Connect Issuer Wallet'}
                    </button>
                  ) : !isSepolia ? (
                    <button
                      onClick={() => switchToSepolia()}
                      className="w-full py-2 bg-[#dc2626] hover:bg-[#b91c1c] text-white rounded-lg font-bold uppercase tracking-wider text-[11px] transition-colors"
                    >
                      Switch to Sepolia Network
                    </button>
                  ) : (
                    <div className="w-full flex items-center justify-between text-[#4ade80]">
                      <span>✓ Wallet Ready for Issuance</span>
                      <button
                        onClick={() => openBlockExplorer('0x06617a2b64C19Fe99635BB86d8A8E85EF2d4a687')}
                        className="text-[#93c5fd] hover:underline text-[11px] font-medium"
                      >
                        Inspect Contract →
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
