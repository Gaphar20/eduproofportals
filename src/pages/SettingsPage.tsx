import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Sidebar } from '../components/common/Sidebar';
import { AdminTopBar } from '../components/common/AdminTopBar';
import {
  Settings,
  Bell,
  Key,
  Shield,
  Blocks,
  Save,
  Check,
  ToggleLeft,
  ToggleRight,
  Info,
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { showToast } = useApp();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [emailAlerts, setEmailAlerts] = useState(true);
  const [instantSync, setInstantSync] = useState(true);
  const [gasOptimization, setGasOptimization] = useState(true);
  const [publicDirectory, setPublicDirectory] = useState(true);

  const handleSaveSettings = () => {
    showToast('Platform preferences saved successfully');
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

        <main className="flex-1 p-4 sm:p-8 max-w-[1000px] w-full mx-auto space-y-8">
          {/* Header */}
          <div className="bg-white p-6 rounded-2xl border border-[#c3c6d7] shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0b1c30] tracking-tight">
              Portal Settings
            </h1>
            <p className="text-xs sm:text-sm text-[#434655] mt-1">
              Configure your institutional blockchain synchronization parameters and security controls.
            </p>
          </div>

          <div className="space-y-6">
            {/* Blockchain Network Settings */}
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#c3c6d7] shadow-sm">
              <h3 className="text-sm font-bold text-[#0b1c30] uppercase tracking-wider mb-4 pb-2 border-b border-[#c3c6d7]/60 flex items-center gap-2">
                <Blocks className="w-4 h-4 text-[#004ac6]" />
                Blockchain Network Configuration
              </h3>

              <div className="space-y-4 text-xs">
                <div className="flex items-center justify-between py-2 border-b border-[#c3c6d7]/40">
                  <div>
                    <span className="font-semibold text-[#0b1c30] block text-sm">Target Network</span>
                    <span className="text-[#737686]">Ethereum Testnet (Sepolia Consensus Protocol)</span>
                  </div>
                  <span className="bg-[#dcfce7] text-[#166534] font-bold px-2.5 py-1 rounded-full text-xs border border-[#bbf7d0]">
                    Connected
                  </span>
                </div>

                <div className="flex items-center justify-between py-2 border-b border-[#c3c6d7]/40">
                  <div>
                    <span className="font-semibold text-[#0b1c30] block">Instant On-Chain Sync</span>
                    <span className="text-[#737686]">Anchor certificate hashes immediately upon issuance</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInstantSync(!instantSync)}
                    className="text-[#004ac6] focus:outline-none"
                  >
                    {instantSync ? (
                      <div className="w-11 h-6 bg-[#004ac6] rounded-full flex items-center justify-end px-1">
                        <div className="w-4 h-4 bg-white rounded-full"></div>
                      </div>
                    ) : (
                      <div className="w-11 h-6 bg-[#c3c6d7] rounded-full flex items-center px-1">
                        <div className="w-4 h-4 bg-white rounded-full"></div>
                      </div>
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between py-2">
                  <div>
                    <span className="font-semibold text-[#0b1c30] block">EIP-712 Gas Optimization</span>
                    <span className="text-[#737686]">Compress Merkle proofs for minimal transaction overhead</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setGasOptimization(!gasOptimization)}
                    className="text-[#004ac6] focus:outline-none"
                  >
                    {gasOptimization ? (
                      <div className="w-11 h-6 bg-[#004ac6] rounded-full flex items-center justify-end px-1">
                        <div className="w-4 h-4 bg-white rounded-full"></div>
                      </div>
                    ) : (
                      <div className="w-11 h-6 bg-[#c3c6d7] rounded-full flex items-center px-1">
                        <div className="w-4 h-4 bg-white rounded-full"></div>
                      </div>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Notification Preferences */}
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#c3c6d7] shadow-sm">
              <h3 className="text-sm font-bold text-[#0b1c30] uppercase tracking-wider mb-4 pb-2 border-b border-[#c3c6d7]/60 flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#004ac6]" />
                Verification &amp; Alert Notifications
              </h3>

              <div className="space-y-4 text-xs">
                <div className="flex items-center justify-between py-2 border-b border-[#c3c6d7]/40">
                  <div>
                    <span className="font-semibold text-[#0b1c30] block">Public Verification Alerts</span>
                    <span className="text-[#737686]">Receive email when an employer or third party queries a certificate</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEmailAlerts(!emailAlerts)}
                    className="text-[#004ac6] focus:outline-none"
                  >
                    {emailAlerts ? (
                      <div className="w-11 h-6 bg-[#004ac6] rounded-full flex items-center justify-end px-1">
                        <div className="w-4 h-4 bg-white rounded-full"></div>
                      </div>
                    ) : (
                      <div className="w-11 h-6 bg-[#c3c6d7] rounded-full flex items-center px-1">
                        <div className="w-4 h-4 bg-white rounded-full"></div>
                      </div>
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between py-2">
                  <div>
                    <span className="font-semibold text-[#0b1c30] block">Institutional Registry Directory</span>
                    <span className="text-[#737686]">List Web3Bridge Academy in the public verified institutions directory</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPublicDirectory(!publicDirectory)}
                    className="text-[#004ac6] focus:outline-none"
                  >
                    {publicDirectory ? (
                      <div className="w-11 h-6 bg-[#004ac6] rounded-full flex items-center justify-end px-1">
                        <div className="w-4 h-4 bg-white rounded-full"></div>
                      </div>
                    ) : (
                      <div className="w-11 h-6 bg-[#c3c6d7] rounded-full flex items-center px-1">
                        <div className="w-4 h-4 bg-white rounded-full"></div>
                      </div>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-end">
              <button
                onClick={handleSaveSettings}
                className="bg-[#004ac6] text-white px-8 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-[#003ea8] transition-colors shadow-md flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>Save All Settings</span>
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
