import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

export const Unauthorized: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm">
      <div className="p-4 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-500 mb-4 animate-bounce">
        <ShieldAlert className="w-12 h-12" />
      </div>
      <h2 className="text-xl font-bold text-slate-800 dark:text-slate-50">
        Access Denied
      </h2>
      <p className="mt-2 text-sm text-slate-400 dark:text-slate-500 max-w-sm">
        You do not have the required permissions to view this system page. Please contact your administrator if you believe this is an error.
      </p>
      <Link
        to="/"
        className="mt-6 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold shadow-md shadow-blue-500/10 hover:shadow-blue-600/20 transition-all duration-200"
      >
        Return to Dashboard
      </Link>
    </div>
  );
};
