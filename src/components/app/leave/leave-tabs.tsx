'use client';

import * as React from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ReusableDataTable } from '@/components/app/reusable-data-table';
import { getLeaveColumns } from '@/components/app/leave/columns';
import type { LeaveRequest, User } from '@/lib/types';
import { Badge } from '@/components/ui/badge';

interface LeaveTabsProps {
  leaveRequests: LeaveRequest[];
  setLeaveRequests: Dispatch<SetStateAction<LeaveRequest[]>>;
  userRole: User['role'];
}

export function LeaveTabs({ leaveRequests, setLeaveRequests, userRole }: LeaveTabsProps) {
  const columns = getLeaveColumns(userRole, setLeaveRequests);

  const filteredData = (status: LeaveRequest['estado']) =>
    leaveRequests.filter((req) => req.estado === status);

  const pendingCount = filteredData('Pendiente').length;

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
              data={filteredData('Pendiente')}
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
              data={filteredData('Aprobado')}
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
              data={filteredData('Rechazado')}
              filterColumnId="employeeName"
              filterPlaceholder="Filtrar por empleado..."
            />
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
