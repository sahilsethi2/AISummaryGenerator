import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

/**
 * Upload a file and email to the backend.
 * @param {File} file
 * @param {string} email
 * @param {function} onUploadProgress – axios progress callback
 * @returns {Promise<object>} response data
 */
export async function uploadFile(file, email, onUploadProgress) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('email', email);

  const { data } = await axios.post(`${API_BASE}/upload`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress,
    timeout: 120000, // 2 minutes – LLM can be slow
  });

  return data;
}
