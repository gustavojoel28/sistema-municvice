'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ReusableDataTable } from '@/components/app/reusable-data-table';
import { getLeaveColumns } from '@/components/app/leave/columns';
import type { LeaveRequest } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { useStore } from '@/store/app-store';

export function LeaveTabs() {
  const { leaveRequests, currentUser } = useStore(state => ({
    leaveRequests: state.leaveRequests,
    currentUser: state.currentUser,
  }));
  const columns = getLeaveColumns();
  
  if (!currentUser) return null;

  const userRequests = leaveRequests.filter(req => req.employeeId === currentUser.id);

  // Filter logic for managers/HR
  const pendingRequests = leaveRequests.filter(req => req.estado === 'Pendiente');
  const approvedRequests = leaveRequests.filter(req => req.estado === 'Aprobado');
  const rejectedRequests = leaveRequests.filter(req => req.estado === 'Rechazado');

  const pendingCount = pendingRequests.length;
  
  if (currentUser.role === 'Empleado') {
    return (
       <Card>
          <CardHeader>
            <CardTitle>Mis Solicitudes</CardTitle>
            <CardDescription>Un historial de todas tus solicitudes de licencia y vacaciones.</CardDescription>
          </CardHeader>
          <CardContent>
             <ReusableDataTable
              columns={columns}
              data={userRequests}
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
              filterColumnId="employeeName"
              filterPlaceholder="Filtrar por empleado..."
            />
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
