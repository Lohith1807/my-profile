import { apiClient } from './apiClient.js';

export const authService = {
  async requestOtp(email, password) {
    const { data } = await apiClient.post('/api/auth/request-otp', { email, password });
    return data;
  },

  async verifyOtp(otp) {
    const { data } = await apiClient.post('/api/auth/verify-otp', { otp });
    return data;
  },

  async verifySession() {
    const { data } = await apiClient.get('/api/auth/verify');
    return data;
  }
};
