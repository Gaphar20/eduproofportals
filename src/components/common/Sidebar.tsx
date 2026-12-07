import React from 'react';
import { useApp } from '../../context/AppContext';
import { AppPage } from '../../types';
import {
  LayoutDashboard,
  Award,
  FileCheck2,
  ScanLine,
  Building2,
  Settings,
  HelpCircle,
  BookOpen,
  LogOut,
  Wallet,
  ExternalLink,
  GraduationCap,
} from 'lucide-react';

interface SidebarProps {
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onCloseMobile }) => {
  const {
    currentPage,
    navigateTo,
    institution,
    logout,
    showToast,
    openBlockExplorer,
    walletAddress,
    isWalletConnected,
    isSepolia,
    isConnectingWallet,
    connectWallet,
    switchToSepolia,
  } = useApp();

  const navItems: { id: AppPage; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'issue', label: 'Issue Certificate', icon: Award },
    { id: 'certificates', label: 'Certificates', icon: FileCheck2 },
    { id: 'verify', label: 'Verification', icon: ScanLine },
    { id: 'profile', label: 'Institution Profile', icon: Building2 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleNav = (page: AppPage) => {
    navigateTo(page);
    if (onCloseMobile) onCloseMobile();
  };

  const activeWallet = walletAddress || institution.walletAddress;
  const truncatedWallet = `${activeWallet.slice(0, 6)}...${activeWallet.slice(-4)}`;

  return (
    <aside className="w-[280px] bg-[#eff4ff] border-r border-[#c3c6d7] flex flex-col h-screen fixed left-0 top-0 z-40 select-none">
      {/* Brand Header */}
      <div className="p-5 border-b border-[#c3c6d7]/70">
        <div 
          onClick={() => handleNav('dashboard')}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-[#004ac6] flex items-center justify-center text-white font-bold shadow-sm group-hover:scale-105 transition-transform">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-base font-bold text-[#004ac6] tracking-tight leading-tight">
              EduProof Portal
            </h1>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-[#16a34a] animate-pulse"></span>
              <p className="text-[11px] font-medium text-[#434655]">Ethereum Sepolia</p>
            </div>
          </div>
        </div>

        {/* Connect / Active Wallet Card */}
        <div className="mt-4 bg-white p-3 rounded-lg border border-[#c3c6d7]/80 shadow-[0_2px_6px_rgba(0,0,0,0.02)]">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-[#434655] font-medium flex items-center gap-1">
              <Wallet className="w-3.5 h-3.5 text-[#004ac6]" />
              Issuer Wallet
            </span>
            {isWalletConnected ? (
              isSepolia ? (
                <span className="text-[10px] font-semibold bg-[#dcfce7] text-[#166534] px-1.5 py-0.5 rounded">
                  Sepolia Connected
                </span>
              ) : (
                <button
                  onClick={switchToSepolia}
                  className="text-[10px] font-bold bg-[#fee2e2] text-[#991b1b] hover:bg-[#fecaca] px-1.5 py-0.5 rounded transition-colors"
                >
                  Switch Sepolia
                </button>
              )
            ) : (
              <button
                onClick={connectWallet}
                disabled={isConnectingWallet}
                className="text-[10px] font-bold bg-[#eff4ff] text-[#004ac6] hover:bg-[#dbe1ff] px-2 py-0.5 rounded transition-colors"
              >
                {isConnectingWallet ? 'Connecting...' : 'Connect'}
              </button>
            )}
          </div>
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-semibold text-[#0b1c30]">
              {isWalletConnected ? truncatedWallet : 'Not Connected'}
            </span>
            {isWalletConnected && (
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(activeWallet);
                  showToast('Wallet address copied to clipboard');
                }}
                title="Copy Address"
                className="text-[11px] text-[#004ac6] hover:underline font-medium"
              >
                Copy
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Navigation links */}
      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-[#737686]">
          Menu
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;

          return (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all text-left ${
                isActive
                  ? 'bg-[#004ac6] text-white shadow-sm font-semibold'
                  : 'text-[#434655] hover:bg-[#dce9ff] hover:text-[#004ac6]'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#434655]'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Bottom utility links */}
      <div className="p-3 border-t border-[#c3c6d7]/70 space-y-1 bg-[#eff4ff]">
        <button
          onClick={() => openBlockExplorer()}
          className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium text-[#434655] hover:bg-[#dce9ff] hover:text-[#004ac6] rounded-lg transition-colors"
        >
          <span className="flex items-center gap-2.5">
            <BookOpen className="w-4 h-4" />
            <span>Block Explorer</span>
          </span>
          <ExternalLink className="w-3.5 h-3.5 opacity-60" />
        </button>

        <button
          onClick={() => showToast('EduProof Documentation: Ethereum Testnet smart contracts v1.4')}
          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#434655] hover:bg-[#dce9ff] hover:text-[#004ac6] rounded-lg transition-colors"
        >
          <HelpCircle className="w-4 h-4" />
          <span>Support & Docs</span>
        </button>

        <button
          onClick={logout}
          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#ba1a1a] hover:bg-[#ffdad6] rounded-lg transition-colors mt-1"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};
