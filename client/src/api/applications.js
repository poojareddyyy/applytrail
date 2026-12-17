import { request } from './client';
import { todayString } from '../utils/dates';

export const listApplications = (params) => request('/applications', { params });
export const getStats = () => request('/applications/stats', { params: { today: todayString() } });
export const createApplication = (body) => request('/applications', { method: 'POST', body });
export const updateApplication = (id, body) => request(`/applications/${id}`, { method: 'PUT', body });
export const moveApplication = (id, status) => request(`/applications/${id}/status`, { method: 'PATCH', body: { status } });
export const deleteApplication = (id) => request(`/applications/${id}`, { method: 'DELETE' });
