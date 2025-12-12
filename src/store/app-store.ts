import { create } from 'zustand';
import { employees as initialEmployees, attendances as initialAttendances, leaveRequests as initialLeaveRequests, payrolls as initialPayrolls, previousPayrollsData as initialPreviousPayrolls } from '@/lib/data';
import type { Employee, Attendance, LeaveRequest, Payroll, User } from '@/lib/types';
import { User as FirebaseUser } from 'firebase/auth';

interface AppState {
  // Mock data - will be phased out for Firestore
  payrolls: Omit<Payroll, 'id'>[];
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
  updatePayrollStatus: (id: string, status: 'Pagado') => void;
}

export const useStore = create<AppState>((set, get) => ({
  // Mock Data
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
  
  // Mock Mutations - This is not fully migrated, so we leave one mutation
  updatePayrollStatus: (payrollId, status) => set(state => {
    // This logic is now flawed because payrolls don't have IDs from the start
    // It is acceptable for now as the payroll page is not fully migrated.
    return {
      payrolls: state.payrolls.map((p, index) => {
        // A temporary way to identify a payroll item. Not robust.
        if (`${p.employeeId}-${p.periodo}` === payrollId) {
          return { ...p, estado: status };
        }
        return p;
      }),
    };
  }),
}));
