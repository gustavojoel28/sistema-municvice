'use client';

import * as React from 'react';
import { Download, VenetianMask } from 'lucide-react';
import { useStore } from '@/store/app-store';
import type { Payroll } from '@/lib/types';
import { payrollAnomalyDetection } from '@/ai/flows/payroll-anomaly-detection';
import { format, parse } from 'date-fns';
import { es } from 'date-fns/locale';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ReusableDataTable } from '@/components/app/reusable-data-table';
import { getPayrollColumns } from '@/components/app/payroll/columns';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { toast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';

export default function PayrollPage() {
  const { allPayrolls, employees, previousPayrollsData } = useStore(state => ({
    allPayrolls: state.payrolls,
    employees: state.employees,
    previousPayrollsData: state.previousPayrollsData,
  }));
  const [filteredPayrolls, setFilteredPayrolls] = React.useState<Payroll[]>([]);
  const [selectedMonth, setSelectedMonth] = React.useState<Date | undefined>(undefined);
  const [analysisResult, setAnalysisResult] = React.useState<{ payroll: Payroll, result: any } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = React.useState<number | null>(null);
  const [isClient, setIsClient] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);
    setSelectedMonth(new Date());
  }, []);

  React.useEffect(() => {
    if (selectedMonth) {
      const monthStr = format(selectedMonth, 'MMMM yyyy', { locale: es });
      const capitalizedMonth = monthStr.charAt(0).toUpperCase() + monthStr.slice(1);
      const dataForMonth = allPayrolls.filter(p => p.periodo === capitalizedMonth);
      setFilteredPayrolls(dataForMonth);
    }
  }, [selectedMonth, allPayrolls]);
  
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

    const employee = employees.find(e => e.id === payroll.employeeId);
    if (!employee) return;

    try {
      // Create a deviation for demonstration
      const currentPayrollAmount = payroll.neto + 500;
      
      const result = await payrollAnomalyDetection({
        employeeId: employee.dni,
        currentPayroll: currentPayrollAmount,
        previousPayrolls: previousPayrollsData[payroll.employeeId] || [],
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

    // Formato de texto plano (TXT) para PLAME, usando | como separador
    const txtContent = filteredPayrolls
      .map(item => {
        const employee = employees.find(e => e.id === item.employeeId);
        if (!employee) return '';

        // Estructura simplificada de ejemplo para PLAME
        // Documento de Identidad (Tipo y Número) | Remuneración | Otros Ingresos | Descuentos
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
      .filter(line => line) // Filtrar líneas vacías si no se encontró un empleado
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
            Análisis de IA para Planilla #{analysisResult.payroll.id} (
            {employees.find(e => e.id === analysisResult.payroll.employeeId)?.nombres}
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
            data={filteredPayrolls}
            filterColumnId="employeeName"
            filterPlaceholder="Filtrar por empleado..."
          />
        </CardContent>
      </Card>
    </div>
  );
}
