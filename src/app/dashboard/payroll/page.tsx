'use client';

import * as React from 'react';
import { Download, VenetianMask } from 'lucide-react';
import { payrolls as initialPayrolls, employees, previousPayrollsData } from '@/lib/data';
import type { Payroll } from '@/lib/types';
import { payrollAnomalyDetection } from '@/ai/flows/payroll-anomaly-detection';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ReusableDataTable } from '@/components/app/reusable-data-table';
import { getPayrollColumns } from '@/components/app/payroll/columns';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { toast } from '@/hooks/use-toast';

export default function PayrollPage() {
  const [payrolls] = React.useState(initialPayrolls);
  const [analysisResult, setAnalysisResult] = React.useState<{ payroll: Payroll, result: any } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = React.useState<number | null>(null);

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
      setAnalysisResult({ payroll, result: { isAnomaly: true, explanation: "Error al contactar el servicio de IA." } });
    } finally {
      setIsAnalyzing(null);
    }
  };

  const handleExport = () => {
    if (payrolls.length === 0) {
      toast({
        variant: "destructive",
        title: "No hay datos para exportar",
        description: "No hay registros de planillas para exportar.",
      });
      return;
    }

    const headers = ["Empleado", "DNI", "Periodo", "Sueldo Base", "Bonificaciones", "Descuentos", "Neto a Pagar", "Estado"];
    const csvContent = [
      headers.join(','),
      ...payrolls.map(item => {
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
    link.setAttribute('download', `planilla_general_julio_2024.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const payrollColumns = getPayrollColumns(handleAnalyze, isAnalyzing);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <h1 className="font-headline text-3xl font-bold tracking-tight">Gestión de Planilla</h1>
          <p className="text-muted-foreground">Calcule, verifique y exporte las planillas de pago.</p>
        </div>
        <Button variant="outline" onClick={handleExport}>
          <Download className="mr-2 h-4 w-4" />
          Exportar Planilla General
        </Button>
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
          <CardTitle>Planilla de Pagos - Julio 2024</CardTitle>
          <CardDescription>Revise los cálculos y estados de pago de los empleados.</CardDescription>
        </CardHeader>
        <CardContent>
          <ReusableDataTable
            columns={payrollColumns}
            data={payrolls}
            filterColumnId="employeeName"
            filterPlaceholder="Filtrar por empleado..."
          />
        </CardContent>
      </Card>
    </div>
  );
}
