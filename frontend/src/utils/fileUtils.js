import { env } from '../config/env.js';

export function resolveApiUrl(url) {
  if (!url) return '';
  if (url.startsWith('/api/') && env.apiBaseUrl) {
    return `${env.apiBaseUrl.replace(/\/$/, '')}${url}`;
  }
  return url;
}

export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}

export function validateImageFile(file, maxBytes) {
  if (!file) return 'No file selected.';
  if (!file.type.startsWith('image/')) {
    return 'Please select a valid image file (PNG, JPG, WebP, SVG).';
  }
  if (file.size > maxBytes) {
    return `Image must be under ${Math.round(maxBytes / (1024 * 1024))}MB.`;
  }
  return null;
}

export function validatePdfFile(file, maxBytes) {
  if (!file) return 'No file selected.';
  if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
    return 'Please select a PDF file.';
  }
  if (file.size > maxBytes) {
    return `PDF must be under ${Math.round(maxBytes / (1024 * 1024))}MB.`;
  }
  return null;
}
