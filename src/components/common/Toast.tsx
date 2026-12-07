import React from 'react';
import { useApp } from '../../context/AppContext';
import { CheckCircle, Info } from 'lucide-react';

export const Toast: React.FC = () => {
  const { toastMessage } = useApp();

  if (!toastMessage) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-5 duration-200 pointer-events-none">
      <div className="bg-[#0b1c30] text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-[#213145] max-w-md">
        <CheckCircle className="w-5 h-5 text-[#16a34a] shrink-0" />
        <p className="text-xs sm:text-sm font-medium leading-tight">{toastMessage}</p>
      </div>
    </div>
  );
};
