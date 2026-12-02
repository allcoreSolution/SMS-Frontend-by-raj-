import axiosInstance from './axios';
import { clearAllAuthCaches, configurePanelAuthStorage } from '../utils/permissions';

configurePanelAuthStorage({
  userKeys: ['user'],
  tokenKeys: ['token']
});

export const authService = {
  login: async (credentials) => {
    try {
      clearAllAuthCaches(['sms_school_roles_cache', 'sms_school_role_users_cache']);
      const response = await axiosInstance.post('/auth/login', credentials);
      if (response.data && response.data.data && response.data.data.token) {
        localStorage.setItem('token', response.data.data.token);
        sessionStorage.setItem('token', response.data.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.data));
        sessionStorage.setItem('user', JSON.stringify(response.data.data));
      }
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  logout: () => {
    clearAllAuthCaches(['sms_school_roles_cache', 'sms_school_role_users_cache']);
  },

  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    if (userStr) return JSON.parse(userStr);
    return null;
  }
};
