
import type { Employee, Attendance, Payroll, LeaveRequest, UserProfile, PayrollItem } from './types';

// These UIDs must be kept in sync with the Auth emulator users if you pre-create them.
// Otherwise, the seeding process will create the user docs.
export const predefinedUsersForSeeding: { [email: string]: UserProfile & { dni: string; name: string } } = {
  'admin@munivice.gob.pe': { uid: 'admin_user_id_001', role: 'Admin', name: 'Administrador', email: 'admin@munivice.gob.pe', displayName: 'Administrador', avatarUrl: '', dni: '00000000'},
  'rrhh@munivice.gob.pe': { uid: 'rrhh_user_id_001', role: 'Coordinador RRHH', name: 'Coordinador RRHH', email: 'rrhh@munivice.gob.pe', displayName: 'Coordinador RRHH', avatarUrl: '', dni: '72345678'},
  'jefe.ti@munivice.gob.pe': { uid: 'jefeti_user_id_001', role: 'Jefe de Area', name: 'Jefe de TI', email: 'jefe.ti@munivice.gob.pe', displayName: 'Jefe de TI', avatarUrl: '', dni: '71234567'},
  'empleado@munivice.gob.pe': { uid: 'empleado_user_id_001', role: 'Empleado', name: 'Empleado de Prueba', email: 'empleado@munivice.gob.pe', displayName: 'Empleado de Prueba', avatarUrl: '', dni: '11111111'},
};

export const employees: Omit<Employee, 'id'>[] = [
  { dni: '71234567', nombres: 'Juan', apellidos: 'Pérez García', cargo: 'Jefe de TI', area: 'TI', fechaIngreso: '2020-01-15T00:00:00.000Z', salario: 5000, diasVacaciones: 30, estado: 'Activo', avatarUrl: 'https://images.unsplash.com/photo-1607031542107-f6f46b5d54e9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw0fHxtYW4lMjBwb3J0cmFpdHxlbnwwfHx8fDE3NjU0ODExODV8MA&ixlib=rb-4.1.0&q=80&w=1080', regimenPensionario: 'AFP' },
  { dni: '72345678', nombres: 'Maria', apellidos: 'Lopez Rodriguez', cargo: 'Coordinadora de RRHH', area: 'Administración', fechaIngreso: '2019-03-20T00:00:00.000Z', salario: 4500, diasVacaciones: 30, estado: 'Activo', avatarUrl: 'https://images.unsplash.com/photo-1546961329-78bef0414d7c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw5fHx3b21hbiUyMHBvcnRyYWl0fGVufDB8fHx8MTc2NTU0OTc0Mnww&ixlib=rb-4.1.0&q=80&w=1080', regimenPensionario: 'ONP' },
  { dni: '73456789', nombres: 'Carlos', apellidos: 'Gomez Chavez', cargo: 'Analista de Sistemas', area: 'TI', fechaIngreso: '2021-06-01T00:00:00.000Z', salario: 3500, diasVacaciones: 30, estado: 'Activo', avatarUrl: 'https://images.unsplash.com/photo-1600180758890-6b94519a8ba6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw1fHxwZXJzb24lMjBwb3J0cmFpdHxlbnwwfHx8fDE3NjU0NTgyNzF8MA&ixlib=rb-4.1.0&q=80&w=1080', regimenPensionario: 'AFP' },
  { dni: '74567890', nombres: 'Ana', apellidos: 'Martinez Diaz', cargo: 'Asistente Administrativo', area: 'Administración', fechaIngreso: '2022-02-10T00:00:00.000Z', salario: 2500, diasVacaciones: 30, estado: 'Activo', avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw3fHxwZXJzb24lMjBwb3J0cmFpdHxlbnwwfHx8fDE3NjU0NTgyNzF8MA&ixlib=rb-4.1.0&q=80&w=1080', regimenPensionario: 'ONP' },
  { dni: '75678901', nombres: 'Luis', apellidos: 'Sanchez Vargas', cargo: 'Jefe de Obras', area: 'Obras Públicas', fechaIngreso: '2018-11-05T00:00:00.000Z', salario: 6000, diasVacaciones: 30, estado: 'Activo', avatarUrl: 'https://images.unsplash.com/photo-1714356590155-f896e15d21c9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw5fHxtYW4lMjBnbGFzc2VzfGVufDB8fHx8MTc2NTUxNDUxMHww&ixlib=rb-4.1.0&q=80&w=1080', regimenPensionario: 'AFP' },
  { dni: '76789012', nombres: 'Sofia', apellidos: 'Ramirez Torres', cargo: 'Especialista en Logística', area: 'Logística', fechaIngreso: '2023-01-20T00:00:00.000Z', salario: 3800, diasVacaciones: 30, estado: 'Activo', avatarUrl: 'https://images.unsplash.com/photo-1592621385612-4d7129426394?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw0fHx3b21hbiUyMHNtaWxpbmd8ZW58MHx8fHwxNzY1NDczNjU2fDA&ixlib=rb-4.1.0&q=80&w=1080', regimenPensionario: 'AFP' },
  { dni: '77890123', nombres: 'Jorge', apellidos: 'Mendoza Flores', cargo: 'Ingeniero Residente', area: 'Obras Públicas', fechaIngreso: '2021-08-15T00:00:00.000Z', salario: 4800, diasVacaciones: 30, estado: 'Inactivo', avatarUrl: 'https://images.unsplash.com/photo-1653771926578-a950308b17d0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxMHx8cGVyc29uJTIwaGFwcHl8ZW58MHx8fHwxNzY1NDk4MTQ3fDA&ixlib=rb-4.1.0&q=80&w=1080', regimenPensionario: 'ONP' },
  { dni: '78901234', nombres: 'Laura', apellidos: 'Castillo Ruiz', cargo: 'Trabajadora Social', area: 'Servicios Sociales', fechaIngreso: '2022-05-30T00:00:00.000Z', salario: 3200, diasVacaciones: 30, estado: 'Licencia', avatarUrl: 'https://images.unsplash.com/photo-1701096351544-7de3c7fa0272?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxMHx8d29tYW4lMjBwcm9mZXNzaW9uYWx8ZW58MHx8fHwxNzY1NTYwMjY1fDA&ixlib=rb-4.1.0&q=80&w=1080', regimenPensionario: 'AFP' },
];

const formatDate = (date: Date) => date.toISOString().split('T')[0];

const generateAttendancesForCurrentMonth = (): Omit<Attendance, 'id'>[] => {
    const attendances: Omit<Attendance, 'id'>[] = [];
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Specific alerts data for predefined users
    const juanPerezId = 'jefeti_user_id_001';
    const mariaLopezId = 'rrhh_user_id_001';

    // Add 3 late entries for Juan Pérez
    attendances.push({ employeeId: juanPerezId, date: formatDate(new Date(year, month, 2)), checkIn: '08:10', checkOut: '17:00', status: 'Tarde' });
    attendances.push({ employeeId: juanPerezId, date: formatDate(new Date(year, month, 5)), checkIn: '08:25', checkOut: '17:05', status: 'Tarde' });
    attendances.push({ employeeId: juanPerezId, date: formatDate(new Date(year, month, 9)), checkIn: '08:15', checkOut: '17:02', status: 'Tarde' });

    // Add unexcused absence for Maria Lopez
    attendances.push({ employeeId: mariaLopezId, date: formatDate(new Date(year, month, 3)), checkIn: null, checkOut: null, status: 'Falta' });
    
    return attendances;
}


const generateNovember2025Attendances = (): Omit<Attendance, 'id'>[] => {
  const attendances: Omit<Attendance, 'id'>[] = [];
  const year = 2025;
  const month = 10; // November (0-indexed)

  for (let day = 1; day <= 30; day++) {
    const date = new Date(year, month, day);
    if (date.getDay() === 0 || date.getDay() === 6) { // Skip weekends
      continue;
    }
    const formattedDate = formatDate(date);
    for (const employee of employees) {
      if(employee.estado !== 'Activo') continue;
      
      const rand = Math.random();
      let status: 'Puntual' | 'Tarde' | 'Falta';
      let checkIn: string | null = null;
      let checkOut: string | null = null;

      if (rand < 0.8) { // 80% punctual
        status = 'Puntual';
        const checkInHour = 7;
        const checkInMinute = Math.floor(Math.random() * 50) + 10; // 07:10 - 07:59
        checkIn = `${checkInHour.toString().padStart(2, '0')}:${checkInMinute.toString().padStart(2, '0')}`;
        const checkOutHour = 17;
        const checkOutMinute = Math.floor(Math.random() * 60);
        checkOut = `${checkOutHour.toString().padStart(2, '0')}:${checkOutMinute.toString().padStart(2, '0')}`;
      } else if (rand < 0.95) { // 15% late
        status = 'Tarde';
        const checkInHour = 8;
        const checkInMinute = Math.floor(Math.random() * 30); // 08:00 - 08:29
        checkIn = `${checkInHour.toString().padStart(2, '0')}:${checkInMinute.toString().padStart(2, '0')}`;
        const checkOutHour = 17;
        const checkOutMinute = Math.floor(Math.random() * 60);
        checkOut = `${checkOutHour.toString().padStart(2, '0')}:${checkOutMinute.toString().padStart(2, '0')}`;
      } else { // 5% absent
        status = 'Falta';
      }
      
      const predefinedUser = Object.values(predefinedUsersForSeeding).find(u => u.dni === employee.dni);

      attendances.push({
        employeeId: predefinedUser?.uid || 'random-uid-' + Math.random(),
        date: formattedDate,
        checkIn,
        checkOut,
        status
      });
    }
  }
  return attendances;
}


export const attendances: Omit<Attendance, 'id'>[] = [
  ...generateAttendancesForCurrentMonth(),
  ...generateNovember2025Attendances(),
];

export const generateNovember2025Payroll = (allEmployees: Employee[]): Payroll => {
  const payroll: Payroll = {
    id: '2025-11',
    periodo: 'Noviembre 2025',
    items: [],
  };

  const AFP_RATE = 0.125; // 12.5%
  const ONP_RATE = 0.13;  // 13%
  const ESSALUD_RATE = 0.09; // 9%
  const CTS_RATE = 0.0833; // Approx 1/12

  for (const employee of allEmployees) {
    if (employee.estado !== 'Activo') continue;

    const sueldoBase = employee.salario;
    const bonificaciones = Math.random() > 0.5 ? parseFloat((Math.random() * 500).toFixed(2)) : 0;
    const remuneracionBruta = sueldoBase + bonificaciones;

    const afpRate = employee.regimenPensionario === 'ONP' ? ONP_RATE : AFP_RATE;
    const descuentoAfp = parseFloat((remuneracionBruta * afpRate).toFixed(2));
    
    // Renta de 5ta categoría (simplified calculation)
    const proyeccionAnual = remuneracionBruta * 12;
    const uit = 5150; // UIT for 2024, as an example
    const baseImponible = proyeccionAnual > 7 * uit ? proyeccionAnual - 7 * uit : 0;
    let impuestoAnual = 0;
    if (baseImponible > 0) {
      if (baseImponible <= 5 * uit) impuestoAnual = baseImponible * 0.08;
      else if (baseImponible <= 20 * uit) impuestoAnual = (5 * uit * 0.08) + ((baseImponible - 5 * uit) * 0.14);
      // ... more brackets if needed
    }
    const rentaQuinta = parseFloat((impuestoAnual / 12).toFixed(2));
    
    const totalDescuentos = descuentoAfp + rentaQuinta;
    const remuneracionNeta = remuneracionBruta - totalDescuentos;

    // Employer contributions (not subtracted from employee pay)
    const essalud = parseFloat((remuneracionBruta * ESSALUD_RATE).toFixed(2));
    const cts = parseFloat((remuneracionBruta * CTS_RATE).toFixed(2));
    
    const payrollItem: PayrollItem = {
      employeeId: employee.id,
      sueldoBase,
      bonificaciones,
      remuneracionBruta,
      descuentoAfp,
      rentaQuinta,
      essalud,
      cts,
      remuneracionNeta,
      estado: 'Pendiente',
    };

    payroll.items.push(payrollItem);
  }

  return payroll;
};


export const payrolls: Omit<Payroll, 'id'>[] = [];
export const previousPayrollsData: { [key: string]: number[] } = {
  ['jefeti_user_id_001']: [4550, 4550, 4500, 4600],
  ['rrhh_user_id_001']: [4065, 4065, 4050, 4100],
};


export const leaveRequests: Omit<LeaveRequest, 'id'>[] = [
  { employeeId: '73456789', tipo: 'Vacaciones', fechaInicio: '2024-08-15', fechaFin: '2024-08-30', motivo: 'Viaje familiar programado', estado: 'Aprobado' },
  { employeeId: '74567890', tipo: 'Permiso', fechaInicio: '2024-08-01', fechaFin: '2024-08-02', motivo: 'Asuntos personales urgentes', estado: 'Pendiente' },
  { employeeId: 'jefeti_user_id_001', tipo: 'Vacaciones', fechaInicio: '2024-09-01', fechaFin: '2024-09-07', motivo: 'Descanso médico', estado: 'Rechazado' },
  { employeeId: 'jefeti_user_id_001', tipo: 'Permiso', fechaInicio: '2024-08-05', fechaFin: '2024-08-05', motivo: 'Cita médica', estado: 'Pendiente' },
  { employeeId: 'rrhh_user_id_001', tipo: 'Vacaciones', fechaInicio: '2024-07-20', fechaFin: '2024-07-25', motivo: 'Vacaciones de verano', estado: 'Aprobado' },
];
