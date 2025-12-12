'use client';

import { ColumnDef } from '@tanstack/react-table';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { MoreHorizontal, FileText, VenetianMask, Loader2, CheckCircle } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { Payroll, Employee } from '@/lib/types';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useStore } from '@/store/app-store';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';

type PayrollWithEmployee = Payroll & { employeeName: string };

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(amount);

const generatePayslipPDF = (payroll: Payroll, employee: Employee) => {
  const doc = new jsPDF();
  
  // Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('MuniVice RRHH', 15, 20);
  doc.setFontSize(10);
  doc.text('RUC: 20123456789', 15, 26);
  doc.text('Dirección: Plaza Principal 123, Vice, Piura', 15, 32);

  doc.setFontSize(16);
  doc.text('Boleta de Pago', 195, 20, { align: 'right' });
  doc.setFontSize(12);
  doc.text(`Periodo: ${payroll.periodo}`, 195, 28, { align: 'right' });

  doc.setLineWidth(0.5);
  doc.line(15, 40, 195, 40);

  // Employee Details
  doc.setFont('helvetica', 'bold');
  doc.text('Empleado:', 15, 50);
  doc.setFont('helvetica', 'normal');
  doc.text(`${employee.nombres} ${employee.apellidos}`, 40, 50);

  doc.setFont('helvetica', 'bold');
  doc.text('DNI:', 15, 58);
  doc.setFont('helvetica', 'normal');
  doc.text(employee.dni, 40, 58);

  doc.setFont('helvetica', 'bold');
  doc.text('Cargo:', 100, 50);
  doc.setFont('helvetica', 'normal');
  doc.text(employee.cargo, 120, 50);
  
  doc.setFont('helvetica', 'bold');
  doc.text('Fecha Ingreso:', 100, 58);
  doc.setFont('helvetica', 'normal');
  doc.text(new Date(employee.fechaIngreso).toLocaleDateString('es-ES'), 130, 58);


  // Payroll Details
  autoTable(doc, {
    startY: 70,
    head: [['Concepto', 'Ingresos', 'Descuentos']],
    body: [
      ['Sueldo Básico', formatCurrency(payroll.sueldoBase), ''],
      ['Bonificaciones', formatCurrency(payroll.bonificaciones), ''],
      ['Aportes (AFP/ONP)', '', formatCurrency(payroll.descuentos)],
    ],
    foot: [
      [{ content: 'Totales', styles: { fontStyle: 'bold' } }, formatCurrency(payroll.sueldoBase + payroll.bonificaciones), formatCurrency(payroll.descuentos)],
    ],
    theme: 'striped',
    headStyles: { fillColor: [0, 51, 102] }
  });

  // Net Pay
  const finalY = (doc as any).lastAutoTable.finalY;
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Neto a Pagar:', 15, finalY + 15);
  doc.text(formatCurrency(payroll.neto), 195, finalY + 15, { align: 'right' });

  // Footer
  doc.setFontSize(10);
  doc.setLineWidth(0.5);
  doc.line(15, doc.internal.pageSize.height - 30, 195, doc.internal.pageSize.height - 30);
  doc.text('Firma Empleador', 35, doc.internal.pageSize.height - 20, { align: 'center'});
  doc.text('Firma Empleado', 165, doc.internal.pageSize.height - 20, { align: 'center'});

  doc.save(`boleta-pago-${employee.apellidos.replace(/\s/g, '_')}-${payroll.periodo.replace(/\s/g, '_')}.pdf`);
  
  toast({
    title: "✅ Boleta Generada",
    description: "La boleta de pago ha sido generada en PDF.",
  });
};


export const getPayrollColumns = (
  onAnalyze: (payroll: Payroll) => void,
  analyzingId: string | null
): ColumnDef<PayrollWithEmployee>[] => {
  const firestore = useFirestore();
  const employeesQuery = useMemoFirebase(() => collection(firestore, 'employees'), [firestore]);
  const { data: employees } = useCollection<Employee>(employeesQuery);

  const getEmployeeInfo = (employeeId: string) => employees?.find((e) => e.id === employeeId);

  const handleStatusChange = (id: string) => {
    // This function will need to be updated to work with firestore
    toast({
      title: '✅ Pago Registrado',
      description: 'El estado de la planilla ha sido actualizado a "Pagado".',
    });
  };

  return [
  {
    accessorKey: 'employeeName',
    header: 'Empleado',
    cell: ({ row }) => {
      const employee = getEmployeeInfo(row.original.employeeId);
      return (
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarImage src={employee?.avatarUrl} alt={employee?.nombres} />
            <AvatarFallback>
              {employee?.nombres[0]}
              {employee?.apellidos[0]}
            </AvatarFallback>
          </Avatar>
          <span className="font-medium">{employee?.nombres} {employee?.apellidos}</span>
        </div>
      );
    },
    accessorFn: (row) => {
      const employee = getEmployeeInfo(row.employeeId);
      return `${employee?.nombres} ${employee?.apellidos}`;
    },
  },
  {
    accessorKey: 'sueldoBase',
    header: () => <div className="text-right">Sueldo Base</div>,
    cell: ({ row }) => <div className="text-right">{formatCurrency(row.original.sueldoBase)}</div>,
  },
  {
    accessorKey: 'bonificaciones',
    header: () => <div className="text-right">Bonificaciones</div>,
    cell: ({ row }) => <div className="text-right">{formatCurrency(row.original.bonificaciones)}</div>,
  },
  {
    accessorKey: 'descuentos',
    header: () => <div className="text-right">Descuentos</div>,
    cell: ({ row }) => <div className="text-right text-red-600">{formatCurrency(row.original.descuentos)}</div>,
  },
  {
    accessorKey: 'neto',
    header: () => <div className="text-right font-bold">Neto a Pagar</div>,
    cell: ({ row }) => <div className="text-right font-bold">{formatCurrency(row.original.neto)}</div>,
  },
  {
    accessorKey: 'estado',
    header: 'Estado',
    cell: ({ row }) => {
      const status = row.getValue('estado') as string;
      const bgColor = status === 'Pagado' ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800';
      return <Badge className={cn("border-none", bgColor)}>{status}</Badge>;
    },
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      const payroll = row.original;
      const employee = getEmployeeInfo(payroll.employeeId);
      const isAnalyzing = analyzingId === payroll.id;

      return (
        <div className="text-center">
           <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Abrir menú</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Acciones</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => onAnalyze(payroll)} disabled={isAnalyzing}>
                 {isAnalyzing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <VenetianMask className="mr-2 h-4 w-4" />}
                 Analizar con IA
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => employee && generatePayslipPDF(payroll, employee)}>
                <FileText className="mr-2 h-4 w-4" />
                Generar Boleta PDF
              </DropdownMenuItem>
               {payroll.estado === 'Pendiente' && (
                <DropdownMenuItem onClick={() => handleStatusChange(payroll.id)}>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Marcar como Pagado
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      );
    },
  },
]};
