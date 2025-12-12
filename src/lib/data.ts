import type { Employee, Attendance, Payroll, LeaveRequest } from './types';

export const employees: Employee[] = [
  { id: 1, dni: '71234567', nombres: 'Juan', apellidos: 'Pérez García', cargo: 'Jefe de TI', area: 'TI', fechaIngreso: '2020-01-15T00:00:00.000Z', salario: 5000, diasVacaciones: 30, estado: 'Activo', avatarUrl: '' },
  { id: 2, dni: '72345678', nombres: 'Maria', apellidos: 'Lopez Rodriguez', cargo: 'Coordinadora de RRHH', area: 'Administración', fechaIngreso: '2019-03-20T00:00:00.000Z', salario: 4500, diasVacaciones: 30, estado: 'Activo', avatarUrl: '' },
  { id: 3, dni: '73456789', nombres: 'Carlos', apellidos: 'Gomez Chavez', cargo: 'Analista de Sistemas', area: 'TI', fechaIngreso: '2021-06-01T00:00:00.000Z', salario: 3500, diasVacaciones: 30, estado: 'Activo', avatarUrl: '' },
  { id: 4, dni: '74567890', nombres: 'Ana', apellidos: 'Martinez Diaz', cargo: 'Asistente Administrativo', area: 'Administración', fechaIngreso: '2022-02-10T00:00:00.000Z', salario: 2500, diasVacaciones: 30, estado: 'Activo', avatarUrl: '' },
  { id: 5, dni: '75678901', nombres: 'Luis', apellidos: 'Sanchez Vargas', cargo: 'Jefe de Obras', area: 'Obras Públicas', fechaIngreso: '2018-11-05T00:00:00.000Z', salario: 6000, diasVacaciones: 30, estado: 'Activo', avatarUrl: '' },
  { id: 6, dni: '76789012', nombres: 'Sofia', apellidos: 'Ramirez Torres', cargo: 'Especialista en Logística', area: 'Logística', fechaIngreso: '2023-01-20T00:00:00.000Z', salario: 3800, diasVacaciones: 30, estado: 'Activo', avatarUrl: '' },
  { id: 7, dni: '77890123', nombres: 'Jorge', apellidos: 'Mendoza Flores', cargo: 'Ingeniero Residente', area: 'Obras Públicas', fechaIngreso: '2021-08-15T00:00:00.000Z', salario: 4800, diasVacaciones: 30, estado: 'Inactivo', avatarUrl: '' },
  { id: 8, dni: '78901234', nombres: 'Laura', apellidos: 'Castillo Ruiz', cargo: 'Trabajadora Social', area: 'Servicios Sociales', fechaIngreso: '2022-05-30T00:00:00.000Z', salario: 3200, diasVacaciones: 30, estado: 'Licencia', avatarUrl: '' },
];

const formatDate = (date: Date) => date.toISOString().split('T')[0];

const generateAttendancesForCurrentMonth = (): Attendance[] => {
    const attendances: Attendance[] = [];
    let id = 100;
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Specific alerts data
    // Employee 1 (Juan Pérez) will have multiple late entries
    // Employee 2 (Maria Lopez) will have an unexcused absence
    
    // Add 3 late entries for Juan Pérez
    attendances.push({ id: id++, employeeId: 1, date: formatDate(new Date(year, month, 2)), checkIn: '08:10', checkOut: '17:00', status: 'Tarde' });
    attendances.push({ id: id++, employeeId: 1, date: formatDate(new Date(year, month, 5)), checkIn: '08:25', checkOut: '17:05', status: 'Tarde' });
    attendances.push({ id: id++, employeeId: 1, date: formatDate(new Date(year, month, 9)), checkIn: '08:15', checkOut: '17:02', status: 'Tarde' });

    // Add unexcused absence for Maria Lopez
    attendances.push({ id: id++, employeeId: 2, date: formatDate(new Date(year, month, 3)), checkIn: null, checkOut: null, status: 'Falta' });
    
    // Fill some other random data for active employees
    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        if (date.getDay() === 0 || date.getDay() === 6 || date > now) { // Skip weekends and future dates
            continue;
        }
        const formattedDate = formatDate(date);
        for (const employee of employees) {
            // Skip if employee is not active or already has a record for this day
            if(employee.estado !== 'Activo' || attendances.some(a => a.employeeId === employee.id && a.date === formattedDate)) continue;
            
            const rand = Math.random();
            let status: 'Puntual' | 'Tarde' | 'Falta';
            let checkIn: string | null = null;
            let checkOut: string | null = null;

            if (rand < 0.9) { // 90% punctual
                status = 'Puntual';
                checkIn = `07:${Math.floor(Math.random() * 30) + 30}`; // 07:30 - 07:59
                checkOut = `17:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}`;
            } else { // 10% absent
                status = 'Falta';
            }
            
            attendances.push({
                id: id++,
                employeeId: employee.id,
                date: formattedDate,
                checkIn,
                checkOut,
                status
            });
        }
    }
    return attendances;
}


const generateNovember2025Attendances = (): Attendance[] => {
  const attendances: Attendance[] = [];
  let id = 200; // Start from a higher ID to avoid conflict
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
      
      attendances.push({
        id: id++,
        employeeId: employee.id,
        date: formattedDate,
        checkIn,
        checkOut,
        status
      });
    }
  }
  return attendances;
}


export const attendances: Attendance[] = [
  ...generateAttendancesForCurrentMonth(),
  ...generateNovember2025Attendances(),
];

const generateNovember2025Payrolls = (): Payroll[] => {
  const payrolls: Payroll[] = [];
  let id = 11; // Start from a higher ID
  const periodo = 'Noviembre 2025';

  for(const employee of employees) {
    if(employee.estado !== 'Activo') continue;
    const bonificaciones = Math.random() > 0.5 ? parseFloat((Math.random() * 500).toFixed(2)) : 0;
    const descuentos = parseFloat((employee.salario * 0.13).toFixed(2));
    const neto = parseFloat((employee.salario + bonificaciones - descuentos).toFixed(2));

    payrolls.push({
      id: id++,
      employeeId: employee.id,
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

export const payrolls: Payroll[] = [
  // Julio 2024
  { id: 1, employeeId: 1, periodo: 'Julio 2024', sueldoBase: 5000, bonificaciones: 200, descuentos: 650, neto: 4550, estado: 'Pagado' },
  { id: 2, employeeId: 2, periodo: 'Julio 2024', sueldoBase: 4500, bonificaciones: 150, descuentos: 585, neto: 4065, estado: 'Pagado' },
  { id: 3, employeeId: 3, periodo: 'Julio 2024', sueldoBase: 3500, bonificaciones: 0, descuentos: 455, neto: 3045, estado: 'Pagado' },
  { id: 4, employeeId: 4, periodo: 'Julio 2024', sueldoBase: 2500, bonificaciones: 0, descuentos: 325, neto: 2175, estado: 'Pagado' },
  { id: 5, employeeId: 5, periodo: 'Julio 2024', sueldoBase: 6000, bonificaciones: 500, descuentos: 780, neto: 5720, estado: 'Pagado' },
  // Junio 2024
  { id: 6, employeeId: 1, periodo: 'Junio 2024', sueldoBase: 5000, bonificaciones: 200, descuentos: 650, neto: 4550, estado: 'Pagado' },
  { id: 7, employeeId: 2, periodo: 'Junio 2024', sueldoBase: 4500, bonificaciones: 150, descuentos: 585, neto: 4065, estado: 'Pagado' },
  { id: 8, employeeId: 3, periodo: 'Junio 2024', sueldoBase: 3500, bonificaciones: 50, descuentos: 455, neto: 3095, estado: 'Pagado' },
  // Agosto 2024
  { id: 9, employeeId: 1, periodo: 'Agosto 2024', sueldoBase: 5100, bonificaciones: 0, descuentos: 663, neto: 4437, estado: 'Pendiente' },
  { id: 10, employeeId: 2, periodo: 'Agosto 2024', sueldoBase: 4500, bonificaciones: 200, descuentos: 585, neto: 4115, estado: 'Pendiente' },

  ...generateNovember2025Payrolls(),
];

export const previousPayrollsData: { [key: number]: number[] } = {
  1: [4550, 4550, 4500, 4600],
  2: [4065, 4065, 4050, 4100],
  3: [3045, 3045, 3000, 3050],
  4: [2175, 2175, 2150, 2200],
  5: [5720, 5720, 5700, 5800],
};


export const leaveRequests: LeaveRequest[] = [
  { id: 1, employeeId: 3, tipo: 'Vacaciones', fechaInicio: '2024-08-15', fechaFin: '2024-08-30', motivo: 'Viaje familiar programado', estado: 'Aprobado' },
  { id: 2, employeeId: 4, tipo: 'Permiso', fechaInicio: '2024-08-01', fechaFin: '2024-08-02', motivo: 'Asuntos personales urgentes', estado: 'Pendiente' },
  { id: 3, employeeId: 1, tipo: 'Vacaciones', fechaInicio: '2024-09-01', fechaFin: '2024-09-07', motivo: 'Descanso médico', estado: 'Rechazado' },
  { id: 4, employeeId: 1, tipo: 'Permiso', fechaInicio: '2024-08-05', fechaFin: '2024-08-05', motivo: 'Cita médica', estado: 'Pendiente' },
  { id: 5, employeeId: 2, tipo: 'Vacaciones', fechaInicio: '2024-07-20', fechaFin: '2024-07-25', motivo: 'Vacaciones de verano', estado: 'Aprobado' },
];
