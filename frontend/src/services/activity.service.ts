import api from './api';
import { Activity } from '../types';

interface ActivitiesResponse {
  success: boolean;
  message: string;
  data: Activity[];
}

export const activityService = {
  getActivities: async (): Promise<Activity[]> => {
    const response = await api.get<ActivitiesResponse>('/activities');
    return response.data.data;
  },
};
