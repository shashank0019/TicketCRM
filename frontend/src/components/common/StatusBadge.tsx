import React from 'react';

interface StatusBadgeProps {
  value: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ value }) => {
  const getBadgeStyles = (val: string) => {
    const formatted = val.toUpperCase();

    switch (formatted) {
      case 'ACTIVE':
      case 'CONFIRMED':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      
      case 'LEAD':
      case 'DRAFT':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      
      case 'INACTIVE':
      case 'CANCELLED':
        return 'bg-rose-50 text-rose-700 border-rose-200';

      case 'WHOLESALE':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';

      case 'DISTRIBUTOR':
        return 'bg-purple-50 text-purple-700 border-purple-200';

      case 'RETAIL':
        return 'bg-blue-50 text-blue-700 border-blue-200';

      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider border ${getBadgeStyles(
        value
      )}`}
    >
      {value.toLowerCase()}
    </span>
  );
};
