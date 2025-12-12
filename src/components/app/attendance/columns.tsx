'use client';

import { ColumnDef } from '@tanstack/react-table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import type { Attendance } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useStore } from '@/store/app-store';

// Add a helper property to Attendance for filtering
type AttendanceWithEmployee = Attendance & { employeeName: string };

export const columns: ColumnDef<AttendanceWithEmployee>[] = [
  {
    accessorKey: 'employeeName',
    header: 'Empleado',
    cell: ({ row }) => {
      const employees = useStore.getState().employees;
      const getEmployeeInfo = (employeeId: number) => {
        return employees.find((e) => e.id === employeeId);
      };
      const employee = getEmployeeInfo(row.original.employeeId);
      return (
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarImage src={employee?.avatarUrl} alt={employee?.nombres} />
            <AvatarFallback>
              {employee?.nombres[0]}
              {employee?.apellidos[0]}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="font-medium">{employee?.nombres} {employee?.apellidos}</span>
            <span className="text-sm text-muted-foreground">{employee?.cargo}</span>
          </div>
        </div>
      );
    },
    accessorFn: (row) => {
        const employees = useStore.getState().employees;
        const getEmployeeInfo = (employeeId: number) => {
            return employees.find((e) => e.id === employeeId);
        };
        const employee = getEmployeeInfo(row.employeeId);
        return `${employee?.nombres} ${employee?.apellidos}`;
    }
  },
  {
    accessorKey: 'checkIn',
    header: 'Entrada',
    cell: ({ row }) => {
        const checkIn = row.getValue('checkIn') as string | null;
        if (!checkIn) return <span className="text-muted-foreground">-</span>;
        return <span>{checkIn} hs</span>;
    }
  },
  {
    accessorKey: 'checkOut',
    header: 'Salida',
    cell: ({ row }) => {
        const checkOut = row.getValue('checkOut') as string | null;
        if (!checkOut) return <span className="text-muted-foreground">-</span>;
        return <span>{checkOut} hs</span>;
    }
  },
  {
    accessorKey: 'status',
    header: 'Estado',
    cell: ({ row }) => {
      const status = row.getValue('status') as string;
      const bgColor = status === 'Puntual' ? 'bg-green-100 text-green-800' 
                    : status === 'Tarde' ? 'bg-yellow-100 text-yellow-800' 
                    : 'bg-red-100 text-red-800';
      return <Badge className={cn("border-none capitalize", bgColor)}>{status}</Badge>;
    },
  },
];
