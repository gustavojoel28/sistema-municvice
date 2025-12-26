'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  CalendarCheck2,
  Users,
  AlertTriangle,
} from 'lucide-react';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { format } from 'date-fns';
import { AlertasDashboard } from './alertas';
import { useAuthContext } from '@/hooks/use-auth-provider';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import type { Employee, Attendance, LeaveRequest } from '@/lib/types';

export function ResumenDashboard() {
  const firestore = useFirestore();
  const { user } = useAuthContext();

  const employeesQuery = useMemoFirebase(() => collection(firestore, 'employees'), [firestore]);
  const { data: employees, isLoading: isLoadingEmployees } = useCollection<Employee>(employeesQuery);

  const todayStr = React.useMemo(() => format(new Date(), 'yyyy-MM-dd'), []);
  const attendancesQuery = useMemoFirebase(() => query(collection(firestore, 'attendances'), where('date', '==', todayStr)), [firestore, todayStr]);
  const { data: todayAttendances, isLoading: isLoadingAttendances } = useCollection<Attendance>(attendancesQuery);

  const leaveRequestsQuery = useMemoFirebase(() => collection(firestore, 'leave_requests'), [firestore]);
  const { data: leaveRequests, isLoading: isLoadingLeaves } = useCollection<LeaveRequest>(leaveRequestsQuery);

  const [isClient, setIsClient] = React.useState(false);
  React.useEffect(() => {
    setIsClient(true);
  }, []);

  const totalEmployees = employees?.length ?? 0;
  
  const todayPresent = todayAttendances?.filter(a => a.status === 'Puntual' || a.status === 'Tarde').length ?? 0;
  const todayLate = todayAttendances?.filter(a => a.status === 'Tarde').length ?? 0;
  
  const pendingLeaves = leaveRequests?.filter(l => l.estado === 'Pendiente').length ?? 0;

  const employeeByArea = (employees || []).reduce((acc, employee) => {
    acc[employee.area] = (acc[employee.area] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.entries(employeeByArea).map(([name, total]) => ({
    name,
    total,
  }));
  
  const isLoading = isLoadingEmployees || isLoadingAttendances || isLoadingLeaves;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-headline text-3xl font-bold tracking-tight">
          {user ? `Bienvenido, ${user.name}` : 'Panel de Control'}
        </h1>
        <p className="text-muted-foreground">Una vista general de las métricas de RRHH.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Link href="/dashboard/empleados">
          <Card className="hover:bg-muted/50 transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Empleados</CardTitle>
              <Users className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalEmployees}</div>
              <p className="text-xs text-muted-foreground">Empleados activos e inactivos</p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/dashboard/asistencia">
          <Card className="hover:bg-muted/50 transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Asistencia de Hoy</CardTitle>
              <Activity className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isClient ? (
                <>
                  <div className="text-2xl font-bold">{todayPresent} / {totalEmployees}</div>
                  <p className="text-xs text-muted-foreground">{todayLate} tardanzas hoy</p>
                </>
              ) : (
                <>
                  <div className="text-2xl font-bold">- / {totalEmployees}</div>
                  <p className="text-xs text-muted-foreground">Cargando...</p>
                </>
              )}
            </CardContent>
          </Card>
        </Link>
        <Link href="/dashboard/licencias">
          <Card className="hover:bg-muted/50 transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Solicitudes Pendientes</CardTitle>
              <CalendarCheck2 className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">+{pendingLeaves}</div>
              <p className="text-xs text-muted-foreground">Licencias y vacaciones por aprobar</p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/dashboard/planillas">
          <Card className="border-yellow-500/50 bg-yellow-500/5 hover:bg-yellow-500/10 transition-colors">
             <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-yellow-800">Anomalías en Planilla</CardTitle>
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-900">1</div>
              <p className="text-xs text-yellow-700">Casos detectados por IA para revisión</p>
            </CardContent>
          </Card>
        </Link>
      </div>

      <AlertasDashboard />

      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Distribución de Empleados por Área</CardTitle>
        </CardHeader>
        <CardContent className="pl-2">
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="name"
                stroke="#888888"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#888888"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${value}`}
              />
              <Tooltip
                cursor={{ fill: 'hsl(var(--accent))', opacity: 0.3 }}
                contentStyle={{ 
                  background: 'hsl(var(--background))', 
                  border: '1px solid hsl(var(--border))', 
                  borderRadius: 'var(--radius)' 
                }}
              />
              <Bar dataKey="total" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
