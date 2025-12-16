

'use client';

import { ColumnDef } from '@tanstack/react-table';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { MoreHorizontal, FileText, VenetianMask, Loader2, CheckCircle, Info } from 'lucide-react';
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
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import type { Payroll, PayrollItem, Employee } from '@/lib/types';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, doc, updateDoc, Firestore } from 'firebase/firestore';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';

type PayrollItemWithEmployee = PayrollItem & { employeeName: string };

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(amount);

const InfoHeader = ({ title, tooltipText }: { title: string; tooltipText: string }) => (
  <TooltipProvider>
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="flex items-center gap-1 justify-end">
          {title}
          <Info className="h-3 w-3 text-muted-foreground" />
        </div>
      </TooltipTrigger>
      <TooltipContent>
        <p className="max-w-xs">{tooltipText}</p>
      </TooltipContent>
    </Tooltip>
  </TooltipProvider>
);


const generatePayslipPDF = (payrollItem: PayrollItem, employee: Employee, period: string) => {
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
  doc.text(`Periodo: ${period}`, 195, 28, { align: 'right' });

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
      ['Sueldo Básico', formatCurrency(payrollItem.sueldoBase), ''],
      ['Bonificaciones', formatCurrency(payrollItem.bonificaciones), ''],
      ['Sistema de Pensiones (AFP/ONP)', '', formatCurrency(payrollItem.descuentoAfp)],
      ['Imp. a la Renta (5ta Cat.)', '', formatCurrency(payrollItem.rentaQuinta)],
      ['--- APORTES EMPLEADOR ---', '', ''],
      ['Essalud (9%)', formatCurrency(payrollItem.essalud), ''],
      ['CTS', formatCurrency(payrollItem.cts), ''],
    ],
    foot: [
      [{ content: 'Totales', styles: { fontStyle: 'bold' } }, formatCurrency(payrollItem.remuneracionBruta), formatCurrency(payrollItem.descuentoAfp + payrollItem.rentaQuinta)],
    ],
    theme: 'striped',
    headStyles: { fillColor: [0, 51, 102] },
    didParseCell: (data) => {
        if (data.row.raw?.toString().includes('APORTES EMPLEADOR')) {
            data.cell.styles.fillColor = '#f0f0f0';
            data.cell.styles.textColor = '#333';
            data.cell.styles.fontStyle = 'bold';
        }
    }
  });

  // Net Pay
  const finalY = (doc as any).lastAutoTable.finalY;
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Neto a Pagar:', 15, finalY + 15);
  doc.text(formatCurrency(payrollItem.remuneracionNeta), 195, finalY + 15, { align: 'right' });

  // Footer
  doc.setFontSize(10);
  doc.setLineWidth(0.5);
  doc.line(15, doc.internal.pageSize.height - 30, 195, doc.internal.pageSize.height - 30);
  doc.text('Firma Empleador', 35, doc.internal.pageSize.height - 20, { align: 'center'});
  doc.text('Firma Empleado', 165, doc.internal.pageSize.height - 20, { align: 'center'});

  doc.save(`boleta-pago-${employee.apellidos.replace(/\s/g, '_')}-${period.replace(/\s/g, '_')}.pdf`);
  
  toast({
    title: "✅ Boleta Generada",
    description: "La boleta de pago ha sido generada en PDF.",
  });
};


export const getPayrollColumns = (
  onAnalyze: (payroll: PayrollItem) => void,
  analyzingId: string | null,
  payrollDoc: Payroll | null,
  firestore: Firestore | null
): ColumnDef<PayrollItemWithEmployee>[] => {
  const employeesQuery = useMemoFirebase(() => firestore ? collection(firestore, 'employees') : null, [firestore]);
  const { data: employees } = useCollection<Employee>(employeesQuery);

  const getEmployeeInfo = (employeeId: string) => employees?.find((e) => e.id === employeeId);

  const handleStatusChange = (employeeId: string, newStatus: 'Pagado' | 'Pendiente') => {
    if (!firestore || !payrollDoc) return;
    
    const docRef = doc(firestore, 'payrolls', payrollDoc.id);
    const updatedItems = payrollDoc.items.map(item => 
      item.employeeId === employeeId ? { ...item, estado: newStatus } : item
    );

    const updatedPayroll = { ...payrollDoc, items: updatedItems };

    setDocumentNonBlocking(docRef, updatedPayroll, { merge: true });

    toast({
      title: '✅ Pago Registrado',
      description: `El estado de la planilla ha sido actualizado a "${newStatus}".`,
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
            <span className="font-medium">{row.original.employeeName}</span>
          </div>
        );
      },
    },
    {
      accessorKey: 'remuneracionBruta',
      header: () => (<div className="text-right">Sueldo Bruto</div>),
      cell: ({ row }) => (<div className="text-right font-medium">{formatCurrency(row.original.remuneracionBruta)}</div>),
    },
    {
      accessorKey: 'descuentoAfp',
      header: () => (<InfoHeader title="AFP/ONP" tooltipText="Descuento del sistema de pensiones (AFP o ONP) sobre el sueldo bruto." />),
      cell: ({ row }) => (<div className="text-right text-red-600">{formatCurrency(row.original.descuentoAfp)}</div>),
    },
    {
      accessorKey: 'essalud',
      header: () => (<InfoHeader title="Essalud" tooltipText="Aporte del empleador a Essalud (9% del sueldo bruto). No afecta el neto del empleado." />),
      cell: ({ row }) => (<div className="text-right text-blue-600">{formatCurrency(row.original.essalud)}</div>),
    },
    {
      accessorKey: 'cts',
      header: () => (<InfoHeader title="CTS" tooltipText="Provisión mensual para la Compensación por Tiempo de Servicios. No afecta el neto del empleado." />),
      cell: ({ row }) => (<div className="text-right text-blue-600">{formatCurrency(row.original.cts)}</div>),
    },
    {
      accessorKey: 'remuneracionNeta',
      header: () => (<div className="text-right font-bold">Neto a Pagar</div>),
      cell: ({ row }) => (<div className="text-right font-bold">{formatCurrency(row.original.remuneracionNeta)}</div>),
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
        const payrollItem = row.original;
        const employee = getEmployeeInfo(payrollItem.employeeId);
        const isAnalyzing = analyzingId === payrollItem.employeeId;
  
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
                <DropdownMenuItem onClick={() => onAnalyze(payrollItem)} disabled={isAnalyzing}>
                   {isAnalyzing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <VenetianMask className="mr-2 h-4 w-4" />}
                   Analizar con IA
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => employee && payrollDoc && generatePayslipPDF(payrollItem, employee, payrollDoc.periodo)}>
                  <FileText className="mr-2 h-4 w-4" />
                  Generar Boleta PDF
                </DropdownMenuItem>
                 {payrollItem.estado === 'Pendiente' && (
                  <DropdownMenuItem onClick={() => handleStatusChange(payrollItem.employeeId, 'Pagado')}>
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
