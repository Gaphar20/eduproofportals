import React from 'react';
import { useApp } from '../../context/AppContext';
import { GraduationCap, ShieldCheck, Bell, Wallet, Menu, X } from 'lucide-react';

export const Header: React.FC = () => {
  const { currentPage, navigateTo, isLoggedIn, logout } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  return (
    <header className="bg-[#f8f9ff]/90 backdrop-blur-md border-b border-[#c3c6d7]/60 sticky top-0 z-50">
      <div className="flex justify-between items-center w-full px-4 sm:px-8 max-w-[1280px] mx-auto h-16">
        {/* Brand */}
        <div 
          onClick={() => navigateTo('landing')}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-[#004ac6] flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-[#004ac6] tracking-tight flex items-center gap-1.5">
              EduProof
              <span className="text-[10px] uppercase font-semibold tracking-wider bg-[#dbe1ff] text-[#003ea8] px-1.5 py-0.5 rounded">Portal</span>
            </div>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 h-full">
          <button
            onClick={() => navigateTo('landing')}
            className={`h-full flex items-center text-xs font-semibold uppercase tracking-wider transition-colors duration-150 ${
              currentPage === 'landing'
                ? 'text-[#004ac6] border-b-2 border-[#004ac6] font-bold'
                : 'text-[#434655] hover:text-[#004ac6]'
            }`}
          >
            Home
          </button>
          
          <button
            onClick={() => {
              if (currentPage !== 'landing') {
                navigateTo('landing');
                setTimeout(() => {
                  document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
                }, 100);
              } else {
                document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
              }
            }}
            className="h-full flex items-center text-xs font-semibold uppercase tracking-wider text-[#434655] hover:text-[#004ac6] transition-colors duration-150"
          >
            How It Works
          </button>

          <button
            onClick={() => navigateTo('verify')}
            className={`h-full flex items-center text-xs font-semibold uppercase tracking-wider transition-colors duration-150 ${
              currentPage === 'verify'
                ? 'text-[#004ac6] border-b-2 border-[#004ac6] font-bold'
                : 'text-[#434655] hover:text-[#004ac6]'
            }`}
          >
            Verify Certificate
          </button>
        </nav>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          {/* Quick Verification indicator badge */}
          <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#dcfce7] text-[#166534] text-xs font-medium border border-[#bbf7d0]">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Ethereum Testnet</span>
          </div>

          {isLoggedIn ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigateTo('dashboard')}
                className="bg-[#004ac6] text-white px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider hover:bg-[#003ea8] transition-colors shadow-sm"
              >
                Dashboard
              </button>
              <button
                onClick={logout}
                className="text-xs text-[#434655] hover:text-[#ba1a1a] px-2 py-1 font-medium transition-colors"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <button
              onClick={() => navigateTo('login')}
              className="bg-[#004ac6] text-white px-5 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider hover:bg-[#003ea8] transition-colors shadow-sm flex items-center gap-1.5"
            >
              Institution Login
            </button>
          )}

          {/* Mobile menu trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-[#434655] hover:text-[#004ac6] rounded-lg"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-[#c3c6d7] px-4 py-4 space-y-3 shadow-lg">
          <button
            onClick={() => {
              navigateTo('landing');
              setMobileMenuOpen(false);
            }}
            className="block w-full text-left py-2 text-sm font-semibold text-[#0b1c30] hover:text-[#004ac6]"
          >
            Home
          </button>
          <button
            onClick={() => {
              navigateTo('landing');
              setMobileMenuOpen(false);
              setTimeout(() => {
                document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
              }, 100);
            }}
            className="block w-full text-left py-2 text-sm font-semibold text-[#0b1c30] hover:text-[#004ac6]"
          >
            How It Works
          </button>
          <button
            onClick={() => {
              navigateTo('verify');
              setMobileMenuOpen(false);
            }}
            className="block w-full text-left py-2 text-sm font-semibold text-[#004ac6] hover:underline"
          >
            Verify Certificate
          </button>
          <div className="pt-2 border-t border-[#c3c6d7]/40 flex flex-col gap-2">
            {isLoggedIn ? (
              <>
                <button
                  onClick={() => {
                    navigateTo('dashboard');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full bg-[#004ac6] text-white py-2.5 rounded-lg text-sm font-semibold text-center"
                >
                  Go to Dashboard
                </button>
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-2 text-sm text-[#ba1a1a] font-medium text-center"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <button
                onClick={() => {
                  navigateTo('login');
                  setMobileMenuOpen(false);
                }}
                className="w-full bg-[#004ac6] text-white py-2.5 rounded-lg text-sm font-semibold text-center"
              >
                Institution Login
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
