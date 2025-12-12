'use client';

import * as React from 'react';
import { subMonths, format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { AlertCircle, User, Calendar } from 'lucide-react';
import { useStore } from '@/store/app-store';
import type { Alert as AlertType, Employee } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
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

export function DashboardAlerts() {
  const { employees, attendances, leaveRequests } = useStore();
  const [alerts, setAlerts] = React.useState<AlertType[]>([]);

  React.useEffect(() => {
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
      const employeeTardiness: Record<number, number> = {};
      attendances.forEach(a => {
        if (a.status === 'Tarde' && parseISO(a.date) >= oneMonthAgo) {
          employeeTardiness[a.employeeId] = (employeeTardiness[a.employeeId] || 0) + 1;
        }
      });
      
      Object.entries(employeeTardiness).forEach(([employeeId, count]) => {
        if (count >= 3) {
          const numEmployeeId = parseInt(employeeId, 10);
          newAlerts.push({
            id: `lr-${employeeId}`,
            employeeId: numEmployeeId,
            type: 'Reincidencia de Tardanzas',
            date: format(new Date(), 'yyyy-MM-dd'),
            description: `${count} tardanzas en el último mes.`,
          });
        }
      });
      
      setAlerts(newAlerts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    };

    generateAlerts();
  }, [attendances, leaveRequests]);

  const getEmployee = (id: number): Employee | undefined => {
    return employees.find(e => e.id === id);
  }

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
            {alerts.map(alert => {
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
    </Card>
  );
}
