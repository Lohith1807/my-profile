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
    const status = error?.response?.status;
    const serverMessage = status && status < 500 ? error?.response?.data?.error : null;
    const message = serverMessage || 'Unable to complete request. Please try again.';
    return Promise.reject(new Error(message));
  }
);
