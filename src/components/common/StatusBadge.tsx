import React from 'react';

interface StatusBadgeProps {
  status: 'Coming Soon' | 'In Development' | 'Integration planned' | 'Not connected' | string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const getStyles = () => {
    switch (status) {
      case 'Coming Soon':
      case 'Integration planned':
        return 'bg-[#162338] text-[#F4B860] border-[#1E293B]';
      case 'In Development':
        return 'bg-[#162338] text-[#19C5D8] border-[#1E293B]';
      case 'Not connected':
        return 'bg-[#162338] text-[#94A3B8] border-[#1E293B]';
      default:
        return 'bg-[#162338] text-[#27C98B] border-[#1E293B]';
    }
  };

  return (
    <span className={`px-2.5 py-1 rounded text-xs font-medium border ${getStyles()}`}>
      {status}
    </span>
  );
};
