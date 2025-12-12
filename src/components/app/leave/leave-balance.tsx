'use client';

import * as React from 'react';
import { differenceInDays, parseISO } from 'date-fns';
import { Calendar, Check, MinusCircle, Hourglass } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useCollection, useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, doc, query, where } from 'firebase/firestore';
import type { Employee, LeaveRequest } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

interface LeaveBalanceProps {
  userId: string;
}

const calculateLeaveDays = (startDate: string, endDate: string): number => {
  const start = parseISO(startDate);
  const end = parseISO(endDate);
  // Add 1 to include both start and end dates
  return differenceInDays(end, start) + 1;
};

const LeaveBalanceLoader = () => (
    <Card>
        <CardHeader>
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
        </CardHeader>
        <CardContent>
            <div className="space-y-4">
                <div className="space-y-2">
                    <div className="flex justify-between items-center text-sm">
                        <Skeleton className="h-5 w-24" />
                        <Skeleton className="h-5 w-32" />
                    </div>
                    <Skeleton className="h-4 w-full" />
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                    {[...Array(4)].map((_, i) => (
                      <div key={i} className="flex flex-col items-center justify-center p-4 bg-muted/50 rounded-lg h-28">
                        <Skeleton className="h-8 w-8 mb-2 rounded-full" />
                        <Skeleton className="h-7 w-12" />
                        <Skeleton className="h-4 w-20 mt-1" />
                      </div>
                    ))}
                </div>
            </div>
        </CardContent>
    </Card>
);

export function LeaveBalance({ userId }: LeaveBalanceProps) {
  const firestore = useFirestore();

  const employeeRef = useMemoFirebase(() => doc(firestore, 'employees', userId), [firestore, userId]);
  const { data: employee, isLoading: isLoadingEmployee } = useDoc<Employee>(employeeRef);

  const leaveRequestsQuery = useMemoFirebase(() => query(
    collection(firestore, 'leave_requests'),
    where('employeeId', '==', userId),
    where('tipo', '==', 'Vacaciones')
  ), [firestore, userId]);
  const { data: leaveRequests, isLoading: isLoadingRequests } = useCollection<LeaveRequest>(leaveRequestsQuery);

  if (isLoadingEmployee || isLoadingRequests) {
    return <LeaveBalanceLoader />;
  }

  if (!employee) {
    return null; // Or some error state
  }
  
  const approvedDays = (leaveRequests || [])
    .filter(req => req.estado === 'Aprobado')
    .reduce((total, req) => total + calculateLeaveDays(req.fechaInicio, req.fechaFin), 0);

  const pendingDays = (leaveRequests || [])
    .filter(req => req.estado === 'Pendiente')
    .reduce((total, req) => total + calculateLeaveDays(req.fechaInicio, req.fechaFin), 0);
    
  const totalDays = employee.diasVacaciones;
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
