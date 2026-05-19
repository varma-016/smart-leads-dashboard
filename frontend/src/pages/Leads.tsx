import React, { useEffect, useState } from 'react';
import { leadService } from '../services/lead.service';
import { Lead, Pagination, LeadStatus, LeadSource } from '../types';
import { useAuth } from '../context/AuthContext';
import { useDebounce } from '../hooks/useDebounce';
import { LeadModal } from '../components/LeadModal';
import { Spinner } from '../components/Spinner';
import {
  Plus,
  Search,
  Filter,
  Download,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  User,
  Mail,
  Calendar,
  AlertCircle,
  FileSpreadsheet,
} from 'lucide-react';
import toast from 'react-hot-toast';

export const Leads: React.FC = () => {
  const { user } = useAuth();
  
  // Leads listing state
  const [leads, setLeads] = useState<Lead[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters state
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<string>('');
  const [source, setSource] = useState<string>('');
  const [sort, setSort] = useState<string>('latest');
  const [page, setPage] = useState<number>(1);

  // Debounced search term
  const debouncedSearch = useDebounce(search, 400);

  // Modal actions state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

  const fetchLeads = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await leadService.getLeads({
        search: debouncedSearch,
        status: status as LeadStatus || undefined,
        source: source as LeadSource || undefined,
        sort: sort as 'latest' | 'oldest',
        page,
        limit: 10,
      });
      setLeads(response.data);
      setPagination(response.pagination);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch leads');
      toast.error('Failed to load leads list');
    } finally {
      setLoading(false);
    }
  };

  // Trigger refetch on filter change
  useEffect(() => {
    setPage(1); // reset to first page when filters change
  }, [debouncedSearch, status, source, sort]);

  useEffect(() => {
    fetchLeads();
  }, [debouncedSearch, status, source, sort, page]);

  // Create or update submission
  const handleFormSubmit = async (data: Record<string, any>) => {
    try {
      if (selectedLead) {
        await leadService.updateLead(selectedLead._id, data);
        toast.success('Lead updated successfully!');
      } else {
        await leadService.createLead(data);
        toast.success('Lead created successfully!');
      }
      setIsModalOpen(false);
      setSelectedLead(null);
      fetchLeads();
    } catch (err: any) {
      toast.error(err.message || 'Action failed');
    }
  };

  // Delete lead handler
  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to permanently delete this lead?')) return;
    try {
      await leadService.deleteLead(id);
      toast.success('Lead deleted successfully');
      fetchLeads();
    } catch (err: any) {
      toast.error(err.message || 'Delete failed');
    }
  };

  // CSV Export handler
  const handleExportCSV = async () => {
    try {
      toast.loading('Preparing CSV export...', { id: 'csv-export' });
      await leadService.exportCSV();
      toast.success('CSV downloaded successfully!', { id: 'csv-export' });
    } catch (err: any) {
      toast.error(err.message || 'Export failed', { id: 'csv-export' });
    }
  };

  // Utility to map badges colors dynamically
  const getStatusBadge = (s: LeadStatus) => {
    const badges = {
      New: 'bg-blue-500/10 text-blue-600 border-blue-500/20 dark:bg-blue-500/20 dark:text-blue-400',
      Contacted: 'bg-amber-500/10 text-amber-600 border-amber-500/20 dark:bg-amber-500/20 dark:text-amber-400',
      Qualified: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:bg-emerald-500/20 dark:text-emerald-400',
      Lost: 'bg-rose-500/10 text-rose-600 border-rose-500/20 dark:bg-rose-500/20 dark:text-rose-400',
    };
    return badges[s] || 'bg-slate-500/10 text-slate-600';
  };

  const getSourceBadge = (src: LeadSource) => {
    const badges = {
      Website: 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20 dark:bg-indigo-500/20 dark:text-indigo-400',
      Instagram: 'bg-fuchsia-500/10 text-fuchsia-600 border-fuchsia-500/20 dark:bg-fuchsia-500/20 dark:text-fuchsia-400',
      Referral: 'bg-sky-500/10 text-sky-600 border-sky-500/20 dark:bg-sky-500/20 dark:text-sky-400',
    };
    return badges[src] || 'bg-slate-500/10 text-slate-600';
  };

  return (
    <div className="space-y-6">
      {/* Top action deck */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            Leads Pipeline
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">Manage and track your lead conversion process</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCSV}
            className="flex items-center justify-center px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all cursor-pointer"
          >
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </button>
          <button
            onClick={() => {
              setSelectedLead(null);
              setIsModalOpen(true);
            }}
            className="flex items-center justify-center px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-md shadow-blue-500/20 hover:shadow-blue-600/30 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Add Lead
          </button>
        </div>
      </div>

      {/* Filter panel */}
      <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {/* Search bar */}
          <div className="lg:col-span-2 relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search by Name or Email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-800 dark:text-slate-200"
            />
          </div>

          {/* Status */}
          <div>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-850 dark:text-slate-200 transition-all"
            >
              <option value="">All Statuses</option>
              <option value="New">New</option>
              <option value="Contacted">Contacted</option>
              <option value="Qualified">Qualified</option>
              <option value="Lost">Lost</option>
            </select>
          </div>

          {/* Source */}
          <div>
            <select
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-850 dark:text-slate-200 transition-all"
            >
              <option value="">All Sources</option>
              <option value="Website">Website</option>
              <option value="Instagram">Instagram</option>
              <option value="Referral">Referral</option>
            </select>
          </div>

          {/* Sort */}
          <div>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-850 dark:text-slate-200 transition-all"
            >
              <option value="latest">Sort: Latest</option>
              <option value="oldest">Sort: Oldest</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table listing */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Spinner size="md" />
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-20 text-center px-4">
            <AlertCircle className="w-10 h-10 text-rose-500 mb-3" />
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Failed to load leads</p>
            <p className="text-xs text-slate-400 mt-1">{error}</p>
          </div>
        ) : leads.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center px-4">
            <div className="p-4 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700/60 mb-4">
              <Plus className="w-8 h-8 text-slate-400" />
            </div>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">No leads found</p>
            <p className="text-xs text-slate-400 mt-1 max-w-xs">
              Try adjusting your filtering selections or add a brand new lead using the action button above.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-950/20 text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-850">
                  <th className="px-6 py-4">Name / Info</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Source</th>
                  <th className="px-6 py-4">Created By</th>
                  <th className="px-6 py-4">Created At</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-sm">
                {leads.map((lead) => {
                  const isOwner = user?.role === 'admin' || (lead.createdBy && lead.createdBy._id === user?.id);

                  return (
                    <tr
                      key={lead._id}
                      className="hover:bg-slate-50/50 dark:hover:bg-slate-850/20 transition-colors"
                    >
                      {/* Name / Info */}
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-800 dark:text-slate-200">
                          {lead.name}
                        </div>
                        {lead.notes && (
                          <div className="text-xs text-slate-400 mt-0.5 truncate max-w-[200px]" title={lead.notes}>
                            {lead.notes}
                          </div>
                        )}
                      </td>

                      {/* Email */}
                      <td className="px-6 py-4 text-slate-650 dark:text-slate-400 font-medium">
                        {lead.email}
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        <span
                          className={`px-2 py-0.5 border text-xs font-semibold rounded-full capitalize ${getStatusBadge(
                            lead.status
                          )}`}
                        >
                          {lead.status}
                        </span>
                      </td>

                      {/* Source */}
                      <td className="px-6 py-4">
                        <span
                          className={`px-2 py-0.5 border text-xs font-semibold rounded-full capitalize ${getSourceBadge(
                            lead.source
                          )}`}
                        >
                          {lead.source}
                        </span>
                      </td>

                      {/* Created By */}
                      <td className="px-6 py-4 text-slate-500 dark:text-slate-400">
                        {lead.createdBy?.name || 'Unknown'}
                      </td>

                      {/* Created At */}
                      <td className="px-6 py-4 text-slate-400 dark:text-slate-500 text-xs">
                        {new Date(lead.createdAt).toLocaleDateString()}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          {isOwner ? (
                            <>
                              <button
                                onClick={() => {
                                  setSelectedLead(lead);
                                  setIsModalOpen(true);
                                }}
                                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-blue-500 dark:hover:text-blue-400 hover:bg-blue-500/5 dark:hover:bg-blue-500/10 hover:border-blue-500/20 transition-all cursor-pointer"
                                title="Edit Lead"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDelete(lead._id)}
                                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-red-500 dark:hover:text-red-450 hover:bg-red-500/5 dark:hover:bg-red-500/10 hover:border-red-500/20 transition-all cursor-pointer"
                                title="Delete Lead"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          ) : (
                            <span className="text-xs text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                              Read Only
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination bar */}
        {pagination && pagination.totalPages > 1 && (
          <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/10">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Showing page <strong className="font-semibold text-slate-700 dark:text-slate-350">{pagination.page}</strong> of{' '}
              <strong className="font-semibold text-slate-700 dark:text-slate-350">{pagination.totalPages}</strong>
            </span>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                disabled={!pagination.hasPrevPage}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPage((prev) => Math.min(prev + 1, pagination.totalPages))}
                disabled={!pagination.hasNextPage}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition-all"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Reusable Lead Form Modal (Dynamic structure for adding/updating) */}
      <LeadModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedLead(null);
        }}
        onSubmit={handleFormSubmit}
        lead={selectedLead}
      />
    </div>
  );
};
