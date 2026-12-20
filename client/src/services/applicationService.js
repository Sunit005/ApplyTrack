import api from './api';

export const checkHealth = async () => {
  const { data } = await api.get('/health');
  return data;
};

export const getDashboardStats = async () => {
  const { data } = await api.get('/dashboard/stats');
  return data.data;
};

export const getApplications = async (params = {}) => {
  const cleanParams = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined) {
      cleanParams[key] = value;
    }
  });
  const { data } = await api.get('/applications', { params: cleanParams });
  return {
    applications: data.data,
    pagination: data.pagination,
  };
};

export const getApplicationById = async (id) => {
  const { data } = await api.get(`/applications/${id}`);
  return data.data;
};

export const createApplication = async (payload) => {
  const { data } = await api.post('/applications', payload);
  return data.data;
};

export const updateApplication = async (id, payload) => {
  const { data } = await api.put(`/applications/${id}`, payload);
  return data.data;
};

export const deleteApplication = async (id) => {
  const { data } = await api.delete(`/applications/${id}`);
  return data.data;
};
