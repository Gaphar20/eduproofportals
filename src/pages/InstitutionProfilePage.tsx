import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Sidebar } from '../components/common/Sidebar';
import { AdminTopBar } from '../components/common/AdminTopBar';
import {
  Building2,
  Wallet,
  ShieldCheck,
  Award,
  Globe,
  Mail,
  Users,
  Copy,
  Check,
  ExternalLink,
  Save,
  GraduationCap,
  RefreshCw,
} from 'lucide-react';

export const InstitutionProfilePage: React.FC = () => {
  const { institution, updateInstitution, openBlockExplorer, showToast } = useApp();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Edit form state
  const [name, setName] = useState(institution.name);
  const [email, setEmail] = useState(institution.email);
  const [website, setWebsite] = useState(institution.website);
  const [accreditation, setAccreditation] = useState(institution.accreditation);

  // Synchronize local form inputs whenever institution changes in context
  useEffect(() => {
    setName(institution.name);
    setEmail(institution.email);
    setWebsite(institution.website);
    setAccreditation(institution.accreditation);
  }, [institution]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateInstitution({
        name: name.trim(),
        email: email.trim(),
        website: website.trim(),
        accreditation: accreditation.trim(),
      });
      showToast(`Institution profile updated to "${name.trim()}"`);
    } catch {
      showToast('Error saving institution profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopyWallet = () => {
    navigator.clipboard.writeText(institution.walletAddress);
    setCopied(true);
    showToast('Issuer wallet address copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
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

        <main className="flex-1 p-4 sm:p-8 max-w-[1200px] w-full mx-auto space-y-8">
          {/* Header Card */}
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#c3c6d7] shadow-[0_2px_8px_rgba(0,0,0,0.02)] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-[#004ac6] text-white flex items-center justify-center text-xl font-bold shadow-md">
                <Building2 className="w-8 h-8" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0b1c30] tracking-tight">
                    {institution.name}
                  </h1>
                  <span className="text-xs font-semibold bg-[#dcfce7] text-[#166534] px-2.5 py-0.5 rounded-full flex items-center gap-1 border border-[#bbf7d0]">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Verified Issuer
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#434655] mt-1 font-mono">
                  ID: {institution.institutionId} • Member since {institution.verifiedSince}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => openBlockExplorer(institution.walletAddress)}
                className="bg-[#eff4ff] hover:bg-[#dbe1ff] text-[#004ac6] border border-[#004ac6]/30 px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-colors"
              >
                <span>View On-Chain Registry</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-[#c3c6d7] shadow-sm">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#737686] block mb-1">
                Total Issued
              </span>
              <p className="text-3xl font-bold text-[#0b1c30]">{institution.totalIssued}</p>
              <span className="text-xs text-[#166534] font-medium mt-1 inline-block">
                All anchored to Ethereum
              </span>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-[#c3c6d7] shadow-sm">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#737686] block mb-1">
                Authorized Signers
              </span>
              <p className="text-3xl font-bold text-[#004ac6]">{institution.authorizedSigners} Multi-Sig</p>
              <span className="text-xs text-[#434655] font-medium mt-1 inline-block">
                Threshold: 2 of 3 approvals
              </span>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-[#c3c6d7] shadow-sm">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#737686] block mb-1">
                Active Programs
              </span>
              <p className="text-3xl font-bold text-[#0b1c30]">{institution.activePrograms} Curricula</p>
              <span className="text-xs text-[#434655] font-medium mt-1 inline-block">
                Web3 &amp; Computer Science
              </span>
            </div>
          </div>

          {/* TWO COLUMN: EDIT PROFILE (LEFT) & ON-CHAIN IDENTITY (RIGHT) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Edit Profile Form (7 Cols) */}
            <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-2xl border border-[#c3c6d7] shadow-sm">
              <h3 className="text-sm font-bold text-[#0b1c30] uppercase tracking-wider mb-6 pb-3 border-b border-[#c3c6d7]/60 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#004ac6]" />
                Institutional Settings
              </h3>

              <form onSubmit={handleSave} className="space-y-4 text-xs">
                <div>
                  <label className="block text-xs font-semibold text-[#0b1c30] uppercase tracking-wider mb-1.5">
                    Institution Official Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full p-2.5 bg-[#f8f9ff] border border-[#c3c6d7] rounded-xl text-sm text-[#0b1c30] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#004ac6]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0b1c30] uppercase tracking-wider mb-1.5">
                    Official Registrar Contact Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#737686] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-[#f8f9ff] border border-[#c3c6d7] rounded-xl text-sm text-[#0b1c30] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#004ac6]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0b1c30] uppercase tracking-wider mb-1.5">
                    Official Website URL
                  </label>
                  <div className="relative">
                    <Globe className="w-4 h-4 text-[#737686] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="url"
                      required
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-[#f8f9ff] border border-[#c3c6d7] rounded-xl text-sm text-[#0b1c30] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#004ac6]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0b1c30] uppercase tracking-wider mb-1.5">
                    Accreditation &amp; Consortium Membership
                  </label>
                  <textarea
                    rows={3}
                    value={accreditation}
                    onChange={(e) => setAccreditation(e.target.value)}
                    className="w-full p-3 bg-[#f8f9ff] border border-[#c3c6d7] rounded-xl text-xs text-[#0b1c30] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#004ac6]"
                  ></textarea>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="bg-[#004ac6] text-white px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-[#003ea8] transition-colors shadow-sm flex items-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Changes</span>
                  </button>
                </div>
              </form>
            </div>

            {/* On-Chain Identity & Smart Contract (5 Cols) */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-[#c3c6d7] shadow-sm">
                <h3 className="text-sm font-bold text-[#0b1c30] uppercase tracking-wider mb-4 pb-2 border-b border-[#c3c6d7]/60 flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-[#004ac6]" />
                  Cryptographic Key Identity
                </h3>

                <div className="space-y-4 text-xs">
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[#737686] font-semibold uppercase text-[11px]">
                        Whitelisted Issuer Wallet
                      </span>
                      <button
                        onClick={handleCopyWallet}
                        className="text-[11px] text-[#004ac6] hover:underline flex items-center gap-1 font-medium"
                      >
                        {copied ? <Check className="w-3 h-3 text-[#16a34a]" /> : <Copy className="w-3 h-3" />}
                        <span>{copied ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                    <p className="p-3 bg-[#f8f9ff] rounded-xl border border-[#c3c6d7] font-mono text-xs text-[#0b1c30] break-all select-all">
                      {institution.walletAddress}
                    </p>
                  </div>

                  <div className="p-4 bg-[#eff4ff] rounded-xl border border-[#c3c6d7]/60 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-[#434655]">Network Target:</span>
                      <span className="font-semibold text-[#004ac6]">Ethereum Testnet</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#434655]">Smart Contract:</span>
                      <span className="font-mono text-[#0b1c30]">EduProofRegistry.sol</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#434655]">Verification Protocol:</span>
                      <span className="font-semibold text-[#166534]">EIP-712 Typed Data</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
