'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import type { Attendance, Employee } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

// Add a helper property to Attendance for filtering and display
export type AsistenciaConDetalles = Attendance & { employee?: Employee };

export const columnas: ColumnDef<AsistenciaConDetalles>[] = [
  {
    accessorKey: 'employee',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Empleado
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const { employee } = row.original;
      if (!employee) {
          return <span className="text-muted-foreground">Desconocido</span>;
      }

      const initials = `${employee.nombres?.[0] ?? ''}${employee.apellidos?.[0] ?? ''}`;

      return (
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarImage src={employee.avatarUrl} alt={employee.nombres} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="font-medium">{employee.nombres} {employee.apellidos}</span>
            <span className="text-sm text-muted-foreground">{employee.cargo}</span>
          </div>
        </div>
      );
    },
    accessorFn: (row) => row.employee ? `${row.employee.nombres} ${row.employee.apellidos}` : 'Desconocido',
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
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id));
    },
  },
];
