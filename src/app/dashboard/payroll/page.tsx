'use client';

import * as React from 'react';
import { Download, VenetianMask } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import type { Payroll, Employee } from '@/lib/types';
import { payrollAnomalyDetection } from '@/ai/flows/payroll-anomaly-detection';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ReusableDataTable } from '@/components/app/reusable-data-table';
import { getPayrollColumns } from '@/components/app/payroll/columns';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { toast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';

export default function PayrollPage() {
  const firestore = useFirestore();
  
  const [selectedMonth, setSelectedMonth] = React.useState<Date | undefined>(undefined);
  const [analysisResult, setAnalysisResult] = React.useState<{ payroll: Payroll, result: any } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = React.useState<string | null>(null);
  const [isClient, setIsClient] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);
    // Set initial month to the one with mock data
    const mockDate = new Date();
    mockDate.setMonth(mockDate.getMonth()); 
    setSelectedMonth(mockDate);
  }, []);

  const capitalizedMonth = selectedMonth 
    ? (d => d.charAt(0).toUpperCase() + d.slice(1))(format(selectedMonth, 'MMMM yyyy', { locale: es }))
    : '';

  // Still using mock data for payrolls for now as it's not fully migrated
  const { allPayrolls: mockPayrolls, previousPayrollsData: mockPreviousPayrolls, employees: mockEmployees } = useCollection(null).data || { allPayrolls: [], previousPayrollsData: {}, employees: [] };
  
  // This page is partially migrated. It fetches employees from firestore but payrolls from mock store.
  const employeesQuery = useMemoFirebase(() => collection(firestore, 'employees'), [firestore]);
  const { data: employees, isLoading: isLoadingEmployees } = useCollection<Employee>(employeesQuery);
  
  const filteredPayrolls: Payroll[] = React.useMemo(() => {
    if (!capitalizedMonth || !mockPayrolls) return [];
    // The data is still local, so we filter it on the client
    // @ts-ignore
    return mockPayrolls.filter(p => p.periodo === capitalizedMonth);
  }, [capitalizedMonth, mockPayrolls]);
  

  const handleMonthChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const monthValue = event.target.value; // YYYY-MM
    if (monthValue) {
      const [year, month] = monthValue.split('-').map(Number);
      setSelectedMonth(new Date(year, month - 1));
    }
  };

  const formattedMonthForInput = selectedMonth ? format(selectedMonth, 'yyyy-MM') : '';
  const formattedMonthForTitle = selectedMonth ? format(selectedMonth, 'MMMM yyyy', { locale: es }) : '';
  const capitalizedTitle = formattedMonthForTitle.charAt(0).toUpperCase() + formattedMonthForTitle.slice(1);


  const handleAnalyze = async (payroll: Payroll) => {
    setIsAnalyzing(payroll.id);
    setAnalysisResult(null);

    const employee = employees?.find(e => e.id === payroll.employeeId);
    if (!employee) return;

    try {
      // Create a deviation for demonstration
      const currentPayrollAmount = payroll.neto + 500;
      
      const result = await payrollAnomalyDetection({
        employeeId: employee.dni,
        currentPayroll: currentPayrollAmount,
        // @ts-ignore
        previousPayrolls: mockPreviousPayrolls[payroll.employeeId] || [],
      });
      setAnalysisResult({ payroll, result });
    } catch (error) {
      console.error("Error analyzing payroll:", error);
      toast({
        variant: "destructive",
        title: "Error de Análisis",
        description: "No se pudo contactar el servicio de IA para el análisis.",
      });
      setAnalysisResult(null);
    } finally {
      setIsAnalyzing(null);
    }
  };

  const handleExport = () => {
    if (filteredPayrolls.length === 0) {
      toast({
        variant: 'destructive',
        title: 'No hay datos para exportar',
        description: 'No hay registros de planillas para el mes seleccionado.',
      });
      return;
    }

    const formatSunatNumber = (num: number) => num.toFixed(2);

    const txtContent = filteredPayrolls
      .map(item => {
        const employee = employees?.find(e => e.id === item.employeeId);
        if (!employee) return '';
        const tipoDocumento = '1'; // 1 para DNI
        const numeroDocumento = employee.dni;
        const remuneracionBasica = formatSunatNumber(item.sueldoBase);
        const bonificaciones = formatSunatNumber(item.bonificaciones);
        const descuentos = formatSunatNumber(item.descuentos);
        
        return [
          tipoDocumento,
          numeroDocumento,
          remuneracionBasica,
          bonificaciones,
          descuentos,
        ].join('|');
      })
      .filter(line => line)
      .join('\n');

    const blob = new Blob([txtContent], { type: 'text/plain;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.href) {
      URL.revokeObjectURL(link.href);
    }
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', `planilla_PLAME_${formattedMonthForInput}.txt`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: '✅ Exportación Iniciada',
      description: `Se ha generado el archivo planilla_PLAME_${formattedMonthForInput}.txt`,
    });
  };

  const payrollColumns = getPayrollColumns(handleAnalyze, isAnalyzing);

  const enrichedPayrolls = React.useMemo(() => {
    if (!filteredPayrolls || !employees) return [];
    return filteredPayrolls.map(payroll => {
        const employee = employees.find(e => e.id === payroll.employeeId);
        return {
            ...payroll,
            employeeName: employee ? `${employee.nombres} ${employee.apellidos}` : 'Desconocido',
        }
    })
  }, [filteredPayrolls, employees]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="font-headline text-3xl font-bold tracking-tight">Gestión de Planilla</h1>
          <p className="text-muted-foreground">Calcule, verifique y exporte las planillas de pago. (Datos de ejemplo)</p>
        </div>
        {isClient && (
          <div className="flex items-center gap-2">
            <Input
                type="month"
                value={formattedMonthForInput}
                onChange={handleMonthChange}
                className="w-auto"
              />
            <Button variant="outline" onClick={handleExport}>
              <Download className="mr-2 h-4 w-4" />
              Exportar Planilla (SUNAT)
            </Button>
          </div>
        )}
      </div>

      {analysisResult && (
        <Alert variant={analysisResult.result.isAnomaly ? "destructive" : "default"} className={!analysisResult.result.isAnomaly ? "bg-green-50 border-green-200" : ""}>
          <VenetianMask className="h-4 w-4" />
          <AlertTitle className="font-headline">
            Análisis de IA para Planilla (
            {employees?.find(e => e.id === analysisResult.payroll.employeeId)?.nombres}
            )
          </AlertTitle>
          <AlertDescription>{analysisResult.result.explanation}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Planilla de Pagos - {isClient ? capitalizedTitle : "Cargando..."}</CardTitle>
          <CardDescription>Revise los cálculos y estados de pago de los empleados.</CardDescription>
        </CardHeader>
        <CardContent>
          <ReusableDataTable
            columns={payrollColumns}
            data={enrichedPayrolls}
            isLoading={isLoadingEmployees}
            filterColumnId="employeeName"
            filterPlaceholder="Filtrar por empleado..."
          />
        </CardContent>
      </Card>
    </div>
  );
}
