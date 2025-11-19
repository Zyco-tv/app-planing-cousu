import api from './api';
import { TimeEntry } from '../types';

export const timetrackService = {
  async clockIn(data: {
    shiftId?: string;
    siteId?: string;
    locationLat?: number;
    locationLng?: number;
    notes?: string;
  }): Promise<TimeEntry> {
    const response = await api.post<TimeEntry>('/timetrack/clock-in', data);
    return response.data;
  },

  async clockOut(notes?: string): Promise<TimeEntry> {
    const response = await api.post<TimeEntry>('/timetrack/clock-out', { notes });
    return response.data;
  },

  async getEntries(params?: {
    employeeId?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<TimeEntry[]> {
    const response = await api.get<TimeEntry[]>('/timetrack/entries', { params });
    return response.data;
  },

  async getMyEntries(params?: { startDate?: string; endDate?: string }): Promise<TimeEntry[]> {
    const response = await api.get<TimeEntry[]>('/timetrack/entries/my', { params });
    return response.data;
  },

  async getCurrentStatus(): Promise<{ isClockedIn: boolean; activeEntry: TimeEntry | null }> {
    const response = await api.get('/timetrack/status');
    return response.data;
  },
};
