'use client';

import * as React from 'react';
import { Download, VenetianMask, UploadCloud } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

import { useCollection, useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, doc, setDoc, writeBatch } from 'firebase/firestore';
import type { Payroll, Employee, PayrollItem } from '@/lib/types';
import { payrollAnomalyDetection } from '@/ai/flows/payroll-anomaly-detection';
import { generateNovember2025Payroll } from '@/lib/data';


import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ReusableDataTable } from '@/components/app/reusable-data-table';
import { getColumnasPlanilla } from '@/components/app/planillas/columnas';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { toast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';

export default function PaginaPlanillas() {
  const firestore = useFirestore();
  
  const [selectedMonth, setSelectedMonth] = React.useState<Date | undefined>(undefined);
  const [analysisResult, setAnalysisResult] = React.useState<{ payrollItem: PayrollItem, result: any } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = React.useState<string | null>(null);
  const [isClient, setIsClient] = React.useState(false);
  const [isSeeding, setIsSeeding] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);
    // Set initial month to the one with mock data
    const mockDate = new Date(2025, 10); // November 2025
    setSelectedMonth(mockDate);
  }, []);

  const formattedMonthForDocId = selectedMonth ? format(selectedMonth, 'yyyy-MM') : '';
  
  const employeesQuery = useMemoFirebase(() => collection(firestore, 'employees'), [firestore]);
  const { data: employees, isLoading: isLoadingEmployees } = useCollection<Employee>(employeesQuery);
  
  const payrollDocRef = useMemoFirebase(() => {
    if (!formattedMonthForDocId) return null;
    return doc(firestore, 'payrolls', formattedMonthForDocId);
  }, [firestore, formattedMonthForDocId]);

  const { data: payrollDoc, isLoading: isLoadingPayroll } = useDoc<Payroll>(payrollDocRef);

  const filteredPayrolls: PayrollItem[] = payrollDoc?.items || [];
  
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


  const handleAnalyze = async (payrollItem: PayrollItem) => {
    setIsAnalyzing(payrollItem.employeeId);
    setAnalysisResult(null);

    const employee = employees?.find(e => e.id === payrollItem.employeeId);
    if (!employee) return;

    try {
      // Create a deviation for demonstration
      const currentPayrollAmount = payrollItem.remuneracionNeta + 500;
      
      const result = await payrollAnomalyDetection({
        employeeId: employee.dni,
        currentPayroll: currentPayrollAmount,
        previousPayrolls: [], // This needs to be populated from a history source if available
      });
      setAnalysisResult({ payrollItem, result });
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
        const totalDescuentos = formatSunatNumber(item.descuentoAfp + item.rentaQuinta);
        
        return [
          tipoDocumento,
          numeroDocumento,
          remuneracionBasica,
          bonificaciones,
          totalDescuentos,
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

  const handleSeedData = async () => {
    if (!firestore || !employees || employees.length === 0) {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Los datos de los empleados deben cargarse primero.',
        });
        return;
    }
    setIsSeeding(true);

    try {
        const payrollData = generateNovember2025Payroll(employees);
        const docRef = doc(firestore, 'payrolls', '2025-11');
        await setDoc(docRef, payrollData);
        
        toast({
            title: '✅ Datos Cargados',
            description: 'La planilla de Noviembre 2025 ha sido cargada en Firestore.',
        });
    } catch (error) {
        console.error('Error seeding payroll data:', error);
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'No se pudieron cargar los datos de planilla.',
        });
    } finally {
        setIsSeeding(false);
    }
  };

  const payrollColumns = getColumnasPlanilla(handleAnalyze, isAnalyzing, payrollDoc, firestore);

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

  const isLoading = isLoadingEmployees || isLoadingPayroll;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="font-headline text-3xl font-bold tracking-tight">Gestión de Planilla</h1>
          <p className="text-muted-foreground">Calcule, verifique y exporte las planillas de pago.</p>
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
            {employees?.find(e => e.id === analysisResult.payrollItem.employeeId)?.nombres}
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
          {!isLoading && !payrollDoc && (
            <div className="flex flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed border-muted-foreground/30 p-12 text-center">
              <h3 className="font-headline text-xl font-semibold tracking-tight">
                No hay datos de planilla para este mes
              </h3>
              <p className="max-w-sm text-muted-foreground">
                Puede cargar la planilla de Noviembre 2025 para empezar.
              </p>
              <Button onClick={handleSeedData} disabled={isSeeding || isLoadingEmployees}>
                {isSeeding ? (
                  <><UploadCloud className="mr-2 h-4 w-4 animate-spin" />Cargando...</>
                ) : (
                  <><UploadCloud className="mr-2 h-4 w-4" />Cargar Planilla de Ejemplo</>
                )}
              </Button>
            </div>
          )}
          {(isLoading || payrollDoc) && (
             <ReusableDataTable
                columns={payrollColumns}
                data={enrichedPayrolls}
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
