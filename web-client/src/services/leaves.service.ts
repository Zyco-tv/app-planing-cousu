import api from './api';
import { Leave, LeaveType } from '../types';

export const leavesService = {
  async getAll(params?: {
    employeeId?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<Leave[]> {
    const response = await api.get<Leave[]>('/leaves', { params });
    return response.data;
  },

  async getMyLeaves(): Promise<Leave[]> {
    const response = await api.get<Leave[]>('/leaves/my-leaves');
    return response.data;
  },

  async getById(id: string): Promise<Leave> {
    const response = await api.get<Leave>(`/leaves/${id}`);
    return response.data;
  },

  async create(data: {
    type: LeaveType;
    startDate: string;
    endDate: string;
    reason?: string;
  }): Promise<Leave> {
    const response = await api.post<Leave>('/leaves', data);
    return response.data;
  },

  async update(id: string, data: any): Promise<Leave> {
    const response = await api.put<Leave>(`/leaves/${id}`, data);
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/leaves/${id}`);
  },

  async approve(id: string): Promise<Leave> {
    const response = await api.put<Leave>(`/leaves/${id}/approve`);
    return response.data;
  },

  async reject(id: string): Promise<Leave> {
    const response = await api.put<Leave>(`/leaves/${id}/reject`);
    return response.data;
  },

  async getPending(): Promise<Leave[]> {
    const response = await api.get<Leave[]>('/leaves/pending/list');
    return response.data;
  },
};
