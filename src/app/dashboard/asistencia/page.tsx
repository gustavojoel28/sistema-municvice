'use client';

import * as React from 'react';
import { Download, UploadCloud, Calendar as CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, writeBatch, doc } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ReusableDataTable } from '@/components/app/reusable-data-table';
import { columnas, type AsistenciaConDetalles } from '@/components/app/asistencia/columnas';
import { toast } from '@/hooks/use-toast';
import type { Attendance, Employee } from '@/lib/types';
import { attendances as seedAttendances, type AttendanceSeed } from '@/lib/data';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';

export default function PaginaAsistencia() {
  const firestore = useFirestore();

  const attendancesQuery = useMemoFirebase(() => collection(firestore, 'attendances'), [firestore]);
  const { data: allAttendances, isLoading: isLoadingAttendances } = useCollection<Attendance>(attendancesQuery);

  const employeesQuery = useMemoFirebase(() => collection(firestore, 'employees'), [firestore]);
  const { data: employees, isLoading: isLoadingEmployees } = useCollection<Employee>(employeesQuery);
  
  const [date, setDate] = React.useState<Date | undefined>(new Date());
  const [filteredAttendances, setFilteredAttendances] = React.useState<Attendance[]>([]);
  const [isSeeding, setIsSeeding] = React.useState(false);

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

  const handleExport = () => {
    if (filteredAttendances.length === 0) {
      toast({
        variant: "destructive",
        title: "No hay datos para exportar",
        description: "Seleccione una fecha que contenga registros de asistencia.",
      });
      return;
    }
    
    const formattedDateForExport = date ? format(date, 'yyyy-MM-dd') : 'all';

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
    link.setAttribute('download', `asistencia_${formattedDateForExport}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const handleSeedData = async () => {
    if (!firestore || !employees || employees.length === 0) {
        toast({
            variant: 'destructive',
            title: 'Error de carga',
            description: 'Asegúrese de que los empleados de ejemplo se hayan cargado primero en la página de Empleados.',
        });
      return;
    };
    setIsSeeding(true);
  
    try {
      const batch = writeBatch(firestore);
      const attendancesCollection = collection(firestore, 'attendances');
      
      seedAttendances.forEach((attendanceTemplate: AttendanceSeed) => {
        const employeeInfo = employees.find(e => e.dni === attendanceTemplate.dni);
        if (employeeInfo) {
            const docRef = doc(attendancesCollection);
            const finalData: Omit<Attendance, 'id'> = {
                employeeId: employeeInfo.id,
                date: attendanceTemplate.date,
                checkIn: attendanceTemplate.checkIn,
                checkOut: attendanceTemplate.checkOut,
                status: attendanceTemplate.status,
            };
            batch.set(docRef, finalData);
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

  const enrichedAttendances: AsistenciaConDetalles[] = React.useMemo(() => {
    if (!filteredAttendances || !employees) return [];
    return filteredAttendances.map(att => {
        const employee = employees.find(e => e.id === att.employeeId);
        return {
            ...att,
            employee: employee || undefined,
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
        <div className="flex items-center gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn(
                    "w-auto justify-start text-left font-normal",
                    !date && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, "PPP", { locale: es }) : <span>Seleccione una fecha</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  initialFocus
                  locale={es}
                  disabled={(d) => d > new Date() || d < new Date("2020-01-01")}
                />
              </PopoverContent>
            </Popover>
            <Button variant="outline" onClick={handleExport}>
              <Download className="mr-2 h-4 w-4" />
              Exportar
            </Button>
          </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Registro de Asistencia del Día</CardTitle>
          <CardDescription>
            Mostrando registros para el {date ? format(date, "dd 'de' MMMM 'de' yyyy", { locale: es }) : 'día seleccionado'}.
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
                columns={columnas}
                data={enrichedAttendances}
                isLoading={isLoading}
                filterColumnId="employee"
                filterPlaceholder="Filtrar por empleado..."
              />
           )}
        </CardContent>
      </Card>
    </div>
  );
}
