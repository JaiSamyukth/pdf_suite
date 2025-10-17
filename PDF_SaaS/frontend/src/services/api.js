import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const auth = {
  register: (email, password) => api.post('/auth/register', { email, password }),
  login: (email, password) => api.post('/auth/login', { email, password }),
  getMe: () => api.get('/auth/me'),
};

export const upload = {
  uploadFile: (file, onProgress) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (progressEvent) => {
        if (onProgress) {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(percentCompleted);
        }
      },
    });
  },
};

export const tools = {
  split: (fileId, splits) => api.post('/tools/split', { file_id: fileId, splits }, { responseType: 'blob' }),
  merge: (fileIds) => api.post('/tools/merge', { file_ids: fileIds }, { responseType: 'blob' }),
  compress: (fileId, quality) => api.post('/tools/compress', { file_id: fileId, quality }, { responseType: 'blob' }),
  convert: (fileId, format) => api.post('/tools/convert', { file_id: fileId, format }, { responseType: 'blob' }),
  security: (fileId, action, password) => api.post('/tools/security', { file_id: fileId, action, password }, { responseType: 'blob' }),
  rotate: (fileId, pages, angle) => api.post('/tools/rotate', { file_id: fileId, pages, angle }, { responseType: 'blob' }),
  reorder: (fileId, newOrder) => api.post('/tools/reorder', { file_id: fileId, new_order: newOrder }, { responseType: 'blob' }),
  deletePages: (fileId, pages) => api.post('/tools/delete', { file_id: fileId, pages_to_delete: pages }, { responseType: 'blob' }),
  watermark: (fileId, text, opacity) => api.post('/tools/watermark', { file_id: fileId, text, opacity }, { responseType: 'blob' }),
  ocr: (fileId, language) => api.post('/tools/ocr', { file_id: fileId, language }),
  extract: (fileId, extractType) => {
    const responseType = extractType === 'text' ? 'json' : 'blob';
    return api.post('/tools/extract', { file_id: fileId, extract_type: extractType }, { responseType });
  },
};

export const user = {
  getHistory: () => api.get('/user/history'),
};

export const admin = {
  getStats: () => api.get('/admin/stats'),
};

export default api;
