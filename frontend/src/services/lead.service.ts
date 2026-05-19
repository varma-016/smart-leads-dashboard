import api from './api';
import { Lead, Pagination, LeadStats } from '../types';

interface GetLeadsParams {
  status?: string;
  source?: string;
  search?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

interface LeadsResponse {
  success: boolean;
  message: string;
  data: Lead[];
  pagination: Pagination;
}

interface SingleLeadResponse {
  success: boolean;
  message: string;
  data: Lead;
}

interface StatsResponse {
  success: boolean;
  message: string;
  data: LeadStats;
}

export const leadService = {
  getLeads: async (params: GetLeadsParams): Promise<LeadsResponse> => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([_, v]) => v !== undefined && v !== '')
    );
    const response = await api.get<LeadsResponse>('/leads', { params: cleanParams });
    return response.data;
  },

  getLeadById: async (id: string): Promise<Lead> => {
    const response = await api.get<SingleLeadResponse>(`/leads/${id}`);
    return response.data.data;
  },

  createLead: async (leadData: Partial<Lead>): Promise<Lead> => {
    const response = await api.post<SingleLeadResponse>('/leads', leadData);
    return response.data.data;
  },

  updateLead: async (id: string, leadData: Partial<Lead>): Promise<Lead> => {
    const response = await api.put<SingleLeadResponse>(`/leads/${id}`, leadData);
    return response.data.data;
  },

  deleteLead: async (id: string): Promise<void> => {
    await api.delete(`/leads/${id}`);
  },

  getStats: async (): Promise<LeadStats> => {
    const response = await api.get<StatsResponse>('/leads/stats');
    return response.data.data;
  },

  getCSVExportUrl: (): string => {
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    return `${API_URL}/leads/export/csv`;
  },

  exportCSV: async (): Promise<void> => {
    const response = await api.get('/leads/export/csv', {
      responseType: 'blob',
    });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `leads-export-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.parentNode?.removeChild(link);
  },
};
