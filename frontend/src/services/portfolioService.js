import { apiClient } from './apiClient.js';

export const portfolioService = {
  async getPortfolio() {
    const { data } = await apiClient.get('/api/portfolio');
    return data;
  },

  async updatePersonalDetails(payload) {
    const { data } = await apiClient.put('/api/personal-details', payload);
    return data;
  },

  async uploadResume(file) {
    const formData = new FormData();
    formData.append('resume', file);
    const { data } = await apiClient.post('/api/upload/resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return data;
  },

  async createItem(resource, payload) {
    const { data } = await apiClient.post(`/api/${resource}`, payload);
    return data;
  },

  async updateItem(resource, id, payload) {
    const { data } = await apiClient.put(`/api/${resource}/${id}`, payload);
    return data;
  },

  async deleteItem(resource, id) {
    const { data } = await apiClient.delete(`/api/${resource}/${id}`);
    return data;
  }
};
