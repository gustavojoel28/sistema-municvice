'use client';

import * as React from 'react';
import { subMonths, format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { AlertCircle, Calendar } from 'lucide-react';
import type { Alert as AlertType, Employee, Attendance, LeaveRequest } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';

const ALERTS_PER_PAGE = 6;

export function AlertasDashboard() {
  const firestore = useFirestore();
  const { data: employees } = useCollection<Employee>(useMemoFirebase(() => collection(firestore, 'employees'), [firestore]));
  const { data: attendances } = useCollection<Attendance>(useMemoFirebase(() => collection(firestore, 'attendances'), [firestore]));
  const { data: leaveRequests } = useCollection<LeaveRequest>(useMemoFirebase(() => collection(firestore, 'leave_requests'), [firestore]));
  
  const [alerts, setAlerts] = React.useState<AlertType[]>([]);
  const [currentPage, setCurrentPage] = React.useState(0);

  React.useEffect(() => {
    if (!attendances || !leaveRequests) {
        setAlerts([]);
        return;
    }

    const generateAlerts = () => {
      const oneMonthAgo = subMonths(new Date(), 1);
      const newAlerts: AlertType[] = [];

      // 1. Unjustified Absences
      const unexcusedAbsences = attendances.filter(a => {
        if (a.status !== 'Falta') return false;
        const attendanceDate = parseISO(a.date);
        const hasApprovedLeave = leaveRequests.some(
          lr =>
            lr.employeeId === a.employeeId &&
            lr.estado === 'Aprobado' &&
            attendanceDate >= parseISO(lr.fechaInicio) &&
            attendanceDate <= parseISO(lr.fechaFin)
        );
        return !hasApprovedLeave;
      });

      unexcusedAbsences.forEach(absence => {
        newAlerts.push({
          id: `ua-${absence.id}`,
          employeeId: absence.employeeId,
          type: 'Ausencia no Justificada',
          date: absence.date,
          description: `Falta registrada el ${format(parseISO(absence.date), "d 'de' MMMM", { locale: es })}`,
        });
      });
      
      // 2. Lateness Recurrence
      const employeeTardiness: Record<string, number> = {};
      attendances.forEach(a => {
        if (a.status === 'Tarde' && parseISO(a.date) >= oneMonthAgo) {
          employeeTardiness[a.employeeId] = (employeeTardiness[a.employeeId] || 0) + 1;
        }
      });
      
      Object.entries(employeeTardiness).forEach(([employeeId, count]) => {
        if (count >= 3) {
          newAlerts.push({
            id: `lr-${employeeId}`,
            employeeId: employeeId,
            type: 'Reincidencia de Tardanzas',
            date: format(new Date(), 'yyyy-MM-dd'),
            description: `${count} tardanzas en el último mes.`,
          });
        }
      });
      
      // Sort alerts by date, most recent first
      const sortedAlerts = newAlerts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setAlerts(sortedAlerts);
    };

    generateAlerts();
  }, [attendances, leaveRequests]);

  const getEmployee = (id: string): Employee | undefined => {
    return employees?.find(e => e.id === id);
  }
  
  const totalPages = Math.ceil(alerts.length / ALERTS_PER_PAGE);
  const startIndex = currentPage * ALERTS_PER_PAGE;
  const endIndex = startIndex + ALERTS_PER_PAGE;
  const paginatedAlerts = alerts.slice(startIndex, endIndex);

  const handleNextPage = () => {
    if (currentPage < totalPages - 1) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };


  if (alerts.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline">
          <AlertCircle className="h-6 w-6 text-destructive" />
          Alertas de Asistencia
        </CardTitle>
        <CardDescription>
          Incidencias importantes que requieren su atención.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Empleado</TableHead>
              <TableHead>Tipo de Alerta</TableHead>
              <TableHead>Detalle</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedAlerts.map(alert => {
              const employee = getEmployee(alert.employeeId);
              if (!employee) return null;
              
              const initials = `${employee.nombres[0] || ''}${employee.apellidos[0] || ''}`;

              return (
                <TableRow key={alert.id}>
                  <TableCell>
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
                  </TableCell>
                  <TableCell>
                    <Badge variant={alert.type === 'Ausencia no Justificada' ? 'destructive' : 'default'} className="bg-yellow-100 text-yellow-800 border-none">
                      {alert.type}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>{alert.description}</span>
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </CardContent>
      {totalPages > 1 && (
        <CardFooter className="flex justify-end space-x-2 pt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={handlePrevPage}
            disabled={currentPage === 0}
          >
            Anterior
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleNextPage}
            disabled={currentPage >= totalPages - 1}
          >
            Siguiente
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
