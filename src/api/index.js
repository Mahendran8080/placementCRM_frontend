import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// Dashboard
export const getDashboardStats = () => API.get('/dashboard');

// Batches
export const getBatches = () => API.get('/batches');
export const createBatch = (data) => API.post('/batches', data);

// Companies
export const getCompaniesByBatch = (batchId) => API.get(`/companies/batch/${batchId}`);
export const getCompany = (id) => API.get(`/companies/${id}`);
export const createCompany = (data) => API.post('/companies', data);
export const updateCompany = (id, data) => API.put(`/companies/${id}`, data);
export const deleteCompany = (id) => API.delete(`/companies/${id}`);

// Conversations
export const getConversationsByCompany = (companyId) => API.get(`/conversations/company/${companyId}`);
export const createConversation = (data) => API.post('/conversations', data);
