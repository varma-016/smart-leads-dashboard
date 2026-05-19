import api from './api';
import { User } from '../types';

interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: User;
  };
}

interface MeResponse {
  success: boolean;
  message: string;
  data: User;
}

export const authService = {
  login: async (credentials: Record<string, string>): Promise<AuthResponse['data']> => {
    const response = await api.post<AuthResponse>('/auth/login', credentials);
    return response.data.data;
  },

  register: async (userData: Record<string, string>): Promise<AuthResponse['data']> => {
    const response = await api.post<AuthResponse>('/auth/register', userData);
    return response.data.data;
  },

  getMe: async (): Promise<User> => {
    const response = await api.get<MeResponse>('/auth/me');
    return response.data.data;
  },
};
