export const env = {
  apiBaseUrl: import.meta.env.VITE_API_URL || '',
  maxImageBytes: 5 * 1024 * 1024,
  maxCertLogoBytes: 3 * 1024 * 1024,
  maxPdfBytes: 10 * 1024 * 1024
};
