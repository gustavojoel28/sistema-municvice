import { create } from 'zustand';
import { employees as initialEmployees, attendances as initialAttendances, leaveRequests as initialLeaveRequests, payrolls as initialPayrolls } from '@/lib/data';
import type { Employee, Attendance, LeaveRequest, Payroll } from '@/lib/types';

interface AppState {
  employees: Employee[];
  attendances: Attendance[];
  leaveRequests: LeaveRequest[];
  payrolls: Payroll[];
  addEmployee: (employee: Omit<Employee, 'id'>) => void;
  updateEmployee: (employee: Employee) => void;
  deleteEmployee: (employeeId: number) => void;
  setLeaveRequests: (requests: LeaveRequest[]) => void;
  addLeaveRequest: (request: Omit<LeaveRequest, 'id'>) => void;
  updateLeaveRequestStatus: (id: number, status: 'Aprobado' | 'Rechazado') => void;
}

export const useStore = create<AppState>((set, get) => ({
  employees: initialEmployees,
  attendances: initialAttendances,
  leaveRequests: initialLeaveRequests,
  payrolls: initialPayrolls,
  
  addEmployee: (employee) => set(state => {
    const newId = state.employees.reduce((maxId, emp) => Math.max(emp.id, maxId), 0) + 1;
    const newEmployee = { ...employee, id: newId };
    return { employees: [...state.employees, newEmployee] };
  }),

  updateEmployee: (employee) => set(state => ({
    employees: state.employees.map(e => e.id === employee.id ? employee : e)
  })),

  deleteEmployee: (employeeId) => set(state => ({
    employees: state.employees.filter(e => e.id !== employeeId)
  })),

  setLeaveRequests: (requests) => set({ leaveRequests: requests }),

  addLeaveRequest: (request) => set(state => {
    const newId = state.leaveRequests.reduce((maxId, req) => Math.max(req.id, maxId), 0) + 1;
    const newRequest = { ...request, id: newId };
    return { leaveRequests: [newRequest, ...state.leaveRequests] };
  }),

  updateLeaveRequestStatus: (id, status) => set(state => ({
    leaveRequests: state.leaveRequests.map(req => req.id === id ? { ...req, estado: status } : req)
  })),
}));
