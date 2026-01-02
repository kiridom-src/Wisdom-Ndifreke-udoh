
import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  trend?: 'up' | 'down' | 'neutral';
  prefix?: string;
  suffix?: string;
}

export const StatCard: React.FC<StatCardProps> = ({ label, value, trend, prefix, suffix }) => {
  const getTrendColor = () => {
    if (trend === 'up') return 'text-emerald-600 dark:text-emerald-400';
    if (trend === 'down') return 'text-rose-600 dark:text-rose-400';
    return 'text-zinc-500 dark:text-zinc-400';
  };

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 rounded-xl shadow-sm transition-colors duration-300">
      <p className="text-zinc-500 dark:text-zinc-500 text-xs font-semibold uppercase tracking-wider mb-1">{label}</p>
      <div className="flex items-baseline gap-1">
        {prefix && <span className="text-zinc-400 dark:text-zinc-500 text-lg font-medium">{prefix}</span>}
        <span className={`text-2xl font-bold font-mono ${getTrendColor()}`}>
          {value}
        </span>
        {suffix && <span className="text-zinc-400 dark:text-zinc-500 text-sm">{suffix}</span>}
      </div>
    </div>
  );
};
