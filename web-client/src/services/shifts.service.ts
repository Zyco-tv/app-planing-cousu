import api from './api';
import { Shift, ShiftApplication } from '../types';

export const shiftsService = {
  async getAll(params?: {
    employeeId?: string;
    siteId?: string;
    startDate?: string;
    endDate?: string;
    isOpen?: boolean;
  }): Promise<Shift[]> {
    const response = await api.get<Shift[]>('/shifts', { params });
    return response.data;
  },

  async getMyShifts(params?: { startDate?: string; endDate?: string }): Promise<Shift[]> {
    const response = await api.get<Shift[]>('/shifts/my-shifts', { params });
    return response.data;
  },

  async getById(id: string): Promise<Shift> {
    const response = await api.get<Shift>(`/shifts/${id}`);
    return response.data;
  },

  async create(data: any): Promise<Shift> {
    const response = await api.post<Shift>('/shifts', data);
    return response.data;
  },

  async update(id: string, data: any): Promise<Shift> {
    const response = await api.put<Shift>(`/shifts/${id}`, data);
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/shifts/${id}`);
  },

  async applyToShift(id: string, message?: string): Promise<any> {
    const response = await api.post(`/shifts/${id}/apply`, { message });
    return response.data;
  },

  async requestSwap(id: string, toEmployeeId: string, reason?: string): Promise<any> {
    const response = await api.post(`/shifts/${id}/swap`, { toEmployeeId, reason });
    return response.data;
  },

  async approveSwap(swapId: string): Promise<any> {
    const response = await api.put(`/shifts/swaps/${swapId}/approve`);
    return response.data;
  },

  async rejectSwap(swapId: string): Promise<any> {
    const response = await api.put(`/shifts/swaps/${swapId}/reject`);
    return response.data;
  },

  async getPendingApplications(): Promise<ShiftApplication[]> {
    const response = await api.get<ShiftApplication[]>('/shifts/applications/pending');
    return response.data;
  },

  async approveApplication(applicationId: string): Promise<any> {
    const response = await api.put(`/shifts/applications/${applicationId}/approve`);
    return response.data;
  },
};
