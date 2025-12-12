export type User = {
  id: number;
  name: string;
  email: string;
  role: 'Admin' | 'Coordinador RRHH' | 'Jefe de Area' | 'Empleado';
  avatar: string;
};

export type Employee = {
  id: number;
  dni: string;
  nombres: string;
  apellidos: string;
  cargo: string;
  area: 'Administración' | 'TI' | 'Logística' | 'Obras Públicas' | 'Servicios Sociales';
  fechaIngreso: string;
  salario: number;
  diasVacaciones: number;
  estado: 'Activo' | 'Licencia' | 'Inactivo';
  avatarUrl: string;
};

export type Attendance = {
  id: number;
  employeeId: number;
  date: string;
  checkIn: string | null;
  checkOut: string | null;
  status: 'Puntual' | 'Tarde' | 'Falta';
};

export type Payroll = {
  id: number;
  employeeId: number;
  periodo: string;
  sueldoBase: number;
  bonificaciones: number;
  descuentos: number;
  neto: number;
  estado: 'Pagado' | 'Pendiente';
};

export type LeaveRequest = {
  id: number;
  employeeId: number;
  tipo: 'Vacaciones' | 'Permiso';
  fechaInicio: string;
  fechaFin: string;
  motivo: string;
  estado: 'Pendiente' | 'Aprobado' | 'Rechazado';
};

export type Alert = {
  id: string;
  employeeId: number;
  type: 'Ausencia no Justificada' | 'Reincidencia de Tardanzas';
  date: string;
  description: string;
};
