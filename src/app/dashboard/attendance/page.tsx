'use client';

import * as React from 'react';
import { Download, UploadCloud } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, writeBatch } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ReusableDataTable } from '@/components/app/reusable-data-table';
import { columns } from '@/components/app/attendance/columns';
import { Input } from '@/components/ui/input';
import { toast } from '@/hooks/use-toast';
import type { Attendance, Employee } from '@/lib/types';
import { attendances as seedAttendances } from '@/lib/data';

export default function AttendancePage() {
  const firestore = useFirestore();

  const attendancesQuery = useMemoFirebase(() => collection(firestore, 'attendances'), [firestore]);
  const { data: allAttendances, isLoading: isLoadingAttendances } = useCollection<Attendance>(attendancesQuery);

  const employeesQuery = useMemoFirebase(() => collection(firestore, 'employees'), [firestore]);
  const { data: employees, isLoading: isLoadingEmployees } = useCollection<Employee>(employeesQuery);
  
  const [date, setDate] = React.useState<Date | undefined>(undefined);
  const [filteredAttendances, setFilteredAttendances] = React.useState<Attendance[]>([]);
  const [isClient, setIsClient] = React.useState(false);
  const [isSeeding, setIsSeeding] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);
    setDate(new Date());
  }, []);

  React.useEffect(() => {
    if (date && allAttendances) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (new Date(date).setHours(0, 0, 0, 0) > today.getTime()) {
        toast({
          variant: "destructive",
          title: "Fecha no válida",
          description: "No se puede visualizar la asistencia de días futuros.",
        });
        setFilteredAttendances([]);
      } else {
        const formattedDate = format(date, 'yyyy-MM-dd');
        const dataForDate = allAttendances.filter(a => a.date === formattedDate);
        setFilteredAttendances(dataForDate);
      }
    } else if (allAttendances) {
        setFilteredAttendances(allAttendances);
    }
  }, [date, allAttendances]);

  const handleDateChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const dateValue = event.target.valueAsDate;
    if (dateValue) {
      const timezoneOffset = dateValue.getTimezoneOffset() * 60000;
      const adjustedDate = new Date(dateValue.getTime() + timezoneOffset);
      setDate(adjustedDate);
    }
  };
  
  const formattedDateForInput = date ? format(date, 'yyyy-MM-dd') : '';

  const handleExport = () => {
    if (filteredAttendances.length === 0) {
      toast({
        variant: "destructive",
        title: "No hay datos para exportar",
        description: "Seleccione una fecha que contenga registros de asistencia.",
      });
      return;
    }

    const headers = ["Empleado", "DNI", "Fecha", "Entrada", "Salida", "Estado"];
    const csvContent = [
      headers.join(','),
      ...filteredAttendances.map(item => {
        const employee = employees?.find(e => e.id === item.employeeId);
        return [
          `"${employee?.nombres} ${employee?.apellidos}"`,
          employee?.dni,
          item.date,
          item.checkIn || 'N/A',
          item.checkOut || 'N/A',
          item.status,
        ].join(',');
      })
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.href) {
      URL.revokeObjectURL(link.href);
    }
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', `asistencia_${formattedDateForInput}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const handleSeedData = async () => {
    if (!firestore || !employees) return;
    setIsSeeding(true);
  
    try {
      const batch = writeBatch(firestore);
      const attendancesCollection = collection(firestore, 'attendances');
      
      const employeeIdMap: { [key: number]: string } = {};
      employees.forEach(emp => {
          const matchingSeedEmployee = seedAttendances.find(seed => seed.employeeId === emp.id);
          if (matchingSeedEmployee) {
              employeeIdMap[seed.employeeId] = emp.id;
          }
      });
      
      seedAttendances.forEach((attendanceTemplate) => {
        const docRef = collection(attendancesCollection).doc();
        
        const finalData = {
          ...attendanceTemplate,
          id: docRef.id,
        };
        // @ts-ignore
        delete finalData.employeeId; 
        
        const employeeInfo = employees.find(e => e.dni === {
            1: '71234567',
            2: '72345678',
            3: '73456789',
            4: '74567890',
            5: '75678901',
            6: '76789012',
            7: '77890123',
            8: '78901234',
        }[attendanceTemplate.employeeId as number]);

        if (employeeInfo) {
            batch.set(docRef, { ...finalData, employeeId: employeeInfo.id });
        }
      });
  
      await batch.commit();
  
      toast({
        title: '✅ Datos Cargados',
        description: 'Las asistencias de ejemplo han sido cargadas en Firestore.',
      });
    } catch (error) {
      console.error('Error seeding data:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'No se pudieron cargar los datos de ejemplo.',
      });
    } finally {
      setIsSeeding(false);
    }
  };

  const enrichedAttendances = React.useMemo(() => {
    if (!filteredAttendances || !employees) return [];
    return filteredAttendances.map(att => {
        const employee = employees.find(e => e.id === att.employeeId);
        return {
            ...att,
            employeeName: employee ? `${employee.nombres} ${employee.apellidos}` : 'Desconocido',
        }
    })
  }, [filteredAttendances, employees]);

  const isLoading = isLoadingAttendances || isLoadingEmployees;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="font-headline text-3xl font-bold tracking-tight">Control de Asistencia</h1>
          <p className="text-muted-foreground">Monitoree la asistencia diaria y genere reportes.</p>
        </div>
        {isClient && (
          <div className="flex items-center gap-2">
            <Input
              type="date"
              value={formattedDateForInput}
              onChange={handleDateChange}
              className="w-auto"
            />
            <Button variant="outline" onClick={handleExport}>
              <Download className="mr-2 h-4 w-4" />
              Exportar
            </Button>
          </div>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Registro de Asistencia del Día</CardTitle>
          <CardDescription>
            {isClient && (
              <>
                Mostrando registros para el {date ? format(date, "dd 'de' MMMM 'de' yyyy", { locale: es }) : 'día seleccionado'}.
              </>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!isLoading && allAttendances && allAttendances.length === 0 && (
            <div className="flex flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed border-muted-foreground/30 p-12 text-center">
              <h3 className="font-headline text-xl font-semibold tracking-tight">
                No hay registros de asistencia
              </h3>
              <p className="max-w-sm text-muted-foreground">
                Puede cargar un conjunto de datos de ejemplo para probar las alertas y visualizaciones.
              </p>
              <Button onClick={handleSeedData} disabled={isSeeding}>
                {isSeeding ? (
                  <><UploadCloud className="mr-2 h-4 w-4 animate-spin" />Cargando...</>
                ) : (
                  <><UploadCloud className="mr-2 h-4 w-4" />Cargar Asistencias de Ejemplo</>
                )}
              </Button>
            </div>
           )}
           {(!allAttendances || allAttendances.length > 0) && (
              <ReusableDataTable
                columns={columns}
                data={enrichedAttendances}
                isLoading={isLoading}
                filterColumnId="employeeName"
                filterPlaceholder="Filtrar por empleado..."
              />
           )}
        </CardContent>
      </Card>
    </div>
  );
}
