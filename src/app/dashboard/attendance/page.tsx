'use client';

import * as React from 'react';
import { Download } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ReusableDataTable } from '@/components/app/reusable-data-table';
import { columns } from '@/components/app/attendance/columns';
import { attendances as allAttendances } from '@/lib/data';
import { Input } from '@/components/ui/input';
import { toast } from '@/hooks/use-toast';
import type { Attendance } from '@/lib/types';

export default function AttendancePage() {
  const [date, setDate] = React.useState<Date>(new Date());
  const [filteredAttendances, setFilteredAttendances] = React.useState<Attendance[]>([]);
  const [isClient, setIsClient] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);
  }, []);

  React.useEffect(() => {
    if (date) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (date > today) {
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
    }
  }, [date]);

  const handleDateChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const dateValue = event.target.valueAsDate;
    if (dateValue) {
      const timezoneOffset = dateValue.getTimezoneOffset() * 60000;
      const adjustedDate = new Date(dateValue.getTime() + timezoneOffset);
      setDate(adjustedDate);
    }
  };
  
  const formattedDateForInput = date ? format(date, 'yyyy-MM-dd') : '';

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
            <Button variant="outline">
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
          <ReusableDataTable
            columns={columns}
            data={filteredAttendances}
            filterColumnId="employeeName"
            filterPlaceholder="Filtrar por empleado..."
          />
        </CardContent>
      </Card>
    </div>
  );
}
