
export type User = {
  uid: string; // Corresponds to Firebase Auth UID
  name: string;
  email: string;
  role: 'Admin' | 'Coordinador RRHH' | 'Jefe de Area' | 'Empleado';
  avatar: string;
};

export type Employee = {
  id: string; // Corresponds to Firebase Auth UID
  dni: string;
  nombres: string;
  apellidos: string;
  cargo: string;
  area: 'Administración' | 'TI' | 'Logística' | 'Obras Públicas' | 'Servicios Sociales';
  fechaIngreso: string; // ISO 8601 string
  salario: number;
  diasVacaciones: number;
  estado: 'Activo' | 'Licencia' | 'Inactivo';
  avatarUrl: string;
  telefono?: string;
  regimenPensionario?: 'AFP' | 'ONP';
};

export type Attendance = {
  id: string; // Firestore document ID
  employeeId: string; // Firebase Auth UID
  date: string; // YYYY-MM-DD
  checkIn: string | null;
  checkOut: string | null;
  status: 'Puntual' | 'Tarde' | 'Falta';
};

export type PayrollItem = {
  employeeId: string;
  sueldoBase: number;
  bonificaciones: number;
  remuneracionBruta: number;
  descuentoAfp: number;
  rentaQuinta: number;
  essalud: number;
  cts: number;
  remuneracionNeta: number;
  estado: 'Pagado' | 'Pendiente';
}

export type Payroll = {
  id: string; // Firestore document ID, format: YYYY-MM
  periodo: string; // e.g., "Noviembre 2025"
  items: PayrollItem[];
};

export type LeaveRequest = {
  id: string; // Firestore document ID
  employeeId: string; // Firebase Auth UID
  tipo: 'Vacaciones' | 'Permiso';
  fechaInicio: string; // ISO 8601 string
  fechaFin: string; // ISO 8601 string
  motivo: string;
  estado: 'Pendiente' | 'Aprobado' | 'Rechazado';
};

export type Alert = {
  id: string;
  employeeId: string; // Firebase Auth UID
  type: 'Ausencia no Justificada' | 'Reincidencia de Tardanzas';
  date: string;
  description: string;
};

// Represents the structure of the user document in /users/{uid}
export type UserProfile = {
  uid: string;
  email: string;
  role: 'Admin' | 'Coordinador RRHH' | 'Jefe de Area' | 'Empleado';
  displayName: string;
  avatarUrl: string;
}
