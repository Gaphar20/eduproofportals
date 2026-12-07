import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Search, Bell, Wallet, Menu, User, CheckCircle2, ShieldCheck, ArrowRight } from 'lucide-react';

interface AdminTopBarProps {
  onOpenMobileSidebar?: () => void;
}

export const AdminTopBar: React.FC<AdminTopBarProps> = ({ onOpenMobileSidebar }) => {
  const {
    institution,
    navigateTo,
    openVerifyWithQuery,
    certificates,
    activities,
    openBlockExplorer,
    showToast,
    walletAddress,
    isWalletConnected,
    isSepolia,
    isConnectingWallet,
    connectWallet,
    switchToSepolia,
  } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    // Search in existing certificates
    const term = searchQuery.trim().toLowerCase();
    const found = certificates.find(
      (c) => c.id.toLowerCase().includes(term) || c.studentName.toLowerCase().includes(term)
    );

    if (found) {
      navigateTo('certificate-details', found.id);
      showToast(`Found certificate for ${found.studentName}`);
    } else {
      openVerifyWithQuery(searchQuery.trim());
    }
  };

  const activeWallet = walletAddress || institution.walletAddress;
  const truncatedWallet = `${activeWallet.slice(0, 6)}...${activeWallet.slice(-4)}`;

  const getInitials = (nameStr: string) => {
    if (!nameStr) return 'INS';
    const clean = nameStr.replace(/[^a-zA-Z0-9\s]/g, '').trim();
    const parts = clean.split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 3).toUpperCase();
    return parts.map((p) => p[0]).join('').slice(0, 3).toUpperCase();
  };

  return (
    <header className="h-16 bg-white border-b border-[#c3c6d7] sticky top-0 z-30 px-4 sm:px-8 flex items-center justify-between gap-4">
      {/* Left: Mobile menu toggle + Search bar */}
      <div className="flex items-center gap-3 flex-1 max-w-xl">
        {onOpenMobileSidebar && (
          <button
            onClick={onOpenMobileSidebar}
            className="md:hidden p-2 text-[#434655] hover:text-[#004ac6] rounded-lg"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <form onSubmit={handleSearchSubmit} className="relative w-full">
          <Search className="w-4 h-4 text-[#737686] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search certificates by ID or student name..."
            className="w-full bg-[#f8f9ff] border border-[#c3c6d7] rounded-lg pl-10 pr-4 py-2 text-sm text-[#0b1c30] placeholder-[#737686] focus:outline-none focus:ring-2 focus:ring-[#004ac6] focus:bg-white transition-colors"
          />
        </form>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-3">
        {/* Wallet Control */}
        {!isWalletConnected ? (
          <button
            onClick={() => connectWallet()}
            disabled={isConnectingWallet}
            className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#eff4ff] border border-[#004ac6]/40 hover:bg-[#dbe1ff] text-[#004ac6] text-xs font-bold transition-all shadow-xs"
            title="Connect Ethereum Sepolia Wallet"
          >
            <Wallet className="w-3.5 h-3.5" />
            <span>{isConnectingWallet ? 'Connecting...' : 'Connect Wallet'}</span>
          </button>
        ) : !isSepolia ? (
          <button
            onClick={() => switchToSepolia()}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#fef2f2] border border-[#f87171] hover:bg-[#fee2e2] text-[#991b1b] text-xs font-bold transition-all"
            title="Click to switch to Ethereum Sepolia"
          >
            <span className="w-2 h-2 rounded-full bg-[#ef4444] animate-pulse"></span>
            <span>Switch to Sepolia</span>
          </button>
        ) : (
          <div
            onClick={() => openBlockExplorer()}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#f8f9ff] border border-[#c3c6d7] hover:border-[#004ac6] cursor-pointer transition-colors"
            title="Connected to Sepolia. Click to view Testnet Explorer"
          >
            <span className="w-2 h-2 rounded-full bg-[#16a34a]"></span>
            <span className="font-mono text-xs text-[#0b1c30] font-medium">{truncatedWallet}</span>
            <span className="text-[10px] uppercase font-semibold text-[#004ac6] bg-[#dbe1ff] px-1.5 py-0.5 rounded">
              Sepolia
            </span>
          </div>
        )}

        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 text-[#434655] hover:text-[#004ac6] hover:bg-[#eff4ff] rounded-lg transition-colors"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#004ac6]"></span>
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-[#c3c6d7] py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="px-4 py-2 border-b border-[#c3c6d7]/50 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#0b1c30]">Recent Activity</span>
                <span className="text-[11px] text-[#004ac6] font-medium">Ethereum Testnet</span>
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-[#c3c6d7]/30">
                {activities.slice(0, 3).map((act) => (
                  <div key={act.id} className="p-3 hover:bg-[#f8f9ff] transition-colors text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-[#0b1c30] flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#16a34a]" />
                        {act.title}
                      </span>
                      <span className="text-[10px] text-[#737686]">{act.timeAgo}</span>
                    </div>
                    <p className="text-[#434655] font-mono text-[11px] truncate">{act.txHash}</p>
                  </div>
                ))}
              </div>
              <div className="p-2 border-t border-[#c3c6d7]/50 text-center">
                <button
                  onClick={() => {
                    setShowNotifications(false);
                    openBlockExplorer();
                  }}
                  className="text-xs font-semibold text-[#004ac6] hover:underline flex items-center justify-center gap-1 w-full"
                >
                  View Block Explorer <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Institution Avatar */}
        <div
          onClick={() => navigateTo('profile')}
          className="flex items-center gap-2 pl-2 border-l border-[#c3c6d7] cursor-pointer group"
          title="View Institution Profile"
        >
          <div className="w-8 h-8 rounded-full bg-[#dbe1ff] border border-[#004ac6]/30 flex items-center justify-center text-[#004ac6] font-bold text-xs group-hover:ring-2 group-hover:ring-[#004ac6]/30 transition-all">
            {getInitials(institution.name)}
          </div>
          <div className="hidden lg:block text-left">
            <p className="text-xs font-bold text-[#0b1c30] leading-none group-hover:text-[#004ac6] transition-colors">
              {institution.name}
            </p>
            <p className="text-[10px] text-[#737686] mt-0.5">Admin Portal</p>
          </div>
        </div>
      </div>
    </header>
  );
};
