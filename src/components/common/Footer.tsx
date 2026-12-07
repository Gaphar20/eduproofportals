import React from 'react';
import { useApp } from '../../context/AppContext';
import { GraduationCap, ShieldCheck, ExternalLink } from 'lucide-react';

export const Footer: React.FC = () => {
  const { navigateTo, openBlockExplorer } = useApp();

  return (
    <footer className="bg-[#eff4ff] border-t border-[#c3c6d7] w-full py-8 mt-auto">
      <div className="w-full px-4 sm:px-8 max-w-[1280px] mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#004ac6] flex items-center justify-center text-white">
            <GraduationCap className="w-4 h-4" />
          </div>
          <div>
            <span className="text-lg font-bold text-[#0b1c30] tracking-tight">EduProof</span>
            <span className="text-xs text-[#434655] ml-2">Portal</span>
          </div>
        </div>

        <nav className="flex flex-wrap justify-center gap-6 text-xs font-semibold uppercase tracking-wider text-[#434655]">
          <button onClick={() => navigateTo('landing')} className="hover:text-[#004ac6] transition-colors">
            About
          </button>
          <button 
            onClick={() => {
              navigateTo('landing');
              setTimeout(() => {
                document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
              }, 100);
            }} 
            className="hover:text-[#004ac6] transition-colors"
          >
            How It Works
          </button>
          <button onClick={() => navigateTo('verify')} className="text-[#004ac6] hover:underline transition-colors font-bold">
            Verify Certificate
          </button>
          <button 
            onClick={() => openBlockExplorer()}
            className="hover:text-[#004ac6] transition-colors flex items-center gap-1"
          >
            Testnet Registry <ExternalLink className="w-3 h-3" />
          </button>
        </nav>

        <div className="flex items-center gap-2 text-xs text-[#434655]">
          <ShieldCheck className="w-4 h-4 text-[#16a34a]" />
          <span>© 2026 EduProof. Verified on Ethereum Testnet.</span>
        </div>
      </div>
    </footer>
  );
};
