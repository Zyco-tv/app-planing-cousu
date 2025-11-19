export enum Role {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  EMPLOYEE = 'EMPLOYEE',
}

export enum ShiftStatus {
  SCHEDULED = 'SCHEDULED',
  CONFIRMED = 'CONFIRMED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum LeaveType {
  VACATION = 'VACATION',
  SICK = 'SICK',
  PERSONAL = 'PERSONAL',
  OTHER = 'OTHER',
}

export enum LeaveStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export interface User {
  id: string;
  email: string;
  role: Role;
  isActive: boolean;
  employee?: Employee;
  createdAt: string;
  updatedAt: string;
}

export interface Employee {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  position: string;
  skills: string[];
  hourlyRate?: number;
  phoneNumber?: string;
  address?: string;
  avatar?: string;
  availabilityHours?: any;
  user?: User;
  createdAt: string;
  updatedAt: string;
}

export interface Site {
  id: string;
  name: string;
  address: string;
  locationLat?: number;
  locationLng?: number;
  radius?: number;
  isActive: boolean;
}

export interface Shift {
  id: string;
  employeeId?: string;
  siteId: string;
  position: string;
  startTime: string;
  endTime: string;
  isOpen: boolean;
  status: ShiftStatus;
  notes?: string;
  employee?: Employee;
  site?: Site;
  applications?: ShiftApplication[];
  createdAt: string;
  updatedAt: string;
}

export interface ShiftApplication {
  id: string;
  shiftId: string;
  employeeId: string;
  status: string;
  message?: string;
  employee?: Employee;
  shift?: Shift;
  createdAt: string;
}

export interface TimeEntry {
  id: string;
  employeeId: string;
  shiftId?: string;
  siteId?: string;
  clockIn: string;
  clockOut?: string;
  locationLat?: number;
  locationLng?: number;
  totalHours?: number;
  notes?: string;
  employee?: Employee;
  shift?: Shift;
  site?: Site;
  createdAt: string;
}

export interface Leave {
  id: string;
  employeeId: string;
  type: LeaveType;
  startDate: string;
  endDate: string;
  status: LeaveStatus;
  reason?: string;
  approvedBy?: string;
  employee?: Employee;
  createdAt: string;
  approvedAt?: string;
}

export interface Message {
  id: string;
  senderId: string;
  recipientId?: string;
  groupId?: string;
  content: string;
  readAt?: string;
  sender?: User;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  metadata?: any;
  createdAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  role?: Role;
  firstName?: string;
  lastName?: string;
  position?: string;
  skills?: string[];
  hourlyRate?: number;
  phoneNumber?: string;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}
