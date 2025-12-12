'use client';

import { ColumnDef } from '@tanstack/react-table';
import { format, parseISO, differenceInDays, isPast, isFuture, isWithinInterval } from 'date-fns';
import { es } from 'date-fns/locale';
import { ThumbsUp, ThumbsDown, CalendarCheck, CalendarClock, CalendarX } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { LeaveRequest } from '@/lib/types';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import { useStore } from '@/store/app-store';
import { Progress } from '@/components/ui/progress';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';


type LeaveWithEmployee = LeaveRequest & { employeeName: string };

const parseDateString = (dateString: string) => {
  return parseISO(dateString);
};


export const getLeaveColumns = (
): ColumnDef<LeaveWithEmployee>[] => {

  const { employees, updateLeaveRequestStatus, currentUser } = useStore.getState();
  const getEmployeeInfo = (employeeId: number) => employees.find((e) => e.id === employeeId);

  const handleStatusChange = (
    id: number,
    newStatus: 'Aprobado' | 'Rechazado'
  ) => {
    updateLeaveRequestStatus(id, newStatus);
    toast({
      title: `✅ Solicitud ${newStatus.toLowerCase()}`,
      description: `La solicitud ha sido marcada como ${newStatus.toLowerCase()}.`
    });
  };
  
  const LeaveStatusIndicator = ({ leaveRequest }: { leaveRequest: LeaveRequest }) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startDate = parseDateString(leaveRequest.fechaInicio);
    const endDate = parseDateString(leaveRequest.fechaFin);

    if (isFuture(startDate)) {
      return (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Badge variant="outline" className="border-cyan-500 text-cyan-600 bg-cyan-50">
                 <CalendarClock className="mr-1 h-3 w-3" /> Próximo
              </Badge>
            </TooltipTrigger>
            <TooltipContent>
              <p>Inicia en {differenceInDays(startDate, today)} día(s)</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    }

    if (isPast(endDate)) {
      return (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
                <Badge variant="outline" className="border-gray-400 text-gray-600 bg-gray-100">
                    <CalendarX className="mr-1 h-3 w-3" /> Finalizado
                </Badge>
            </TooltipTrigger>
            <TooltipContent>
              <p>Finalizó hace {differenceInDays(today, endDate)} día(s)</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    }
    
    if (isWithinInterval(today, { start: startDate, end: endDate })) {
      const totalDays = differenceInDays(endDate, startDate) + 1;
      const elapsedDays = differenceInDays(today, startDate) + 1;
      const progress = (elapsedDays / totalDays) * 100;

      return (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger className="w-full">
              <div className="flex flex-col gap-1.5 items-start">
                  <div className="flex items-center gap-1.5">
                    <Badge variant="outline" className="border-green-500 text-green-600 bg-green-50">
                        <CalendarCheck className="mr-1 h-3 w-3" /> En Curso
                    </Badge>
                  </div>
                  <Progress value={progress} className="h-2 w-24" />
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <p>Día {elapsedDays} de {totalDays}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    }
    
    // Fallback for any edge cases
    return <Badge className="bg-green-100 text-green-800 border-none">Aprobado</Badge>
  }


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
      header: 'Estado',
      cell: ({ row }) => {
        const leaveRequest = row.original;
        const canApprove = currentUser && (currentUser.role === 'Coordinador RRHH' || currentUser.role === 'Jefe de Area' || currentUser.role === 'Admin');

        if (canApprove && leaveRequest.estado === 'Pendiente') {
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

        if (status === 'Aprobado') {
          return <LeaveStatusIndicator leaveRequest={leaveRequest} />;
        }
        
        const badgeClass = status === 'Pendiente' ? 'bg-yellow-100 text-yellow-800' 
                         : 'bg-red-100 text-red-800';

        return <Badge className={cn("border-none", badgeClass)}>{status}</Badge>;
      },
    },
  ]
};
