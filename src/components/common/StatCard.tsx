import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon: React.ReactNode;
  iconBgColor?: string;
  trendPositive?: boolean;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subtext,
  icon,
  iconBgColor = 'bg-[#dbe1ff] text-[#004ac6]',
  trendPositive,
}) => {
  return (
    <div className="bg-white rounded-xl border border-[#c3c6d7] p-6 shadow-[0_2px_8px_rgba(0,0,0,0.02)] relative overflow-hidden flex flex-col justify-between hover:border-[#004ac6]/50 transition-all group">
      {/* Subtle top right decorative curve */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-[#eff4ff]/60 rounded-bl-full pointer-events-none group-hover:bg-[#dbe1ff]/40 transition-colors"></div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${iconBgColor}`}>
            {icon}
          </div>
        </div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#434655] mb-1">
          {label}
        </p>
        <h3 className="text-3xl sm:text-4xl font-bold text-[#0b1c30] tracking-tight">
          {value}
        </h3>
      </div>

      {subtext && (
        <div className="mt-4 pt-3 border-t border-[#c3c6d7]/40 flex items-center gap-1.5 text-xs font-medium text-[#166534]">
          {trendPositive !== undefined && (
            <span className="inline-block">↗</span>
          )}
          <span>{subtext}</span>
        </div>
      )}
    </div>
  );
};
