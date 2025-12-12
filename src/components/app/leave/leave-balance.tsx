'use client';

import * as React from 'react';
import { differenceInDays, parseISO } from 'date-fns';
import { Calendar, Check, MinusCircle, Hourglass } from 'lucide-react';
import { useStore } from '@/store/app-store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

interface LeaveBalanceProps {
  userId: number;
}

const calculateLeaveDays = (startDate: string, endDate: string): number => {
  const start = parseISO(startDate);
  const end = parseISO(endDate);
  // Add 1 to include both start and end dates
  return differenceInDays(end, start) + 1;
};

export function LeaveBalance({ userId }: LeaveBalanceProps) {
  const { employees, leaveRequests } = useStore();
  const [isClient, setIsClient] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);
  }, []);

  const currentUser = employees.find(e => e.id === userId);

  if (!isClient || !currentUser) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Cargando balance...</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    <div className="space-y-2">
                        <div className="flex justify-between items-center text-sm">
                            <span className="font-medium">Progreso</span>
                        </div>
                        <Progress value={0} />
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                        <div className="flex flex-col items-center justify-center p-4 bg-muted/50 rounded-lg h-28 animate-pulse"></div>
                        <div className="flex flex-col items-center justify-center p-4 bg-muted/50 rounded-lg h-28 animate-pulse"></div>
                        <div className="flex flex-col items-center justify-center p-4 bg-muted/50 rounded-lg h-28 animate-pulse"></div>
                        <div className="flex flex-col items-center justify-center p-4 bg-muted/50 rounded-lg h-28 animate-pulse"></div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
  }

  const currentUserRequests = leaveRequests.filter(
    req => req.employeeId === userId && req.tipo === 'Vacaciones'
  );

  const approvedDays = currentUserRequests
    .filter(req => req.estado === 'Aprobado')
    .reduce((total, req) => total + calculateLeaveDays(req.fechaInicio, req.fechaFin), 0);

  const pendingDays = currentUserRequests
    .filter(req => req.estado === 'Pendiente')
    .reduce((total, req) => total + calculateLeaveDays(req.fechaInicio, req.fechaFin), 0);
    
  const totalDays = currentUser.diasVacaciones;
  const availableDays = totalDays - approvedDays - pendingDays;
  const usedPercentage = totalDays > 0 ? ((approvedDays + pendingDays) / totalDays) * 100 : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Mi Saldo de Vacaciones</CardTitle>
        <CardDescription>Resumen de tus días de vacaciones para el período actual.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
            <div className="flex justify-between items-center text-sm">
                <span className="font-medium">Progreso</span>
                <span className="text-muted-foreground">{approvedDays + pendingDays} de {totalDays} días solicitados</span>
            </div>
            <Progress value={usedPercentage} aria-label={`${usedPercentage.toFixed(0)}% de vacaciones usadas`} />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div className="flex flex-col items-center justify-center p-4 bg-muted/50 rounded-lg">
            <Calendar className="h-6 w-6 mb-2 text-primary" />
            <p className="text-2xl font-bold">{totalDays}</p>
            <p className="text-sm text-muted-foreground">Días Totales</p>
          </div>
          <div className="flex flex-col items-center justify-center p-4 bg-muted/50 rounded-lg">
            <Check className="h-6 w-6 mb-2 text-green-600" />
            <p className="text-2xl font-bold">{approvedDays}</p>
            <p className="text-sm text-muted-foreground">Días Aprobados</p>
          </div>
          <div className="flex flex-col items-center justify-center p-4 bg-muted/50 rounded-lg">
            <Hourglass className="h-6 w-6 mb-2 text-yellow-600" />
            <p className="text-2xl font-bold">{pendingDays}</p>
            <p className="text-sm text-muted-foreground">Días Pendientes</p>
          </div>
          <div className="flex flex-col items-center justify-center p-4 bg-primary/10 rounded-lg border border-primary/20">
            <MinusCircle className="h-6 w-6 mb-2 text-primary" />
            <p className="text-2xl font-bold text-primary">{availableDays}</p>
            <p className="text-sm font-medium text-primary">Días Disponibles</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
