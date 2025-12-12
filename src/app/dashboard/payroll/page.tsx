'use client';

import * as React from 'react';
import { Download, VenetianMask } from 'lucide-react';
import { payrolls as initialPayrolls, employees, previousPayrollsData } from '@/lib/data';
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
  const [allPayrolls] = React.useState(initialPayrolls);
  const [filteredPayrolls, setFilteredPayrolls] = React.useState<Payroll[]>([]);
  const [selectedMonth, setSelectedMonth] = React.useState<Date>(new Date(2024, 6)); // Default to July 2024
  const [analysisResult, setAnalysisResult] = React.useState<{ payroll: Payroll, result: any } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = React.useState<number | null>(null);

  React.useEffect(() => {
    if (selectedMonth) {
      const currentMonth = new Date();
      currentMonth.setDate(1);
      currentMonth.setHours(0, 0, 0, 0);

      const selectedMonthStart = new Date(selectedMonth);
      selectedMonthStart.setDate(1);
      selectedMonthStart.setHours(0, 0, 0, 0);
      
      if (selectedMonthStart > currentMonth) {
        toast({
          variant: "destructive",
          title: "Mes no válido",
          description: "No se puede visualizar la planilla de meses futuros.",
        });
        setFilteredPayrolls([]);
      } else {
        const monthStr = format(selectedMonth, 'MMMM yyyy', { locale: es });
        const capitalizedMonth = monthStr.charAt(0).toUpperCase() + monthStr.slice(1);
        const dataForMonth = allPayrolls.filter(p => p.periodo === capitalizedMonth);
        setFilteredPayrolls(dataForMonth);
      }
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
        variant: "destructive",
        title: "No hay datos para exportar",
        description: "No hay registros de planillas para el mes seleccionado.",
      });
      return;
    }

    const headers = ["Empleado", "DNI", "Periodo", "Sueldo Base", "Bonificaciones", "Descuentos", "Neto a Pagar", "Estado"];
    const csvContent = [
      headers.join(','),
      ...filteredPayrolls.map(item => {
        const employee = employees.find(e => e.id === item.employeeId);
        return [
          `"${employee?.nombres} ${employee?.apellidos}"`,
          employee?.dni,
          item.periodo,
          item.sueldoBase,
          item.bonificaciones,
          item.descuentos,
          item.neto,
          item.estado,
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
    link.setAttribute('download', `planilla_${formattedMonthForInput}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const payrollColumns = getPayrollColumns(handleAnalyze, isAnalyzing);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="font-headline text-3xl font-bold tracking-tight">Gestión de Planilla</h1>
          <p className="text-muted-foreground">Calcule, verifique y exporte las planillas de pago.</p>
        </div>
        <div className="flex items-center gap-2">
           <Input
              type="month"
              value={formattedMonthForInput}
              onChange={handleMonthChange}
              className="w-auto"
            />
          <Button variant="outline" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            Exportar Planilla
          </Button>
        </div>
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
          <CardTitle>Planilla de Pagos - {capitalizedTitle}</CardTitle>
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
