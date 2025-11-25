import React from 'react';

export const ArcReactor: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <div className="absolute inset-0 rounded-full border-2 border-cyan-500 opacity-50 animate-pulse"></div>
      <div className="absolute inset-2 rounded-full border border-cyan-300 opacity-80 animate-[spin_4s_linear_infinite]"></div>
      <div className="absolute inset-4 rounded-full border border-white opacity-30 animate-[spin_2s_linear_infinite_reverse]"></div>
      <div className="w-4 h-4 bg-white rounded-full shadow-[0_0_15px_#00ffff]"></div>
    </div>
  );
};