import axios from 'axios';
import { env } from '../config/env.js';

let activeToken = '';

export function setApiAuthToken(token) {
  activeToken = token || '';
}

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  headers: {
    'Content-Type': 'application/json'
  }
});

apiClient.interceptors.request.use((config) => {
  if (activeToken) {
    config.headers.Authorization = `Bearer ${activeToken}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.error ||
      error?.message ||
      'Could not reach backend server.';
    return Promise.reject(new Error(message));
  }
);
