export type UserRole = 'admin' | 'sales';
export type LeadStatus = 'New' | 'Contacted' | 'Qualified' | 'Lost';
export type LeadSource = 'Website' | 'Instagram' | 'Referral';
export interface IUserPayload {
    id: string;
    email: string;
    role: UserRole;
}
export interface ApiResponse<T = unknown> {
    success: boolean;
    message: string;
    data?: T;
    error?: string;
}
export interface PaginationMeta {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
}
export interface PaginatedResponse<T> {
    success: boolean;
    message: string;
    data: T[];
    pagination: PaginationMeta;
}
export interface LeadFilters {
    status?: LeadStatus;
    source?: LeadSource;
    search?: string;
    sort?: 'latest' | 'oldest';
    page?: number;
    limit?: number;
}
//# sourceMappingURL=index.d.ts.map