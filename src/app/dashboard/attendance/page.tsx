'use client';

import * as React from 'react';
import { Download } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ReusableDataTable } from '@/components/app/reusable-data-table';
import { columns } from '@/components/app/attendance/columns';
import { attendances } from '@/lib/data';
import { Input } from '@/components/ui/input';

export default function AttendancePage() {
  const [date, setDate] = React.useState<Date | undefined>(new Date());
  const [isClient, setIsClient] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);
  }, []);

  const handleDateChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const dateValue = event.target.valueAsDate;
    if (dateValue) {
      // Correct for timezone offset
      const timezoneOffset = dateValue.getTimezoneOffset() * 60000;
      const adjustedDate = new Date(dateValue.getTime() + timezoneOffset);
      setDate(adjustedDate);
    } else {
      setDate(undefined);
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
              className="w-[280px]"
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
            data={attendances}
            filterColumnId="employeeName"
            filterPlaceholder="Filtrar por empleado..."
          />
        </CardContent>
      </Card>
    </div>
  );
}
