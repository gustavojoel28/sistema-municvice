'use client';

import { ColumnDef } from '@tanstack/react-table';
import { MoreHorizontal, ArrowUpDown } from 'lucide-react';
import Image from 'next/image';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import type { Employee } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';


export const getColumnasEmpleados = (
  onEdit: (employee: Employee) => void,
  onDelete: (employee: Employee) => void
): ColumnDef<Employee>[] => [
  {
    accessorKey: 'nombres',
    header: 'Empleado',
    cell: ({ row }) => {
      const employee = row.original;
      const initials = `${employee.nombres[0] || ''}${employee.apellidos[0] || ''}`;
      return (
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarImage src={employee.avatarUrl} alt={`${employee.nombres} ${employee.apellidos}`} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="font-medium">{employee.nombres} {employee.apellidos}</span>
            <span className="text-sm text-muted-foreground">{employee.dni}</span>
          </div>
        </div>
      );
    },
    accessorFn: (row) => `${row.nombres} ${row.apellidos} ${row.dni}`
  },
  {
    accessorKey: 'cargo',
    header: 'Cargo',
  },
  {
    accessorKey: 'area',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Área
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
  },
  {
    accessorKey: 'salario',
    header: () => <div className="text-right">Salario</div>,
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue('salario'));
      const formatted = new Intl.NumberFormat('es-PE', {
        style: 'currency',
        currency: 'PEN',
      }).format(amount);

      return <div className="text-right font-medium">{formatted}</div>;
    },
  },
  {
    accessorKey: 'estado',
    header: 'Estado',
    cell: ({ row }) => {
      const status = row.getValue('estado') as string;
      const bgColor = status === 'Activo' ? 'bg-green-100 text-green-800' : status === 'Licencia' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800';
      return <Badge className={cn("border-none", bgColor)}>{status}</Badge>;
    },
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      const employee = row.original;

      return (
        <div className="text-right">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Abrir menú</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Acciones</DropdownMenuLabel>
              <DropdownMenuItem 
                onClick={() => {
                  navigator.clipboard.writeText(employee.dni);
                  toast({ title: '✅ Copiado', description: 'DNI copiado al portapapeles.' });
                }}
              >
                Copiar DNI
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => toast({ title: 'Próximamente', description: 'La visualización de legajos estará disponible pronto.' })}>
                Ver Legajo
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit(employee)}>
                Editar
              </DropdownMenuItem>
              <DropdownMenuItem 
                className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                onClick={() => onDelete(employee)}
              >
                Eliminar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      );
    },
  },
];
