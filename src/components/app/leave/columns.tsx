'use client';

import { ColumnDef } from '@tanstack/react-table';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { ThumbsUp, ThumbsDown } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { LeaveRequest, User } from '@/lib/types';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import type { Dispatch, SetStateAction } from 'react';
import { useStore } from '@/store/app-store';

type LeaveWithEmployee = LeaveRequest & { employeeName: string };

const parseDateString = (dateString: string) => {
  // Handles both 'YYYY-MM-DD' and 'YYYY-MM-DDTHH:mm:ss.sssZ'
  const date = new Date(dateString);
  // Correct for timezone offset by getting UTC components
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const day = date.getUTCDate();
  return new Date(year, month, day);
};


export const getLeaveColumns = (
  userRole: User['role'],
  setLeaveRequests: (requests: LeaveRequest[]) => void
): ColumnDef<LeaveWithEmployee>[] => {

  const employees = useStore.getState().employees;
  const getEmployeeInfo = (employeeId: number) => employees.find((e) => e.id === employeeId);

  const handleStatusChange = (
    id: number,
    newStatus: 'Aprobado' | 'Rechazado'
  ) => {
    const currentRequests = useStore.getState().leaveRequests;
    const updatedRequests = currentRequests.map(req => req.id === id ? { ...req, estado: newStatus } : req)
    setLeaveRequests(updatedRequests);
    toast({
      title: `✅ Solicitud ${newStatus.toLowerCase()}`,
      description: `La solicitud ha sido marcada como ${newStatus.toLowerCase()}.`
    });
  };

  return [
    {
      accessorKey: 'employeeName',
      header: 'Empleado',
      cell: ({ row }) => {
        const employee = getEmployeeInfo(row.original.employeeId);
        return (
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarImage src={employee?.avatarUrl} alt={employee?.nombres} />
              <AvatarFallback>{employee?.nombres[0]}{employee?.apellidos[0]}</AvatarFallback>
            </Avatar>
            <span className="font-medium">{employee?.nombres} {employee?.apellidos}</span>
          </div>
        );
      },
      accessorFn: (row) => {
        const employee = getEmployeeInfo(row.employeeId);
        return `${employee?.nombres} ${employee?.apellidos}`;
      },
    },
    {
      accessorKey: 'tipo',
      header: 'Tipo',
      cell: ({ row }) => <Badge variant="outline">{row.original.tipo}</Badge>,
    },
    {
      accessorKey: 'fechas',
      header: 'Fechas Solicitadas',
      cell: ({ row }) => {
        const { fechaInicio, fechaFin } = row.original;
        const start = format(parseDateString(fechaInicio), "dd/MM/yy");
        const end = format(parseDateString(fechaFin), "dd/MM/yy");
        return <span>{start} - {end}</span>;
      },
    },
    {
      accessorKey: 'motivo',
      header: 'Motivo',
      cell: ({row}) => <p className="truncate max-w-xs">{row.original.motivo}</p>
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        const leaveRequest = row.original;

        if (userRole === 'Coordinador RRHH' && leaveRequest.estado === 'Pendiente') {
          return (
            <div className="flex justify-end gap-2">
              <Button size="sm" variant="outline" className="h-8 border-green-500 text-green-600 hover:bg-green-50 hover:text-green-700" onClick={() => handleStatusChange(leaveRequest.id, 'Aprobado')}>
                <ThumbsUp className="mr-2 h-4 w-4" /> Aprobar
              </Button>
              <Button size="sm" variant="outline" className="h-8 border-red-500 text-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => handleStatusChange(leaveRequest.id, 'Rechazado')}>
                <ThumbsDown className="mr-2 h-4 w-4" /> Rechazar
              </Button>
            </div>
          );
        }
        
        const status = leaveRequest.estado;
        const bgColor = status === 'Aprobado' ? 'bg-green-100 text-green-800' 
                      : status === 'Pendiente' ? 'bg-yellow-100 text-yellow-800' 
                      : 'bg-red-100 text-red-800';

        return <Badge className={cn("border-none", bgColor)}>{status}</Badge>;
      },
    },
  ]
};
