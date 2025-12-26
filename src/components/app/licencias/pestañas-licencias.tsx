'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ReusableDataTable } from '@/components/app/reusable-data-table';
import { getColumnasLicencias } from '@/components/app/licencias/columnas';
import type { LeaveRequest, Employee } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { useAuthContext } from '@/hooks/use-auth-provider';

type SolicitudConNombreEmpleado = LeaveRequest & { employeeName?: string };

export function PestañasLicencias() {
  const { user } = useAuthContext();
  const firestore = useFirestore();

  const employeesQuery = useMemoFirebase(() => collection(firestore, 'employees'), [firestore]);
  const { data: employees } = useCollection<Employee>(employeesQuery);

  const leaveRequestsQuery = useMemoFirebase(() => {
    if (!user) return null;
    if (user.role === 'Empleado') {
      return query(collection(firestore, 'leave_requests'), where('employeeId', '==', user.uid));
    }
    return collection(firestore, 'leave_requests');
  }, [firestore, user]);

  const { data: leaveRequests, isLoading } = useCollection<LeaveRequest>(leaveRequestsQuery);

  const enrichedRequests = React.useMemo(() => {
    if (!leaveRequests || !employees) return [];
    return leaveRequests.map(req => {
      const employee = employees.find(e => e.id === req.employeeId);
      return {
        ...req,
        employeeName: employee ? `${employee.nombres} ${employee.apellidos}` : 'Desconocido',
      }
    })
  }, [leaveRequests, employees]);

  const columns = React.useMemo(() => getColumnasLicencias(employees || [], user, firestore), [employees, user, firestore]);
  
  if (!user) return null;

  const pendingRequests = enrichedRequests.filter(req => req.estado === 'Pendiente');
  const approvedRequests = enrichedRequests.filter(req => req.estado === 'Aprobado');
  const rejectedRequests = enrichedRequests.filter(req => req.estado === 'Rechazado');
  const pendingCount = pendingRequests.length;
  
  if (user.role === 'Empleado') {
    return (
       <Card>
          <CardHeader>
            <CardTitle>Mis Solicitudes</CardTitle>
            <CardDescription>Un historial de todas tus solicitudes de licencia y vacaciones.</CardDescription>
          </CardHeader>
          <CardContent>
             <ReusableDataTable
              columns={columns}
              data={enrichedRequests}
              isLoading={isLoading}
              filterColumnId="tipo"
              filterPlaceholder="Filtrar por tipo..."
            />
          </CardContent>
        </Card>
    );
  }

  return (
    <Tabs defaultValue="pending" className="space-y-4">
      <TabsList>
        <TabsTrigger value="pending">
          Pendientes
          {pendingCount > 0 && <Badge className="ml-2 bg-primary text-primary-foreground">{pendingCount}</Badge>}
        </TabsTrigger>
        <TabsTrigger value="approved">Aprobadas</TabsTrigger>
        <TabsTrigger value="rejected">Rechazadas</TabsTrigger>
      </TabsList>
      <TabsContent value="pending">
        <Card>
          <CardHeader>
            <CardTitle>Solicitudes Pendientes de Aprobación</CardTitle>
            <CardDescription>Revise y gestione las nuevas solicitudes de licencias.</CardDescription>
          </CardHeader>
          <CardContent>
            <ReusableDataTable
              columns={columns}
              data={pendingRequests}
              isLoading={isLoading}
              filterColumnId="employeeName"
              filterPlaceholder="Filtrar por empleado..."
            />
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="approved">
        <Card>
          <CardHeader>
            <CardTitle>Solicitudes Aprobadas</CardTitle>
            <CardDescription>Historial de licencias y vacaciones aprobadas.</CardDescription>
          </CardHeader>
          <CardContent>
            <ReusableDataTable
              columns={columns}
              data={approvedRequests}
              isLoading={isLoading}
              filterColumnId="employeeName"
              filterPlaceholder="Filtrar por empleado..."
            />
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="rejected">
        <Card>
          <CardHeader>
            <CardTitle>Solicitudes Rechazadas</CardTitle>
            <CardDescription>Historial de solicitudes que no fueron aprobadas.</CardDescription>
          </CardHeader>
          <CardContent>
            <ReusableDataTable
              columns={columns}
              data={rejectedRequests}
              isLoading={isLoading}
              filterColumnId="employeeName"
              filterPlaceholder="Filtrar por empleado..."
            />
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
