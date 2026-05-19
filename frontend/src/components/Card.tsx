import React from 'react';
import { LucideIcon } from 'lucide-react';

interface CardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  trend?: {
    value: string;
    positive: boolean;
  };
  colorClass?: string;
}

export const Card: React.FC<CardProps> = ({
  title,
  value,
  icon: Icon,
  description,
  trend,
  colorClass = 'text-blue-500 bg-blue-500/10 border-blue-500/20',
}) => {
  return (
    <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-all duration-300 hover:shadow-md">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
          {title}
        </span>
        <div className={`p-2.5 rounded-xl border ${colorClass}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="mt-4">
        <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
          {value}
        </h3>

        {/* Optional description and trend */}
        {(trend || description) && (
          <div className="flex items-center mt-2 space-x-2 text-xs">
            {trend && (
              <span
                className={`font-semibold ${
                  trend.positive
                    ? 'text-emerald-600 dark:text-emerald-500'
                    : 'text-rose-600 dark:text-rose-500'
                }`}
              >
                {trend.value}
              </span>
            )}
            {description && (
              <span className="text-slate-400 dark:text-slate-500">
                {description}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
