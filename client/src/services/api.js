import axios from 'axios';

const baseURL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

const api = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const extractApiError = (error) => {
  if (error.response?.data) {
    const { message, errors } = error.response.data;
    const fieldErrors = {};
    if (Array.isArray(errors)) {
      for (const err of errors) {
        if (err.field && err.message) {
          fieldErrors[err.field] = err.message;
        }
      }
    }
    return {
      message: message || 'Something went wrong while communicating with the server.',
      status: error.response.status,
      fieldErrors,
    };
  }

  if (error.code === 'ECONNABORTED') {
    return {
      message: 'The request timed out. Please check your connection and try again.',
      status: 0,
      fieldErrors: {},
    };
  }

  if (error.request) {
    return {
      message: 'Unable to reach the ApplyTrack server. Ensure the backend API is running.',
      status: 0,
      fieldErrors: {},
    };
  }

  return {
    message: error.message || 'An unexpected error occurred.',
    status: 0,
    fieldErrors: {},
  };
};

export default api;
