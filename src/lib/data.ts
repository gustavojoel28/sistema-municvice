import type { Employee, Attendance, Payroll, LeaveRequest, UserProfile } from './types';

// These UIDs must be kept in sync with the Auth emulator users if you pre-create them.
// Otherwise, the seeding process will create the user docs.
export const predefinedUsersForSeeding: { [email: string]: UserProfile & { dni: string; name: string } } = {
  'admin@munivice.gob.pe': { uid: 'admin_user_id_001', role: 'Admin', name: 'Administrador', email: 'admin@munivice.gob.pe', displayName: 'Administrador', avatarUrl: '', dni: '00000000'},
  'rrhh@munivice.gob.pe': { uid: 'rrhh_user_id_001', role: 'Coordinador RRHH', name: 'Coordinador RRHH', email: 'rrhh@munivice.gob.pe', displayName: 'Coordinador RRHH', avatarUrl: '', dni: '72345678'},
  'jefe.ti@munivice.gob.pe': { uid: 'jefeti_user_id_001', role: 'Jefe de Area', name: 'Jefe de TI', email: 'jefe.ti@munivice.gob.pe', displayName: 'Jefe de TI', avatarUrl: '', dni: '71234567'},
  'empleado@munivice.gob.pe': { uid: 'empleado_user_id_001', role: 'Empleado', name: 'Empleado de Prueba', email: 'empleado@munivice.gob.pe', displayName: 'Empleado de Prueba', avatarUrl: '', dni: '11111111'},
};

export const employees: Omit<Employee, 'id'>[] = [
  { dni: '71234567', nombres: 'Juan', apellidos: 'Pérez García', cargo: 'Jefe de TI', area: 'TI', fechaIngreso: '2020-01-15T00:00:00.000Z', salario: 5000, diasVacaciones: 30, estado: 'Activo', avatarUrl: '' },
  { dni: '72345678', nombres: 'Maria', apellidos: 'Lopez Rodriguez', cargo: 'Coordinadora de RRHH', area: 'Administración', fechaIngreso: '2019-03-20T00:00:00.000Z', salario: 4500, diasVacaciones: 30, estado: 'Activo', avatarUrl: '' },
  { dni: '73456789', nombres: 'Carlos', apellidos: 'Gomez Chavez', cargo: 'Analista de Sistemas', area: 'TI', fechaIngreso: '2021-06-01T00:00:00.000Z', salario: 3500, diasVacaciones: 30, estado: 'Activo', avatarUrl: '' },
  { dni: '74567890', nombres: 'Ana', apellidos: 'Martinez Diaz', cargo: 'Asistente Administrativo', area: 'Administración', fechaIngreso: '2022-02-10T00:00:00.000Z', salario: 2500, diasVacaciones: 30, estado: 'Activo', avatarUrl: '' },
  { dni: '75678901', nombres: 'Luis', apellidos: 'Sanchez Vargas', cargo: 'Jefe de Obras', area: 'Obras Públicas', fechaIngreso: '2018-11-05T00:00:00.000Z', salario: 6000, diasVacaciones: 30, estado: 'Activo', avatarUrl: '' },
  { dni: '76789012', nombres: 'Sofia', apellidos: 'Ramirez Torres', cargo: 'Especialista en Logística', area: 'Logística', fechaIngreso: '2023-01-20T00:00:00.000Z', salario: 3800, diasVacaciones: 30, estado: 'Activo', avatarUrl: '' },
  { dni: '77890123', nombres: 'Jorge', apellidos: 'Mendoza Flores', cargo: 'Ingeniero Residente', area: 'Obras Públicas', fechaIngreso: '2021-08-15T00:00:00.000Z', salario: 4800, diasVacaciones: 30, estado: 'Inactivo', avatarUrl: '' },
  { dni: '78901234', nombres: 'Laura', apellidos: 'Castillo Ruiz', cargo: 'Trabajadora Social', area: 'Servicios Sociales', fechaIngreso: '2022-05-30T00:00:00.000Z', salario: 3200, diasVacaciones: 30, estado: 'Licencia', avatarUrl: '' },
];

const formatDate = (date: Date) => date.toISOString().split('T')[0];

const generateAttendancesForCurrentMonth = (): Omit<Attendance, 'id'>[] => {
    const attendances: Omit<Attendance, 'id'>[] = [];
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Specific alerts data for predefined users
    const juanPerezId = predefinedUsersForSeeding['jefe.ti@munivice.gob.pe'].uid;
    const mariaLopezId = predefinedUsersForSeeding['rrhh@munivice.gob.pe'].uid;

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

const generateNovember2025Payrolls = (): Omit<Payroll, 'id'>[] => {
  const payrolls: Omit<Payroll, 'id'>[] = [];
  const periodo = 'Noviembre 2025';

  for(const employee of employees) {
    if(employee.estado !== 'Activo') continue;
    const bonificaciones = Math.random() > 0.5 ? parseFloat((Math.random() * 500).toFixed(2)) : 0;
    const descuentos = parseFloat((employee.salario * 0.13).toFixed(2));
    const neto = parseFloat((employee.salario + bonificaciones - descuentos).toFixed(2));
    
    const predefinedUser = Object.values(predefinedUsersForSeeding).find(u => u.dni === employee.dni);

    payrolls.push({
      employeeId: predefinedUser?.uid || 'random-uid-' + Math.random(),
      periodo: periodo,
      sueldoBase: employee.salario,
      bonificaciones,
      descuentos,
      neto,
      estado: 'Pendiente'
    });
  }

  return payrolls;
}

export const payrolls: Omit<Payroll, 'id'>[] = [
  // Julio 2024
  { employeeId: predefinedUsersForSeeding['jefe.ti@munivice.gob.pe'].uid, periodo: 'Julio 2024', sueldoBase: 5000, bonificaciones: 200, descuentos: 650, neto: 4550, estado: 'Pagado' },
  { employeeId: predefinedUsersForSeeding['rrhh@munivice.gob.pe'].uid, periodo: 'Julio 2024', sueldoBase: 4500, bonificaciones: 150, descuentos: 585, neto: 4065, estado: 'Pagado' },
  // ... more payrolls can be added here
  ...generateNovember2025Payrolls(),
];

export const previousPayrollsData: { [key: string]: number[] } = {
  [predefinedUsersForSeeding['jefe.ti@munivice.gob.pe'].uid]: [4550, 4550, 4500, 4600],
  [predefinedUsersForSeeding['rrhh@munivice.gob.pe'].uid]: [4065, 4065, 4050, 4100],
};


export const leaveRequests: Omit<LeaveRequest, 'id'>[] = [
  { employeeId: 'random-uid-3', tipo: 'Vacaciones', fechaInicio: '2024-08-15', fechaFin: '2024-08-30', motivo: 'Viaje familiar programado', estado: 'Aprobado' },
  { employeeId: 'random-uid-4', tipo: 'Permiso', fechaInicio: '2024-08-01', fechaFin: '2024-08-02', motivo: 'Asuntos personales urgentes', estado: 'Pendiente' },
  { employeeId: predefinedUsersForSeeding['jefe.ti@munivice.gob.pe'].uid, tipo: 'Vacaciones', fechaInicio: '2024-09-01', fechaFin: '2024-09-07', motivo: 'Descanso médico', estado: 'Rechazado' },
  { employeeId: predefinedUsersForSeeding['jefe.ti@munivice.gob.pe'].uid, tipo: 'Permiso', fechaInicio: '2024-08-05', fechaFin: '2024-08-05', motivo: 'Cita médica', estado: 'Pendiente' },
  { employeeId: predefinedUsersForSeeding['rrhh@munivice.gob.pe'].uid, tipo: 'Vacaciones', fechaInicio: '2024-07-20', fechaFin: '2024-07-25', motivo: 'Vacaciones de verano', estado: 'Aprobado' },
];
