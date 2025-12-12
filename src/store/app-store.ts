import { create } from 'zustand';
import { employees as initialEmployees, attendances as initialAttendances, leaveRequests as initialLeaveRequests, payrolls as initialPayrolls, previousPayrollsData as initialPreviousPayrolls } from '@/lib/data';
import type { Employee, Attendance, LeaveRequest, Payroll, User } from '@/lib/types';
import { User as FirebaseUser } from 'firebase/auth';

interface AppState {
  // Mock data - will be phased out for Firestore
  employees: Employee[];
  attendances: Attendance[];
  leaveRequests: LeaveRequest[];
  payrolls: Payroll[];
  previousPayrollsData: { [key: string]: number[] };
  
  // Auth state
  currentUser: User | null; // This will hold our app's user profile
  firebaseUser: FirebaseUser | null; // This will hold the raw Firebase user
  isAuthLoading: boolean;
  
  // Setters
  setCurrentUser: (user: User | null) => void;
  setFirebaseUser: (fbUser: FirebaseUser | null) => void;
  setAuthLoading: (isLoading: boolean) => void;

  // Mock data mutations - to be replaced with Firestore operations
  addEmployee: (employee: Omit<Employee, 'id'>) => void;
  updateEmployee: (employee: Employee) => void;
  deleteEmployee: (employeeId: string) => void;
  addLeaveRequest: (request: Omit<LeaveRequest, 'id'>) => void;
  updateLeaveRequestStatus: (id: string, status: 'Aprobado' | 'Rechazado') => void;
  updatePayrollStatus: (id: string, status: 'Pagado') => void;
}

export const useStore = create<AppState>((set, get) => ({
  // Mock Data
  employees: initialEmployees,
  attendances: initialAttendances,
  leaveRequests: initialLeaveRequests,
  payrolls: initialPayrolls,
  previousPayrollsData: initialPreviousPayrolls,
  
  // Auth State
  currentUser: null,
  firebaseUser: null,
  isAuthLoading: true,

  // Setters
  setCurrentUser: (user) => set({ currentUser: user }),
  setFirebaseUser: (fbUser) => set({ firebaseUser: fbUser }),
  setAuthLoading: (isLoading) => set({ isAuthLoading: isLoading }),
  
  // Mock Mutations
  addEmployee: (employee) => set(state => {
    const newId = (state.employees.length + 1).toString();
    const newEmployee = { ...employee, id: newId };
    return { employees: [...state.employees, newEmployee] };
  }),

  updateEmployee: (employee) => set(state => ({
    employees: state.employees.map(e => e.id === employee.id ? employee : e)
  })),

  deleteEmployee: (employeeId) => set(state => ({
    employees: state.employees.filter(e => e.id !== employeeId)
  })),

  addLeaveRequest: (request) => set(state => {
    const newId = (state.leaveRequests.length + 1).toString();
    const newRequest = { ...request, id: newId };
    return { leaveRequests: [newRequest, ...state.leaveRequests] };
  }),

  updateLeaveRequestStatus: (id, status) => set(state => ({
    leaveRequests: state.leaveRequests.map(req => req.id === id ? { ...req, estado: status } : req)
  })),

  updatePayrollStatus: (id, status) => set(state => ({
    payrolls: state.payrolls.map(p => p.id === id ? { ...p, estado: status } : p)
  })),
}));
