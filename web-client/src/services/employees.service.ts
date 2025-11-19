import api from './api';
import { Employee } from '../types';

export const employeesService = {
  async getAll(params?: { position?: string; skills?: string }): Promise<Employee[]> {
    const response = await api.get<Employee[]>('/employees', { params });
    return response.data;
  },

  async getById(id: string): Promise<Employee> {
    const response = await api.get<Employee>(`/employees/${id}`);
    return response.data;
  },

  async create(data: any): Promise<Employee> {
    const response = await api.post<Employee>('/employees', data);
    return response.data;
  },

  async update(id: string, data: any): Promise<Employee> {
    const response = await api.put<Employee>(`/employees/${id}`, data);
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/employees/${id}`);
  },

  async getAvailability(id: string): Promise<any> {
    const response = await api.get(`/employees/${id}/availability`);
    return response.data;
  },

  async updateAvailability(id: string, data: any): Promise<any> {
    const response = await api.put(`/employees/${id}/availability`, data);
    return response.data;
  },
};
