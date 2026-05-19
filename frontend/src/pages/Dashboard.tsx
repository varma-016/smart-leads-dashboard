import React, { useEffect, useState } from 'react';
import { leadService } from '../services/lead.service';
import { LeadStats } from '../types';
import { Card } from '../components/Card';
import { PageLoader } from '../components/Spinner';
import { Users, UserCheck, Flame, Trash2, HelpCircle, Share2, Compass, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<LeadStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await leadService.getStats();
      setStats(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load stats');
      toast.error('Failed to load stats');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) return <PageLoader />;

  if (error || !stats) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 text-center min-h-[400px]">
        <AlertCircle className="w-12 h-12 text-rose-500 mb-4" />
        <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
          Something went wrong
        </h3>
        <p className="text-sm text-slate-400 mt-2 max-w-sm">
          {error || 'We could not fetch the dashboard stats. Please try again.'}
        </p>
        <button
          onClick={fetchStats}
          className="mt-6 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold shadow-md shadow-blue-500/10 transition-all"
        >
          Try Again
        </button>
      </div>
    );
  }

  const { total, byStatus = {} as any, bySource = {} as any } = stats;

  const statCards = [
    {
      title: 'Total Leads',
      value: total,
      icon: Users,
      description: 'Accumulated leads database',
      colorClass: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
    },
    {
      title: 'Qualified Leads',
      value: byStatus['Qualified'] || 0,
      icon: UserCheck,
      description: 'Ready for sales closing',
      colorClass: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
    },
    {
      title: 'Pending Action',
      value: (byStatus['New'] || 0) + (byStatus['Contacted'] || 0),
      icon: Flame,
      description: 'Needs urgent followups',
      colorClass: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
    },
    {
      title: 'Lost Deals',
      value: byStatus['Lost'] || 0,
      icon: Trash2,
      description: 'Non-converting prospects',
      colorClass: 'text-rose-500 bg-rose-500/10 border-rose-500/20',
    },
  ];

  // Helper for computing bar percentages
  const percentOfTotal = (count: number) => {
    if (total === 0) return '0%';
    return `${Math.round((count / total) * 100)}%`;
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Upper Metrics Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card, idx) => (
          <Card key={idx} {...card} />
        ))}
      </div>

      {/* Mid Visuals Breakdown Section */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Status Breakdown card */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-6">
          <div>
            <h4 className="text-base font-bold text-slate-800 dark:text-slate-100">
              Leads by Status
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">Pipeline status segmentation breakdown</p>
          </div>

          <div className="space-y-4">
            {['New', 'Contacted', 'Qualified', 'Lost'].map((status) => {
              const count = byStatus[status] || 0;
              const percent = percentOfTotal(count);
              const colors: Record<string, string> = {
                New: 'bg-blue-500',
                Contacted: 'bg-amber-500',
                Qualified: 'bg-emerald-500',
                Lost: 'bg-rose-500',
              };

              return (
                <div key={status} className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{status}</span>
                    <span className="text-slate-400 font-medium">
                      {count} ({percent})
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800/60 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${colors[status] || 'bg-slate-500'} transition-all duration-500`}
                      style={{ width: percent }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Source Breakdown card */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-6">
          <div>
            <h4 className="text-base font-bold text-slate-800 dark:text-slate-100">
              Leads by Source Origin
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">Top performing marketing acquisition origins</p>
          </div>

          <div className="space-y-4">
            {['Website', 'Instagram', 'Referral'].map((source) => {
              const count = bySource[source] || 0;
              const percent = percentOfTotal(count);
              const colors: Record<string, string> = {
                Website: 'bg-indigo-500',
                Instagram: 'bg-fuchsia-500',
                Referral: 'bg-sky-500',
              };

              return (
                <div key={source} className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{source}</span>
                    <span className="text-slate-400 font-medium">
                      {count} ({percent})
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800/60 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${colors[source] || 'bg-slate-500'} transition-all duration-500`}
                      style={{ width: percent }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
