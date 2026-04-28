import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const SeverityBadge = ({ severity, className }) => {
  const variants = {
    'None': 'bg-green-100 text-green-700 border-green-200',
    'Low': 'bg-blue-100 text-blue-700 border-blue-200',
    'Moderate': 'bg-yellow-100 text-yellow-700 border-yellow-200',
    'High': 'bg-orange-100 text-orange-700 border-orange-200',
    'Critical': 'bg-red-100 text-red-700 border-red-200 animate-pulse',
  };

  return (
    <span className={twMerge(
      'px-3 py-1 rounded-full text-xs font-bold border',
      variants[severity] || 'bg-slate-100 text-slate-700',
      className
    )}>
      {severity}
    </span>
  );
};

export default SeverityBadge;
