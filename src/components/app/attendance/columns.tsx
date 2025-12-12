'use client';

import { ColumnDef } from '@tanstack/react-table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import type { Attendance, Employee } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import * as React from 'react';

// Add a helper property to Attendance for filtering
type AttendanceWithEmployee = Attendance & { employeeName: string };

const EmployeeInfo = ({ employeeId }: { employeeId: string }) => {
  const firestore = useFirestore();
  const employeesQuery = useMemoFirebase(() => collection(firestore, 'employees'), [firestore]);
  const { data: employees } = useCollection<Employee>(employeesQuery);
  const employee = employees?.find((e) => e.id === employeeId);

  if (!employee) {
    return null;
  }

  return (
    <div className="flex items-center gap-3">
      <Avatar>
        <AvatarImage src={employee.avatarUrl} alt={employee.nombres} />
        <AvatarFallback>
          {employee.nombres[0]}
          {employee.apellidos[0]}
        </AvatarFallback>
      </Avatar>
      <div className="flex flex-col">
        <span className="font-medium">{employee.nombres} {employee.apellidos}</span>
        <span className="text-sm text-muted-foreground">{employee.cargo}</span>
      </div>
    </div>
  );
};


export const columns: ColumnDef<AttendanceWithEmployee>[] = [
  {
    accessorKey: 'employeeName',
    header: 'Empleado',
    cell: ({ row }) => {
      return <EmployeeInfo employeeId={row.original.employeeId} />;
    },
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
