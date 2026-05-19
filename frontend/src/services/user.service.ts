import api from './api';
import { User } from '../types';

interface UsersResponse {
  success: boolean;
  message: string;
  data: User[];
}

interface SingleUserResponse {
  success: boolean;
  message: string;
  data: User;
}

export const userService = {
  getAllUsers: async (): Promise<User[]> => {
    const response = await api.get<UsersResponse>('/users');
    return response.data.data;
  },

  updateUserRole: async (id: string, role: 'admin' | 'sales'): Promise<User> => {
    const response = await api.put<SingleUserResponse>(`/users/${id}/role`, { role });
    return response.data.data;
  },

  deleteUser: async (id: string): Promise<void> => {
    await api.delete(`/users/${id}`);
  },
};
