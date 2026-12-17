import { request } from './client';

export const registerUser = (body) => request('/auth/register', { method: 'POST', body });
export const loginUser = (body) => request('/auth/login', { method: 'POST', body });
export const fetchMe = () => request('/auth/me');
