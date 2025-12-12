'use client';

import { ColumnDef } from '@tanstack/react-table';
import { MoreHorizontal, FileText, VenetianMask, Loader2 } from 'lucide-react';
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
import type { Payroll } from '@/lib/types';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useStore } from '@/store/app-store';

type PayrollWithEmployee = Payroll & { employeeName: string };

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(amount);


export const getPayrollColumns = (
  onAnalyze: (payroll: Payroll) => void,
  analyzingId: number | null
): ColumnDef<PayrollWithEmployee>[] => {
  const employees = useStore.getState().employees;
  const getEmployeeInfo = (employeeId: number) => employees.find((e) => e.id === employeeId);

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
      const isAnalyzing = analyzingId === payroll.id;

      return (
        <div className="text-center">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={() => onAnalyze(payroll)} disabled={isAnalyzing}>
                  {isAnalyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : <VenetianMask className="h-4 w-4 text-purple-600" />}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Analizar con IA</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={() => toast({ title: "Boleta generada", description: "La boleta de pago ha sido generada en PDF." })}>
                  <FileText className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Generar Boleta PDF</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      );
    },
  },
]};
