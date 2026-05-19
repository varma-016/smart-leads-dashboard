import React from 'react';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const Spinner: React.FC<SpinnerProps> = ({ size = 'md', className = '' }) => {
  const sizeClasses = {
    sm: 'w-4 h-4 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4',
  };

  return (
    <div className={`flex justify-center items-center ${className}`}>
      <div
        className={`${sizeClasses[size]} border-t-blue-600 border-gray-200 dark:border-gray-700 rounded-full animate-spin`}
        role="status"
        aria-label="loading"
      />
    </div>
  );
};

export const PageLoader: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
      <Spinner size="lg" />
      <p className="mt-4 text-slate-600 dark:text-slate-400 font-medium">
        Loading Smart Leads Dashboard...
      </p>
    </div>
  );
};
